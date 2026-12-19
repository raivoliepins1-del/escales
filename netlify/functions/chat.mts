import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"
import Anthropic from "@anthropic-ai/sdk"
import { SYSTEM, TOOLS } from "../lib/chat.ts"

// POST /api/chat { messages } → one turn of the chat assistant, streamed as server-sent events:
//   data: {"t":"some text"}                          while it writes
//   data: {"done":true,"stop":"…","content":[…]}     the full turn, which the page sends back with the next request
//   data: {"error":"rate_limited" | "model_error"}
// The prompt and the tools are fixed here and the key stays here. The page runs the tools, then calls again with the results.

const MAX_MSGS = 80, MAX_CHARS = 160000, MAX_TEXT = 2600, MAX_RESULT = 14000
const NAMES = new Set(TOOLS.map((t) => t.name))
const isStr = (v: unknown, n: number): v is string => typeof v === "string" && v.length > 0 && v.length <= n

// Keeps only the block types and fields this chat uses; null when something doesn't belong.
function clean(role: string, c: any): any[] | null {
  if (!Array.isArray(c) || !c.length || c.length > 16) return null
  const out: any[] = []
  for (const b of c) {
    if (b?.type === "text" && isStr(b.text, role === "user" ? MAX_TEXT : 12000)) out.push({ type: "text", text: b.text })
    else if (role === "user" && b?.type === "tool_result" && isStr(b.tool_use_id, 100) && isStr(b.content, MAX_RESULT)) out.push({ type: "tool_result", tool_use_id: b.tool_use_id, content: b.content, ...(b.is_error ? { is_error: true } : {}) })
    else if (role === "assistant" && b?.type === "tool_use" && isStr(b.id, 100) && NAMES.has(b.name) && b.input && typeof b.input === "object") out.push({ type: "tool_use", id: b.id, name: b.name, input: b.input })
    else if (role === "assistant" && b?.type === "thinking" && typeof b.thinking === "string" && typeof b.signature === "string") out.push({ type: "thinking", thinking: b.thinking, signature: b.signature })
    else if (role === "assistant" && b?.type === "redacted_thinking" && typeof b.data === "string") out.push({ type: "redacted_thinking", data: b.data })
    else return null
  }
  return out
}

export default async (req: Request, ctx: Context) => {
  if (!(Netlify.env.get("ANTHROPIC_API_KEY") || Netlify.env.get("ANTHROPIC_BASE_URL")))
    return Response.json({ error: "not_configured" }, { status: 503 })
  const bad = (error = "bad_request", status = 400) => Response.json({ error }, { status })

  const no = await over("chat", ctx?.ip, 200, 20, true); if (no) return stop(no)
  const raw = await req.text()
  if (raw.length > MAX_CHARS) return bad("too_long", 413)
  let b: any
  try { b = JSON.parse(raw) } catch { return bad() }
  const list: any[] = Array.isArray(b?.messages) ? b.messages : []
  if (!list.length) return bad()
  if (list.length > MAX_MSGS) return bad("too_long", 413)
  const messages: Anthropic.MessageParam[] = []
  for (let i = 0; i < list.length; i++) {
    const role = i % 2 ? "assistant" : "user"
    const content = list[i]?.role === role ? clean(role, list[i].content) : null
    if (!content) return bad()
    messages.push({ role, content })
  }
  if (list.length % 2 === 0) return bad()
  // cache the fixed part and the conversation so far
  const tail: any[] = messages[messages.length - 1].content as any[]
  tail[tail.length - 1] = { ...tail[tail.length - 1], cache_control: { type: "ephemeral" } }

  const anthropic = new Anthropic({ maxRetries: 1, timeout: 20000 }) // one more try on a 5xx, an overload or no answer within 20 s
  const enc = new TextEncoder()
  const body = new ReadableStream({
    async start(ctl) {
      let said = false
      const send = (o: unknown) => { try { ctl.enqueue(enc.encode(`data: ${JSON.stringify(o)}\n\n`)) } catch { } }
      const turn = async (extra: Record<string, unknown>) => {
        const s = anthropic.messages.stream({
          model: Netlify.env.get("CHAT_MODEL") || "claude-sonnet-5-5",
          max_tokens: 6000,
          system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
          tools: TOOLS,
          messages,
          ...extra,
        } as any)
        s.on("text", (t: string) => { said = true; send({ t }) })
        return s.finalMessage()
      }
      try {
        let m: Anthropic.Message
        // the SDK does not retry a stream that breaks after it has started (an overload, a cut line): do it once, as long as no word was sent
        const steady = async (extra: Record<string, unknown>) => {
          try { return await turn(extra) }
          catch (e: any) { if (said || e?.status || e instanceof Anthropic.APIConnectionTimeoutError) throw e; console.log("chat retry", String(e?.message || "").slice(0, 200)); return turn(extra) }
        }
        // Sonnet 5.5 thinks before it answers by default; "between_tools" turns that off so a chat reply starts quickly.
        // Other models (CHAT_MODEL) refuse that setting, so they get a low effort instead.
        try { m = await steady({ thinking: { type: "between_tools" }, output_config: { effort: "medium" } }) }
        catch (e: any) { if (e instanceof Anthropic.BadRequestError) m = await steady({ output_config: { effort: "low" } }); else throw e }
        const u = m.usage
        console.log("chat", messages.length, m.stop_reason, u.input_tokens, u.cache_read_input_tokens, u.output_tokens)
        send({ done: true, stop: m.stop_reason, content: m.content })
      } catch (e: any) {
        console.log("chat failed", e?.status, String(e?.message || "").slice(0, 300))
        send({ error: e instanceof Anthropic.RateLimitError ? "rate_limited" : "model_error" })
      }
      ctl.close()
    },
  })
  return new Response(body, { headers: { "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-store" } })
}

export const config: Config = {
  path: "/api/chat",
  method: "POST",
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 20 },
}
