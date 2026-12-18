import type { Config, Context } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { handle, type Person } from "../lib/account.ts"
import { brevo, type Code, type Post } from "../lib/code.ts"
import { overDay, STORE } from "../lib/limit.ts"

// Sign in with Apple, or with an email and a code, for the iPhone app. Email needs BREVO_API_KEY and MAIL_FROM in Netlify; without them the app hides it. Emails are kept in the private Netlify store "people"; no page or address of the site can list them.
let cached: { at: number; keys: JsonWebKey[] } | null = null
const keys = async () => {
  if (!cached || Date.now() - cached.at > 3_600_000) {
    const r = await fetch("https://appleid.apple.com/auth/keys", { signal: AbortSignal.timeout(5000) })
    if (!r.ok) throw new Error("apple keys " + r.status)
    cached = { at: Date.now(), keys: ((await r.json()) as any).keys }
  }
  return cached.keys
}

const mail = (ip: string): Post | null => {
  const key = process.env.BREVO_API_KEY, from = process.env.MAIL_FROM
  if (!key || !from) return null
  const c = getStore({ name: STORE, consistency: "strong" })
  return {
    get: async (id) => { const r = await c.getWithMetadata(id, { type: "json" }); return r?.etag ? { v: r.data as Code, tag: r.etag } : null },
    put: async (id, v, tag) => (await c.setJSON(id, v, tag ? { onlyIfMatch: tag } : { onlyIfNew: true })).modified,
    send: (to, code, lang) => brevo(key, from, to, code, lang),
    allow: async () => !(await overDay("code", ip, 10)),
  }
}

export default async (req: Request, ctx: Context) => {
  const s = getStore({ name: "people", region: "eu-central-1", consistency: "strong" })   // Frankfurt; keep the region, other regions look empty
  try {
    return await handle(req, {
      get: (id) => s.get(id, { type: "json" }) as Promise<Person | null>,
      set: async (id, p) => { await s.setJSON(id, p) },
      delete: (id) => s.delete(id),
    }, keys, mail(ctx.ip))
  } catch (e) {
    console.error("account", (e as Error).name)   // never the email or the token
    return Response.json({ error: "try_later" }, { status: 503 })
  }
}

export const config: Config = { path: "/api/account", method: ["GET", "POST", "PATCH", "DELETE"], rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] } }
