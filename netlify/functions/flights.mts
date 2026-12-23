import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"
import { inTown } from "../lib/town.ts"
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
// Its public search answers about thirty questions in a row, for all our visitors together, then says "Something went
// wrong" until it has rested. So we ask little, wait a bit longer before each new try, and stop before the visitor gives up.
async function kiwi(args: Record<string, unknown>, id: number, until = Date.now() + 6500, step = 600): Promise<any[]> {
  for (let i = 0; ; i++) {
    try { return await kiwiOnce(args, id + 10 * i) } catch (e: any) {
      const wait = step * (i + 1) * (0.8 + Math.random() * 0.4)
      if (e?.name === "TimeoutError" || i >= 4 || Date.now() + wait > until) throw e
      console.log("kiwi retry", id, i + 1, e?.message)
      await new Promise((r) => setTimeout(r, wait))
    }
  }
}
// two questions at a time: what loads in the background must not use up what the next visitor needs
async function paced(jobs: (() => Promise<any[]>)[]): Promise<PromiseSettledResult<any[]>[]> {
  const out: PromiseSettledResult<any[]>[] = []; let next = 0
  const run = async () => { while (next < jobs.length) { const i = next++; out[i] = (await Promise.allSettled([jobs[i]()]))[0] } }
  await Promise.all([run(), run()])
  return out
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
  const exact = cheap((await kiwi({ ...q, ...back }, 1, until, 900)).filter((t) => sameLeg(t?.outbound, o) && sameLeg(t?.inbound, r)))[0] || null
  if (exact) return { exact, near: [] }
  // not sold together: the same outbound with other returns of the same kind
  const seen = new Set<string>(), via = (l: any) => l.segments.slice(0, -1).map((s: any) => s.to).join()
  const near = cheap((await kiwi(q, 11, until, 900).catch(() => [])).filter((t) => sameLeg(t?.outbound, o) && t?.inbound?.segments?.length === r.length && via(t.inbound) === r.slice(0, -1).map((f) => f.to).join()))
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
  const brief = { ...cache, "Netlify-CDN-Cache-Control": "public, s-maxage=60" }   // part of the search failed: the next visitor gets the full answer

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
        return Response.json({ ...p, currency: cur, provider: "kiwi", at: now }, { headers: p.exact ? cache : brief })
      } catch (e: any) {
        console.log("kiwi pair failed", from, to, date, ret, e?.message)
        return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: e?.name === "TimeoutError" ? 504 : 502 })
      }
    }
    // ?days=1: the cheapest trip the page would show on each of the three days before and after (it knows the day itself).
    // h: hours in town people ask for, n: nights too, s: 30 minutes more to get back, oa and da: only this airport.
    // One question covers three days: Kiwi.com sends the 15 cheapest trips, so the first good one of a day is the cheapest of that day.
    if (u.searchParams.get("days") === "1") {
      const hours = Math.min(10, Math.max(3, parseFloat(u.searchParams.get("h") || "") || 3)), nights = u.searchParams.get("n") === "1", serene = u.searchParams.get("s") === "1" ? 30 : 0, oa = u.searchParams.get("oa") || "", da = u.searchParams.get("da") || ""
      const until = Date.now() + 12000, iso = (n: number) => new Date(day + n * 86400000).toISOString().slice(0, 10), dmy = (x: string) => x.split("-").reverse().join("/")
      const sides = [[-3, -2, -1], [1, 2, 3]].map((l) => l.filter((n) => day + n * 86400000 > now - 86400000).map(iso)).filter((l) => l.length)
      const ask = (l: string[], id: number) => () => kiwi({ ...base, departureDate: dmy(l[0]), departureDateTo: dmy(l[l.length - 1]), max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: min, stopover_to: 24, ...(via ? { stopover_airports: via } : {}), sort: "price" }, id, until, 900)
      const best = new Map<string, any>(), known = new Set<string>(), sleeps = new Set<string>(), full = new Set<string>()
      const keep = (trips: any[]) => {
        for (const t of trips) {
          const s = t?.outbound?.segments, x = String(s?.[0]?.departureTime || "").slice(0, 10)
          if (s?.length !== 2 || (oa && s[0].from !== oa) || (da && s[1].to !== da) || best.get(x)?.price <= t.price) continue
          const w = inTown((DATA as any[]).find((a) => a.c === s[0].to), O, D, s, serene); if (!w || w.min < hours * 60) continue
          if (nights || !w.night) best.set(x, t); else sleeps.add(x)
        }
      }
      const crowded: string[] = [];
      (await paced(sides.map((l, i) => ask(l, 20 + i)))).forEach((r, i) => {
        if (r.status !== "fulfilled") return
        keep(r.value)
        for (const x of sides[i]) { if (best.has(x) || r.value.length < 12) known.add(x); else crowded.push(x) }
      });
      // a day pushed out of the list by cheaper ones gets a question of its own
      (await paced(crowded.map((x, i) => ask([x], 24 + i)))).forEach((r, i) => { if (r.status === "fulfilled") { keep(r.value); known.add(crowded[i]); if (r.value.length >= 12) full.add(crowded[i]) } })
      const days = sides.flat().map((x) => ({ date: x, ok: known.has(x), price: best.has(x) ? Math.round(best.get(x).price) : null, hub: best.has(x) ? best.get(x).outbound.segments[0].to : null, ...(best.has(x) ? {} : { night: sleeps.has(x), more: full.has(x) }) }))   // night: only with a night in the city, more: there may be a dearer one, the list was full
      return Response.json({ days, currency: cur, provider: "kiwi", at: now }, { headers: days.every((x) => x.ok) ? { ...cache, "Netlify-CDN-Cache-Control": "public, durable, s-maxage=3600" } : brief })
    }
    // ?stops=2: trips with two layovers, asked for separately so the first results stay quick.
    // One search only returns 15 trips, mostly with one stop, so the day is split in three to see more of them.
    if (u.searchParams.get("stops") === "2") {
      const two = { ...base, max_sector_stopovers: 2, allow_diff_airport_connection: false, stopover_from: 5, stopover_to: 24 }
      const until = Date.now() + 12000
      const all = await paced([
        () => kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 0, dtime_to: 9 }, 1, until, 900),
        () => kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 9, dtime_to: 14 }, 2, until, 900),
        () => kiwi({ ...two, allow_self_transfer: true, sort: "price", dtime_from: 14, dtime_to: 23 }, 3, until, 900),
        () => kiwi({ ...two, allow_self_transfer: false, sort: "duration" }, 4, until, 900),
      ])
      const good = all.filter((r) => r.status === "fulfilled") as PromiseFulfilledResult<any[]>[]
      if (!good.length) return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: 502 })
      const seen = new Set<string>()
      const trips = good.flatMap((r) => r.value).filter((t) => t?.outbound?.segments?.length === 3 && !seen.has(t.id) && seen.add(t.id))
      // when part of the search failed, keep the answer only for a minute so the next visitor gets the full one
      return Response.json({ conn: ownNames(trips, O, D), currency: cur, provider: "kiwi", mode: "live", at: now }, { headers: good.length === all.length ? cache : brief })
    }
    const conn = { ...base, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, stopover_from: min, stopover_to: 24 }
    // ?via=IST: one search returns about 15 trips, so a chosen layover city gets a search of its own
    const until = Date.now() + 6500
    const [a, b, c, v] = await Promise.allSettled([
      kiwi({ ...conn, sort: "price" }, 1, until),
      kiwi({ ...conn, sort: "quality" }, 2, until - 4500),   // more cities to choose from: gives way first when Kiwi.com is busy
      kiwi({ ...base, max_sector_stopovers: 0, sort: "price" }, 3, until),
      via ? kiwi({ ...conn, stopover_airports: via, sort: "price" }, 4, until) : Promise.resolve([] as any[]),
    ])
    const list = (r: PromiseSettledResult<any[]>) => r.status === "fulfilled" ? r.value : []
    if (a.status === "rejected" && b.status === "rejected") {
      console.log("kiwi failed", from, to, date, a.reason?.message)
      return Response.json({ error: "upstream", message: "Kiwi.com search failed" }, { status: a.reason?.name === "TimeoutError" ? 504 : 502 })
    }
    // no direct flight that day: the fastest trips with one stop, for who would rather not have a layover on this leg
    const directFailed = c.status === "rejected", noDirect = !directFailed && !c.value.length
    const [f] = await Promise.allSettled([noDirect ? kiwi({ ...base, max_sector_stopovers: 1, allow_self_transfer: false, allow_diff_airport_connection: false, sort: "duration" }, 5, Date.now() + 3000) : Promise.resolve([] as any[])])
    const partial = a.status === "rejected" || v.status === "rejected"   // the page says that cheaper trips may be missing
    const whole = !partial && !directFailed && b.status === "fulfilled" && f.status === "fulfilled"
    return Response.json({ conn: ownNames([...list(a), ...list(b), ...list(v).filter((t) => t?.outbound?.segments?.length === 2)], O, D), direct: ownNames(list(c), O, D), fast: ownNames(list(f).slice(0, 6), O, D), directFailed, partial, currency: cur, provider: "kiwi", mode: "live", at: now }, { headers: whole ? cache : brief })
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
