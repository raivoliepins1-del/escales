import type { Config } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { handle, type Person } from "../lib/account.ts"

// Sign in with Apple for the iPhone app. Emails are kept in the private Netlify store "people"; no page or address of the site can list them.
let cached: { at: number; keys: JsonWebKey[] } | null = null
const keys = async () => {
  if (!cached || Date.now() - cached.at > 3_600_000) {
    const r = await fetch("https://appleid.apple.com/auth/keys", { signal: AbortSignal.timeout(5000) })
    if (!r.ok) throw new Error("apple keys " + r.status)
    cached = { at: Date.now(), keys: ((await r.json()) as any).keys }
  }
  return cached.keys
}

export default async (req: Request) => {
  const s = getStore({ name: "people", region: "eu-central-1", consistency: "strong" })   // Frankfurt; keep the region, other regions look empty
  try {
    return await handle(req, {
      get: (id) => s.get(id, { type: "json" }) as Promise<Person | null>,
      set: async (id, p) => { await s.setJSON(id, p) },
      delete: (id) => s.delete(id),
    }, keys)
  } catch (e) {
    console.error("account", (e as Error).name)   // never the email or the token
    return Response.json({ error: "try_later" }, { status: 503 })
  }
}

export const config: Config = { path: "/api/account", method: ["POST", "PATCH", "DELETE"], rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] } }
