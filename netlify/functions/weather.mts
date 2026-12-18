import type { Config } from "@netlify/functions"
import DATA from "../../src/data.json"

// GET /api/weather?hub=VIE&from=2027-02-18&to=2027-02-18&past=1 → hourly weather from Open-Meteo.
// It goes through here so that a visitor's IP address never reaches Open-Meteo.
const DAY = /^\d{4}-\d{2}-\d{2}$/
export default async (req: Request) => {
  const u = new URL(req.url), q = (k: string) => u.searchParams.get(k) || ""
  const H: any = (DATA as any[]).find((a) => a.c === q("hub")), a = q("from"), b = q("to"), past = q("past") === "1"
  const span = Date.parse(b) - Date.parse(a)
  if (!H || !DAY.test(a) || !DAY.test(b) || !(span >= 0 && span <= 3 * 864e5)) return Response.json({ error: "bad_request" }, { status: 400 })
  const ll = `latitude=${H.lat.toFixed(3)}&longitude=${H.lon.toFixed(3)}&timezone=GMT&start_date=${a}&end_date=${b}`
  try {
    const r = await fetch(past ? `https://archive-api.open-meteo.com/v1/archive?${ll}&hourly=temperature_2m,precipitation,weather_code`
      : `https://api.open-meteo.com/v1/forecast?${ll}&hourly=temperature_2m,precipitation_probability,weather_code`, { signal: AbortSignal.timeout(9000) })
    if (!r.ok) return Response.json({ error: "upstream" }, { status: 502, headers: { "Cache-Control": "no-store" } })
    return Response.json(await r.json(), { headers: { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": `public, durable, s-maxage=${past ? 2592000 : 7200}`, "Netlify-Vary": "query" } })
  } catch { return Response.json({ error: "upstream" }, { status: 502, headers: { "Cache-Control": "no-store" } }) }
}
export const config: Config = { path: "/api/weather", method: "GET", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 60 } }
