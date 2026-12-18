import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"
import Anthropic from "@anthropic-ai/sdk"
import DATA from "../../src/data.json"
import { promptFor, wxLine } from "../lib/prompt.ts"

// AI city walk. The page sends structured choices only; the prompt is built here,
// so this endpoint can't be used as an open proxy to the model.

const HM = /^([01]\d|2[0-3]):[0-5]\d$/
const DAY = /^\d{4}-\d{2}-\d{2}$/
const LABELS: Record<string, any> = {
  fr: {
    ints: { must: "Incontournables", food: "Food", art: "Art et musées", arch: "Architecture", shop: "Shopping", nature: "Nature", quirky: "Insolite", views: "Vues" },
    paces: { slow: "Tranquille", normal: "Normal", brisk: "Sportif" },
    buds: { low: "petit : repas à moins de 15 € par personne, plus de marche, visites gratuites ou peu chères", mid: "moyen : repas de 15 à 35 € par personne, visites gratuites et payantes, transports en commun", high: "large : bons restaurants à plus de 35 € par personne, grands musées et monuments, taxis entre les étapes" },
    and: ", ", none: "aucune", locale: "fr-FR",
  },
  en: {
    ints: { must: "Must sees", food: "Food", art: "Art and museums", arch: "Architecture", shop: "Shopping", nature: "Nature", quirky: "Offbeat", views: "Views" },
    paces: { slow: "Relaxed", normal: "Normal", brisk: "Brisk" },
    buds: { low: "low: meals under €15 per person, more walking, free or cheap sights", mid: "medium: meals of €15 to €35 per person, a mix of free and paid sights, public transport", high: "high: nicer restaurants over €35 per person, big museums and sights, taxis between stops" },
    and: ", ", none: "none", locale: "en-GB",
  },
}

export default async (req: Request, ctx: Context) => {
  if (!(Netlify.env.get("ANTHROPIC_API_KEY") || Netlify.env.get("ANTHROPIC_BASE_URL")))
    return Response.json({ error: "not_configured" }, { status: 503 })

  const no = await over("walk", ctx?.ip, 40, 5, true)
  if (no) return stop(no)
  let b: any
  try { b = await req.json() } catch { return Response.json({ error: "bad_request" }, { status: 400 }) }
  const lang = b?.lang === "en" ? "en" : "fr"
  const T = LABELS[lang]
  const hub = (DATA as any[]).find((a) => a.c === String(b?.hub || "").toUpperCase())
  const avail = parseInt(b?.avail, 10)
  const days: string[][] = Array.isArray(b?.days) ? b.days.slice(0, 3) : []
  const ints: string[] = Array.isArray(b?.ints) ? b.ints.filter((k: string) => k in T.ints).slice(0, 8) : []
  if (!hub || !DAY.test(String(b?.day)) || !HM.test(String(b?.s0)) || !HM.test(String(b?.s1)) || !(avail >= 20 && avail <= 1440) ||
      !days.every((d) => Array.isArray(d) && d.length === 2 && HM.test(String(d[0])) && HM.test(String(d[1]))))
    return Response.json({ error: "bad_request" }, { status: 400 })

  // real places from the city guide (Wikivoyage), so the walk favours sights that exist and are worth it
  let guide = "", eats = "", dishes = ""
  const safe = (s: any) => String(s || "").replace(/[^\p{L}\p{N} '’().,&-]/gu, "").slice(0, 60)
  try {
    let r = await fetch(new URL(`/guides/${hub.c}.${lang}.json`, req.url), { signal: AbortSignal.timeout(4000) })
    if (!r.ok) r = await fetch(new URL(`/api/guide?hub=${hub.c}&lang=${lang}`, req.url), { signal: AbortSignal.timeout(6000) })
    if (r.ok) { const g = await r.json(); guide = (g?.sights || []).slice(0, 10).map((s: any) => safe(s.n)).filter(Boolean).join(", ")
      const want = ({ low: 1, mid: 2, high: 3 } as any)[b?.budget] || 1
      eats = (g?.eats || []).filter((x: any) => x.l && x.e && (want === 1 ? x.l === 1 : x.l === want || x.l === want - 1) && x.t !== "bar")
        // local cooking first; the rest only when there are few local places
        .sort((a: any, b: any) => (b.loc ?? 1) - (a.loc ?? 1)).filter((x: any, i: number) => x.loc !== 0 || i < 5).slice(0, 14).map((x: any) => `${safe(x.n)} (${x.loc === 2 ? (lang === "en" ? "local classic, " : "classique d’ici, ") : ""}${x.dish ? safe(x.dish) + ", " : ""}${Math.round(+x.e[0])} to ${Math.round(+x.e[1])} euros, ${(+x.lat).toFixed(4)} ${(+x.lon).toFixed(4)})`).join("; ")
      dishes = (g?.dishes || []).slice(0, 3).map((x: any) => `${safe(x.n)} (${safe(x.d)})`).join(", ") }
  } catch { }
  const date = new Intl.DateTimeFormat(T.locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(b.day + "T12:00:00Z"))
  const prompt = promptFor({
    city: lang === "en" ? hub.cityEN : hub.city,
    code: hub.c,
    date,
    s0: b.s0,
    s1: b.s1,
    avail,
    days: days.map(([x, y]) => (lang === "en" ? `${x} to ${y}` : `${x} à ${y}`)).join(T.and) || T.none,
    ints: (ints.length ? ints : ["must"]).map((k) => T.ints[k]).join(", "),
    pace: T.paces[b?.pace] || T.paces.normal,
    budget: T.buds[b?.budget] || T.buds.low,
    bag: !!b?.bag,
    wx: wxLine(b?.wx, lang),
    guide,
    eats,
    dishes,
  }, lang)

  const anthropic = new Anthropic()
  const ask = (extra: Record<string, unknown>) => anthropic.messages.create({
    model: Netlify.env.get("WALK_MODEL") || "claude-sonnet-5-5",
    max_tokens: 8000,
    messages: [{ role: "user", content: prompt }],
    ...extra,
  } as any)
  try {
    let msg: any
    // Sonnet 5.5 thinks up front by default; "between_tools" turns that off so the answer comes quickly.
    try { msg = await ask({ thinking: { type: "between_tools" }, output_config: { effort: "medium" } }) }
    catch (e: any) { if (e?.status === 400) msg = await ask({ output_config: { effort: "low" } }); else throw e }
    const text = (msg?.content || []).filter((c: any) => c.type === "text").map((c: any) => c.text).join("")
    if (!text) return Response.json({ error: "empty", stop: msg?.stop_reason, blocks: (msg?.content || []).map((c: any) => c.type) }, { status: 502 })
    return Response.json({ text }, { headers: { "Cache-Control": "no-store" } })
  } catch (e: any) {
    const status = e?.status === 429 ? 429 : 502
    return Response.json({ error: status === 429 ? "rate_limited" : "model_error", detail: String(e?.status || "") }, { status })
  }
}

export const config: Config = {
  path: "/api/walk",
  method: "POST",
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 5 },
}
