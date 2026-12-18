import type { Config } from "@netlify/functions"
import DATA from "../../src/data.json"

// Real flights for the public site. Kiwi.com's public flight search (the same one Claude uses as a
// connector, no key needed) by default; Duffel instead when a LIVE Duffel token is set.
// Both are reshaped into the same itinerary format the page already reads
// (outbound.segments with local departure/arrival times), keeping only direct flights and
// one-stop connections whose layover is long enough to leave the airport.

const IATA = /^[A-Z]{3}$/
const DAY = /^\d{4}-\d{2}-\d{2}$/
const minutes = (a: string, b: string) => (Date.parse(b + "Z") - Date.parse(a + "Z")) / 60000


const KIWI = "https://mcp.kiwi.com"
// Kiwi.com filters anonymous clients: a request without a real User-Agent mostly gets "Something went wrong".
const KIWI_HEADERS = { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "User-Agent": "LayGo/1.0 (+https://laygo-app.netlify.app)" }
async function kiwi(args: Record<string, unknown>, id: number): Promise<any[]> {
  try { return await kiwiOnce(args, id) } catch (e: any) {
    if (e?.name === "TimeoutError") throw e
    console.log("kiwi retry", id, e?.message)
    await new Promise((r) => setTimeout(r, 400))
    return kiwiOnce(args, id + 10)
  }
}
async function kiwiOnce(args: Record<string, unknown>, id: number): Promise<any[]> {
  const res = await fetch(KIWI, {
    method: "POST",
    headers: KIWI_HEADERS,
    body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "search-flight", arguments: args } }),
    signal: AbortSignal.timeout(25000),
  })
  if (!res.ok) throw Object.assign(new Error("kiwi " + res.status), { status: res.status })
  const raw = await res.text()
  let msg: any = null
  if ((res.headers.get("content-type") || "").includes("event-stream")) {
    for (const line of raw.split(/\r?\n/)) if (line.startsWith("data:")) { try { const m = JSON.parse(line.slice(5).trim()); if (m && m.id === id) msg = m } catch {} }
  } else { try { msg = JSON.parse(raw) } catch {} }
  if (!msg || msg.error) throw new Error("kiwi rpc")
  const r = msg.result || {}
  let p: any = r.structuredContent
  if (!p || !Array.isArray(p.itineraries)) { try { p = JSON.parse((r.content || []).find((c: any) => c.type === "text")?.text || "{}") } catch { p = {} } }
  if (r.isError || p?.error) throw new Error("kiwi tool: " + String(p?.error || "isError").slice(0, 80))
  return Array.isArray(p?.itineraries) ? p.itineraries : []
}

// Names Kiwi.com reads as another place: "Washington" is the US state there (it answered with Seattle), "Santiago"
// is an island of Cape Verde (Praia), and "Panama City" finds nothing. The airport code is safe for one airport cities.
const KIWI_NAME: Record<string, string> = { IAD: "Washington, D.C.", SCL: "SCL", PTY: "PTY" }
const kiwiName = (a: any): string => KIWI_NAME[a.c] || a.cityEN
// The page and the iPhone app recognise a city's other airports (DCA, BWI) by the city name, so give them back ours.
function ownNames(trips: any[], ...ends: any[]): any[] {
  const own = new Map(ends.filter((a) => KIWI_NAME[a.c]).map((a) => [KIWI_NAME[a.c], a.cityEN]))
  if (own.size) for (const t of trips) for (const s of t?.outbound?.segments || []) {
    s.fromCity = own.get(s.fromCity) || s.fromCity
    s.toCity = own.get(s.toCity) || s.toCity
  }
  return trips
}

type Seg = { from: string; to: string; fromCity: string; toCity: string; departureTime: string; arrivalTime: string; carrierName: string; flightNumber: string }

const seg = (s: any): Seg => ({
  from: String(s?.origin?.iata_code || ""),
  to: String(s?.destination?.iata_code || ""),
  fromCity: String(s?.origin?.city_name || s?.origin?.city?.name || ""),
  toCity: String(s?.destination?.city_name || s?.destination?.city?.name || ""),
  departureTime: String(s?.departing_at || "").slice(0, 19),
  arrivalTime: String(s?.arriving_at || "").slice(0, 19),
  carrierName: String(s?.marketing_carrier?.name || s?.operating_carrier?.name || ""),
  flightNumber: String((s?.marketing_carrier?.iata_code || "") + (s?.marketing_carrier_flight_number || "")),
})

export default async (req: Request) => {
  const token = Netlify.env.get("DUFFEL_TOKEN") || ""
  const useDuffel = token.length > 0 && !token.startsWith("duffel_test_")

  const u = new URL(req.url)
  const from = (u.searchParams.get("from") || "").toUpperCase()
  const to = (u.searchParams.get("to") || "").toUpperCase()
  const date = u.searchParams.get("date") || ""
  const min = Math.min(12, Math.max(2, parseInt(u.searchParams.get("min") || "5", 10) || 5))
  const viaQ = (u.searchParams.get("via") || "").toUpperCase(), via = (DATA as any[]).some((a) => a.c === viaQ) && viaQ !== from && viaQ !== to ? viaQ : ""
  if (!IATA.test(from) || !IATA.test(to) || from === to || !DAY.test(date)) return Response.json({ error: "bad_request" }, { status: 400 })
  const day = Date.parse(date + "T00:00:00Z"), now = Date.now()
  if (!(day > now - 86400000 && day < now + 355 * 86400000)) return Response.json({ error: "bad_date" }, { status: 400 })
  const cache = { "Cache-Control": "public, max-age=0, must-revalidate", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900" }

  if (!useDuffel) {
    const O = (DATA as any[]).find((a) => a.c === from), D = (DATA as any[]).find((a) => a.c === to)
    if (!O || !D) return Response.json({ error: "bad_request" }, { status: 400 })
    const [d, m, y] = [date.slice(8, 10), date.slice(5, 7), date.slice(0, 4)]
    const base = { flyFrom: kiwiName(O), flyTo: kiwiName(D), departureDate: `${d}/${m}/${y}`, adults: 1, currency: "EUR", locale: "en" }
    // ?stops=2: trips with two layovers, asked for separately so the first results stay quick.
    // One search only returns 15 trips, mostly with one stop, so the day is split in three to see more of them.
    if (u.searchParams.get("stops") === "2") {
      const two = { ...base, max_sector_stopovers: 2, allow_diff_airport_connection: false, stopover_from: 5, stopover_to: 24 }
      const all = await Promise.allSettled([
        kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 0, dtime_to: 9 }, 1),
        kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 9, dtime_to: 14 }, 2),
        kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 14, dtime_to: 23 }, 3),
        kiwi({ ...two, allow_self_transfer: false, sort: "duration" }, 4),
      ])
      const good = all.filter((r) => r.status === "fulfilled") as PromiseFulfilledResult<any[]>[]
      if (!good.length) return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: 502 })
      const seen = new Set<string>()
      const trips = good.flatMap((r) => r.value).filter((t) => t?.outbound?.segments?.length === 3 && !seen.has(t.id) && seen.add(t.id))
      // when part of the search failed, keep the answer only for a minute so the next visitor gets the full one
      return Response.json({ conn: ownNames(trips, O, D), currency: "EUR", provider: "kiwi", mode: "live", at: now }, { headers: good.length === all.length ? cache : { ...cache, "Netlify-CDN-Cache-Control": "public, s-maxage=60" } })
    }
    const conn = { ...base, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: min, stopover_to: 24 }
    try {
      // ?via=IST: one search returns about 15 trips, so a chosen layover city gets a search of its own
      const [a, b, c, v] = await Promise.all([
        kiwi({ ...conn, sort: "price" }, 1),
        kiwi({ ...conn, sort: "quality" }, 2),
        kiwi({ ...base, max_sector_stopovers: 0, sort: "price" }, 3).catch(() => []),
        via ? kiwi({ ...conn, stopover_airports: via, sort: "price" }, 4).then((l) => l.filter((t) => t?.outbound?.segments?.length === 2)).catch(() => []) : [],
      ])
      return Response.json({ conn: ownNames([...a, ...b, ...v], O, D), direct: ownNames(c, O, D), currency: "EUR", provider: "kiwi", mode: "live", at: now }, { headers: cache })
    } catch (e: any) {
      console.log("kiwi failed", from, to, date, e?.message)
      return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: e?.name === "TimeoutError" ? 504 : 502 })
    }
  }

  if (u.searchParams.get("stops") === "2") return Response.json({ conn: [], currency: "EUR", provider: "duffel", mode: "live", at: now }, { headers: cache })
  let res: Response
  try {
    res = await fetch("https://api.duffel.com/air/offer_requests?return_offers=true&supplier_timeout=25000", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-Encoding": "gzip",
        "Content-Type": "application/json",
        "Duffel-Version": "v2",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        data: {
          slices: [{ origin: from, destination: to, departure_date: date }],
          passengers: [{ type: "adult" }],
          cabin_class: "economy",
          max_connections: 1,
        },
      }),
      signal: AbortSignal.timeout(45000),
    })
  } catch {
    return Response.json({ error: "upstream_timeout" }, { status: 504 })
  }
  if (res.status === 429) return Response.json({ error: "rate_limited" }, { status: 429 })
  if (!res.ok) {
    let message = ""
    try { const e: any = await res.json(); message = String(e?.errors?.[0]?.message || e?.errors?.[0]?.title || "") } catch {}
    return Response.json({ error: "upstream", status: res.status, message: message.slice(0, 200) }, { status: 502 })
  }

  const body: any = await res.json()
  const offers: any[] = body?.data?.offers || []
  const best = new Map<string, any>()
  for (const o of offers) {
    const segs: Seg[] = (o?.slices?.[0]?.segments || []).map(seg)
    if (segs.length < 1 || segs.length > 2 || segs.some((s) => !s.departureTime || !s.arrivalTime)) continue
    if (segs.length === 2) {
      if (segs[0].to !== segs[1].from) continue
      const lay = minutes(segs[0].arrivalTime, segs[1].departureTime)
      if (lay < min * 60 || lay > 24 * 60) continue
    }
    const price = Math.round(parseFloat(o?.total_amount))
    if (!Number.isFinite(price)) continue
    const key = segs.map((s) => s.flightNumber + s.departureTime).join("|")
    const prev = best.get(key)
    if (prev && prev.price <= price) continue
    best.set(key, { price, currency: String(o?.total_currency || "EUR"), outbound: { segments: segs } })
  }
  const all = [...best.values()].sort((a, b) => a.price - b.price)
  const currency = all[0]?.currency || "EUR"
  const same = all.filter((x) => x.currency === currency)
  const conn = same.filter((x) => x.outbound.segments.length === 2).slice(0, 80)
  const direct = same.filter((x) => x.outbound.segments.length === 1).slice(0, 5)

  return Response.json(
    { conn, direct, currency, provider: "duffel", mode: "live", at: now },
    { headers: cache },
  )
}

export const config: Config = {
  path: "/api/flights",
  method: "GET",
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 24 },
}
