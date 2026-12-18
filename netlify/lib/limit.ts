import { createHash, randomUUID } from "node:crypto"
import { getStore } from "@netlify/blobs"

// Daily caps per visitor, on top of the per-minute limits in each function's config.
// The IP address is never stored: the key is a one-way hash made with a random salt that changes every day,
// and clean.mts deletes the counters every night. If the store fails, the visitor is let through.
export const STORE = "limits"
let salt: { day: string; v: string } | null = null

export async function overDay(kind: string, ip: string | undefined, max: number): Promise<boolean> {
  if (!ip) return false
  try {
    const s = getStore({ name: STORE, consistency: "strong" }), day = new Date().toISOString().slice(0, 10)
    if (salt?.day !== day) {
      const k = `${day}/salt`
      let v = await s.get(k)
      if (!v) { await s.set(k, randomUUID(), { onlyIfNew: true }); v = await s.get(k) }
      if (!v) return false
      salt = { day, v }
    }
    const key = `${day}/${kind}/${createHash("sha256").update(salt.v + ip).digest("hex").slice(0, 32)}`
    const n = parseInt((await s.get(key)) || "0", 10) || 0
    if (n >= max) return true
    await s.set(key, String(n + 1))
    return false
  } catch (e) { console.log("limit", (e as Error).name); return false }
}
export const tooMany = () => Response.json({ error: "daily_limit" }, { status: 429, headers: { "Cache-Control": "no-store" } })
