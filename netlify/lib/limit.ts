import { createHash, randomUUID } from "node:crypto"
import { getStore } from "@netlify/blobs"

// Daily caps per visitor, on top of the per-minute limits in each function's config.
// The IP address is never stored: the key is a one-way hash made with a random salt that changes every day,
// and clean.mts deletes the counters every night. If the store fails, the visitor is let through.
export const STORE = "limits"
let salt: { day: string; v: string } | null = null

async function hash(s: ReturnType<typeof getStore>, day: string, ip: string): Promise<string | null> {
  if (salt?.day !== day) {
    const k = `${day}/salt`
    let v = await s.get(k)
    if (!v) { await s.set(k, randomUUID(), { onlyIfNew: true }); v = await s.get(k) }
    if (!v) return null
    salt = { day, v }
  }
  return createHash("sha256").update(salt.v + ip).digest("hex").slice(0, 32)
}
/** Counts one request. Returns why it must stop, or null. Netlify's own per-minute rule did not stop anything when tested live, so minutes are counted here too.
    A write only counts if nobody else wrote since the read, so requests sent at the same moment cannot share a place. strict: when that keeps failing, stop the visitor. */
export async function over(kind: string, ip: string | undefined, max: number, perMin = Infinity, strict = false): Promise<"daily_limit" | "rate_limited" | null> {
  if (!ip) return null
  try {
    const s = getStore({ name: STORE, consistency: "strong" }), now = Date.now(), day = new Date(now).toISOString().slice(0, 10), h = await hash(s, day, ip)
    if (!h) return null
    const key = `${day}/${kind}/${h}`
    for (let i = 0; i < 6; i++) {
      const r = await s.getWithMetadata(key), old = r ? String(r.data).split(" ").map(Number) : [0, 0, 0]
      const n = old[0] || 0, fresh = !(now - (old[1] || 0) < 60000), m = fresh ? 0 : old[2] || 0
      if (n >= max) return "daily_limit"
      if (m >= perMin) return "rate_limited"
      const w = await s.set(key, `${n + 1} ${fresh ? now : old[1]} ${m + 1}`, r?.etag ? { onlyIfMatch: r.etag } : { onlyIfNew: true })
      if (w.modified) return null
      await new Promise((f) => setTimeout(f, 20 + Math.random() * 60 * (i + 1)))
    }
    return strict ? "rate_limited" : null
  } catch (e) { console.log("limit", (e as Error).name); return null }
}
export const overDay = async (kind: string, ip: string | undefined, max: number) => !!(await over(kind, ip, max))
export const stop = (error: string) => Response.json({ error }, { status: 429, headers: { "Cache-Control": "no-store" } })
export const tooMany = () => stop("daily_limit")
