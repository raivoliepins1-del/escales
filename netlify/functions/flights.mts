import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"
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

// ---------- one booking for a chosen outbound and a chosen return ----------
// Kiwi.com sells both legs through one link, but a return search shows only about 15 combinations. So the chosen pair is
// pinned (layover airports, local hours of each flight) and then recognised by its flight numbers and departure times.
// o and r: flights joined by commas, each NUMBER.FROM.TO.DEPARTURE.ARRIVAL with local times, like TW402.CDG.ICN.202703101930.202703111605
type Leg = { fn: string; from: string; to: string; dep: string; arr: string }[]
function leg(v: string): Leg | null {
  const l = v.split(",").map((x) => /^([A-Z0-9]{2,8})\.([A-Z]{3})\.([A-Z]{3})\.(\d{12})\.(\d{12})$/.exec(x))
  if (!l.length || l.length > 3 || l.some((m) => !m)) return null
  return l.map((m) => ({ fn: m![1], from: m![2], to: m![3], dep: m![4], arr: m![5] }))
}
const digits = (t: any) => String(t || "").replace(/\D/g, "").slice(0, 12)
const sameLeg = (b: any, l: Leg) => Array.isArray(b?.segments) && b.segments.length === l.length && l.every((f, i) => String(b.segments[i].flightNumber || "").replace(/\s/g, "").toUpperCase() === f.fn && digits(b.segments[i].departureTime) === f.dep)
// "Something went wrong" means Kiwi.com is busy, not that the pair is not sold: wait a little longer each time, then give up with an error
async function kiwiPatient(args: Record<string, unknown>, id: number, until: number): Promise<any[]> {
  for (let i = 0; ; i++) {
    try { return await kiwiOnce(args, id + i) } catch (e: any) {
      const wait = 900 * (i + 1)
      if (i >= 4 || Date.now() + wait > until) throw e
      await new Promise((r) => setTimeout(r, wait))
    }
  }
}
async function pair(base: Record<string, unknown>, ret: string, o: Leg, r: Leg): Promise<{ exact: any; near: any[] }> {
  const until = Date.now() + 20000, hour = (t: string) => +t.slice(8, 10), next = (t: string) => Math.min(23, hour(t) + 1)
  const hubs = [...new Set([...o, ...r].filter((f) => f !== o[o.length - 1] && f !== r[r.length - 1]).map((f) => f.to))]
  const stops = Math.max(o.length, r.length) - 1
  const q: Record<string, unknown> = {
    ...base, returnDate: ret, sort: "price", max_sector_stopovers: stops, allow_diff_airport_connection: false, allow_self_transfer: stops > 1, ...(hubs.length ? { stopover_airports: hubs.join(",") } : {}),
    dtime_from: hour(o[0].dep), dtime_to: next(o[0].dep), atime_from: hour(o[o.length - 1].arr), atime_to: next(o[o.length - 1].arr),
  }
  const back = { ret_dtime_from: hour(r[0].dep), ret_dtime_to: next(r[0].dep), ret_atime_from: hour(r[r.length - 1].arr), ret_atime_to: next(r[r.length - 1].arr) }
  const cheap = (l: any[]) => l.sort((a, b) => a.price - b.price)
  const exact = cheap((await kiwiPatient({ ...q, ...back }, 1, until)).filter((t) => sameLeg(t?.outbound, o) && sameLeg(t?.inbound, r)))[0] || null
  if (exact) return { exact, near: [] }
  // not sold together: the same outbound with other returns of the same kind
  const seen = new Set<string>(), via = (l: any) => l.segments.slice(0, -1).map((s: any) => s.to).join()
  const near = cheap((await kiwiPatient(q, 11, until).catch(() => [])).filter((t) => sameLeg(t?.outbound, o) && t?.inbound?.segments?.length === r.length && via(t.inbound) === r.slice(0, -1).map((f) => f.to).join()))
    .filter((t) => { const k = t.inbound.segments.map((s: any) => s.flightNumber + s.departureTime).join(); return !seen.has(k) && !!seen.add(k) }).slice(0, 3)
  return { exact: null, near }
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

export default async (req: Request, ctx: Context) => {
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
  // prices in the money of the place you leave from: pounds for a trip that starts in the UK
  const cur = ["EUR", "GBP", "USD", "CAD", "AUD"].includes((u.searchParams.get("cur") || "").toUpperCase()) ? u.searchParams.get("cur")!.toUpperCase() : "EUR"
  const no = await over("flights", ctx?.ip, 600, 40); if (no) return stop(no)
  const cache = { "Cache-Control": "public, max-age=0, must-revalidate", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=900" }

  if (!useDuffel) {
    const O = (DATA as any[]).find((a) => a.c === from), D = (DATA as any[]).find((a) => a.c === to)
    if (!O || !D) return Response.json({ error: "bad_request" }, { status: 400 })
    const [d, m, y] = [date.slice(8, 10), date.slice(5, 7), date.slice(0, 4)]
    const base = { flyFrom: kiwiName(O), flyTo: kiwiName(D), departureDate: `${d}/${m}/${y}`, adults: 1, currency: cur, locale: "en" }
    const oq = u.searchParams.get("o"), rq = u.searchParams.get("r")
    if (oq || rq) {
      const ret = u.searchParams.get("ret") || "", o = leg(oq || ""), r = leg(rq || "")
      if (!DAY.test(ret) || ret < date || !o || !r) return Response.json({ error: "bad_request" }, { status: 400 })
      try {
        const p = await pair(base, ret.split("-").reverse().join("/"), o, r)
        return Response.json({ ...p, currency: cur, provider: "kiwi", at: now }, { headers: p.exact ? cache : { ...cache, "Netlify-CDN-Cache-Control": "public, s-maxage=60" } })
      } catch (e: any) {
        console.log("kiwi pair failed", from, to, date, ret, e?.message)
        return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: e?.name === "TimeoutError" ? 504 : 502 })
      }
    }
    // ?days=1: the lowest price with a layover long enough to visit a city, three days before and after. One search per day.
    if (u.searchParams.get("days") === "1") {
      const list = [-3, -2, -1, 0, 1, 2, 3].map((n) => new Date(day + n * 86400000)).filter((x) => x.getTime() > now - 86400000).map((x) => x.toISOString().slice(0, 10))
      const all = await Promise.allSettled(list.map((x, i) => kiwi({ ...base, departureDate: x.split("-").reverse().join("/"), max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: min, stopover_to: 24, sort: "price" }, 20 + i)))
      const hub = (t: any) => (DATA as any[]).find((a) => a.car && a.c === t?.outbound?.segments?.[0]?.to)
      const days = all.map((r, i) => {
        const best = r.status === "fulfilled" ? r.value.filter((t) => t?.outbound?.segments?.length === 2 && hub(t)).sort((a, b) => a.price - b.price)[0] : null
        return { date: list[i], ok: r.status === "fulfilled", price: best ? Math.round(best.price) : null, hub: best ? hub(best).c : null }
      })
      const good = days.every((x) => x.ok)
      return Response.json({ days, currency: cur, provider: "kiwi", at: now }, { headers: { ...cache, "Netlify-CDN-Cache-Control": good ? "public, durable, s-maxage=3600" : "public, s-maxage=60" } })
    }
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
      return Response.json({ conn: ownNames(trips, O, D), currency: cur, provider: "kiwi", mode: "live", at: now }, { headers: good.length === all.length ? cache : { ...cache, "Netlify-CDN-Cache-Control": "public, s-maxage=60" } })
    }
    const conn = { ...base, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: min, stopover_to: 24 }
    try {
      // ?via=IST: one search returns about 15 trips, so a chosen layover city gets a search of its own
      let directFailed = false
      const [a, b, c, v] = await Promise.all([
        kiwi({ ...conn, sort: "price" }, 1),
        kiwi({ ...conn, sort: "quality" }, 2),
        kiwi({ ...base, max_sector_stopovers: 0, sort: "price" }, 3).catch(() => { directFailed = true; return [] }),
        via ? kiwi({ ...conn, stopover_airports: via, sort: "price" }, 4).then((l) => l.filter((t) => t?.outbound?.segments?.length === 2)).catch(() => []) : [],
      ])
      // no direct flight that day: the fastest trips with one stop, for who would rather not have a layover on this leg
      const fast = c.length || directFailed ? [] : await kiwi({ ...base, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, sort: "duration" }, 5).then((l) => l.slice(0, 6)).catch(() => [])
      return Response.json({ conn: ownNames([...a, ...b, ...v], O, D), direct: ownNames(c, O, D), fast: ownNames(fast, O, D), directFailed, currency: cur, provider: "kiwi", mode: "live", at: now }, { headers: directFailed ? { ...cache, "Netlify-CDN-Cache-Control": "public, s-maxage=60" } : cache })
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
