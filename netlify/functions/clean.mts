import type { Config } from "@netlify/functions"
import { getStore } from "@netlify/blobs"
import { STORE } from "../lib/limit.ts"

// Every night: delete the visit counters of the days before (see lib/limit.ts).
export default async () => {
  const s = getStore({ name: STORE, consistency: "strong" }), today = new Date().toISOString().slice(0, 10)
  const { blobs } = await s.list()
  const old = blobs.filter((b) => b.key.slice(0, 10) < today)
  for (let i = 0; i < old.length; i += 20) await Promise.all(old.slice(i, i + 20).map((b) => s.delete(b.key)))
  console.log("limits cleaned", old.length)
}
export const config: Config = { schedule: "10 0 * * *" }
