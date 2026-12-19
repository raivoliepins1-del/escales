import type { Config } from "@netlify/functions"
import DATA from "../../src/data.json"

// GET /api/tours?hub=VIE&date=2027-02-18&win=520&town=500&s=Stephansdom|Kaisergruft&lang=en
// Viator experiences that fit a layover: ready-made layover tours with airport pickup, short city tours,
// a ticket or tour for the plan's headline sights, and an airport transfer.
// Source: the official Viator Partner API when VIATOR_API_KEY is set (affiliate account, Basic Access),
// otherwise Viator's public experiences endpoint. With VIATOR_PID set, every link carries LayGo's
// affiliate id, so bookings within 30 days earn LayGo the commission.

const UA = "LayGo/1.0 (+https://laygo-app.netlify.app)"
const VMCP = "https://exp-app-mcp.prod.ep.viator.com/mcp"
const VAPI = "https://api.viator.com/partner"
const IATA = /^[A-Z]{3}$/, DAY = /^\d{4}-\d{2}-\d{2}$/

type P = { t: string; u: string; img: string; r: number | null; n: number; p: number | null; p0: number | null; d: number | null; d2: number | null; fc: boolean }

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
const score = (x: P) => (x.r || 4) * Math.log10((x.n || 0) + 2)

function fromMcp(e: any): P | null {
  if (!e || !e.title || !e.clickOffToLander) return null
  const d = e.duration || {}
  return {
    t: String(e.title), u: String(e.clickOffToLander), img: String(e.thumbnail || ""),
    r: typeof e.rating === "number" ? Math.round(e.rating * 10) / 10 : null, n: +e.reviewCount || 0,
    p: typeof e.fromPrice === "number" ? e.fromPrice : null, p0: typeof e.fromPriceBeforeDiscount === "number" ? e.fromPriceBeforeDiscount : null,
    d: d.fixedDurationInMinutes ?? d.variableDurationFromMinutes ?? null, d2: d.variableDurationToMinutes ?? null, fc: !!e.freeCancellation,
  }
}
function fromApi(x: any): P | null {
  if (!x || !x.title || !x.productUrl) return null
  const cover = (x.images || []).find((i: any) => i.isCover) || (x.images || [])[0]
  const v = cover ? [...(cover.variants || [])].sort((a: any, b: any) => Math.abs(a.width - 480) - Math.abs(b.width - 480))[0] : null
  const d = x.duration || {}, rv = x.reviews || {}, pr = (x.pricing || {}).summary || {}
  return {
    t: String(x.title), u: String(x.productUrl), img: v ? String(v.url) : "",
    r: typeof rv.combinedAverageRating === "number" ? Math.round(rv.combinedAverageRating * 10) / 10 : null, n: +rv.totalReviews || 0,
    p: typeof pr.fromPrice === "number" ? pr.fromPrice : null, p0: typeof pr.fromPriceBeforeDiscount === "number" ? pr.fromPriceBeforeDiscount : null,
    d: d.fixedDurationInMinutes ?? d.variableDurationFromMinutes ?? null, d2: d.variableDurationToMinutes ?? null, fc: (x.flags || []).includes("FREE_CANCELLATION"),
  }
}

async function viaMcp(term: string, date: string, dur: number | null, cur: string, locale: string, id: number): Promise<P[]> {
  const args: Record<string, unknown> = { searchTerm: term, startDate: date, endDate: date, currency: cur, locale, limit: 8 }
  if (dur) args.duration = Math.round(dur)
  const res = await fetch(VMCP, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", "User-Agent": UA },
    body: JSON.stringify({ jsonrpc: "2.0", id, method: "tools/call", params: { name: "search_experiences", arguments: args } }),
    signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw new Error("viator " + res.status)
  const raw = await res.text()
  let msg: any = null
  if ((res.headers.get("content-type") || "").includes("event-stream")) {
    for (const line of raw.split(/\r?\n/)) if (line.startsWith("data:")) { try { const m = JSON.parse(line.slice(5).trim()); if (m && m.id === id) msg = m } catch {} }
  } else { try { msg = JSON.parse(raw) } catch {} }
  const r = (msg && msg.result) || {}
  if (!msg || msg.error || r.isError) throw new Error("viator rpc")
  let s: any = r.structuredContent
  if (!s || !Array.isArray(s.experiences)) { try { s = JSON.parse((r.content || []).find((c: any) => c.type === "text")?.text || "{}") } catch { s = {} } }
  return (Array.isArray(s.experiences) ? s.experiences : []).map(fromMcp).filter(Boolean) as P[]
}

async function viaApi(key: string, term: string, dur: number | null, cur: string, lang: string): Promise<P[]> {
  const body: any = { searchTerm: term, searchTypes: [{ searchType: "PRODUCTS", pagination: { start: 1, count: 8 } }], currency: cur, productSorting: { sort: "DEFAULT" } }
  if (dur) body.productFiltering = { durationInMinutes: { from: 0, to: Math.round(dur) } }
  const res = await fetch(`${VAPI}/search/freetext`, {
    method: "POST",
    headers: { "exp-api-key": key, Accept: "application/json;version=2.0", "Accept-Language": lang === "fr" ? "fr-FR" : "en-US", "Content-Type": "application/json", "User-Agent": UA },
    body: JSON.stringify(body), signal: AbortSignal.timeout(12000),
  })
  if (!res.ok) throw new Error("viator api " + res.status)
  const j: any = await res.json()
  return ((j.products && j.products.results) || []).map(fromApi).filter(Boolean) as P[]
}

/* LayGo's affiliate id on every link, when the partner account exists */
function tag(u: string): string {
  const pid = (Netlify.env.get("VIATOR_PID") || "").trim(); if (!pid) return u
  try { const x = new URL(u); x.searchParams.set("pid", pid); x.searchParams.set("mcid", (Netlify.env.get("VIATOR_MCID") || "42383").trim()); x.searchParams.set("medium", "link"); x.searchParams.delete("client"); return x.href } catch { return u }
}

/* only what starts in the layover city: Viator's addresses read /tours/<City>/…, and its search also answers with other cities */
const NEAR: Record<string, string[]> = {
  HKG: ["hong kong"], DEL: ["delhi"], JFK: ["new york"], IAD: ["washington"], KIX: ["osaka", "sennichimae"],
  DPS: ["bali", "ubud", "kuta", "seminyak", "denpasar", "sanur", "canggu", "jimbaran", "nusa dua", "uluwatu", "legian"],
  MRU: ["mauritius", "port louis", "chamarel", "trou deau douce", "grand baie", "flic en flac"], RUN: ["reunion", "saint denis", "saint gilles", "saint pierre"],
  MLE: ["male", "maldives"], CDG: ["paris"], ORY: ["paris"],
}
const cityOf = (u: string) => fold(decodeURIComponent((u.match(/\/tours\/([^/?]+)\//) || [])[1] || "")).replace(/[^a-z]+/g, " ").trim()
const inCity = (hub: string, city: string) => { const l = NEAR[hub] || [fold(city).replace(/[^a-z]+/g, " ").trim()]; return (x: P) => { const c = cityOf(x.u); return !!c && l.some((w) => (" " + c + " ").includes(" " + w + " ")) } }
/* a title that says when it happens has to match the hours in town */
const LATE = /\b(evening|night|nights|nighttime|sunset|dinner|nightlife|by night|after dark|soir|soiree|nuit|nocturne|diner|coucher (de|du) soleil|illuminations?)\b/, EARLY = /\b(sunrise|early morning|breakfast|lever (de|du) soleil|petit dejeuner|matinale?)\b/
const gapOf = (h: number) => (h >= 16.5 ? 6 : 1.5)   // a stop after 16:30 can be an evening visit
const inHours = (a: number, b: number) => (x: P) => { const t = fold(x.t + " " + ((x.u.match(/\/tours\/[^/?]+\/([^/?]+)\//) || [])[1] || "").replace(/-/g, " ")), len = (x.d || 60) / 60; return !(LATE.test(t) && b < 17.5 + len) && !(LATE.test(t) && a > 23) && !(EARLY.test(t) && !/sunset/.test(t) && a > 8.5) }

// cities with several airports: a transfer from one of the others is no use to someone who lands here
const OTHER: Record<string, RegExp> = {
  PVG: /hongqiao|\bsha\b/, SHA: /pudong|\bpvg\b/, PEK: /daxing|\bpkx\b/, PKX: /capital airport|\bpek\b/, IST: /sabiha|gokcen|\bsaw\b/, SAW: /new airport|\bist\b/, HND: /narita|\bnrt\b/, NRT: /haneda|\bhnd\b/,
  CDG: /orly|beauvais/, ORY: /charles|\bcdg\b|beauvais/, LHR: /gatwick|stansted|luton|london city airport/, LGW: /heathrow|stansted|luton|london city airport/, MXP: /linate|bergamo|\bbgy\b/, FCO: /ciampino/, BKK: /don mu|\bdmk\b/, DMK: /suvarna|\bbkk\b/,
  ICN: /gimpo|\bgmp\b/, JFK: /newark|\bewr\b|la ?guardia|\blga\b/, EWR: /\bjfk\b|kennedy|la ?guardia|\blga\b/, DXB: /sharjah|maktoum|\bdwc\b/, KUL: /subang/, IAD: /reagan|\bdca\b|baltimore|\bbwi\b/, YYZ: /billy bishop/, EZE: /aeroparque|jorge newbery/, GRU: /congonhas|viracopos/,
}
const STOP = new Set(["museum", "museo", "musee", "church", "cathedral", "palace", "castle", "tower", "temple", "garden", "gardens", "park", "square", "market", "bridge", "gallery", "street", "house", "old", "town", "city", "centre", "center", "national", "royal", "imperial", "great", "saint", "st", "the", "and", "der", "die", "das", "des", "del", "della", "von", "und"])
const toks = (s: string, city: string) => fold(s).split(/[^a-z0-9]+/).filter((w) => w.length >= 5 && !STOP.has(w) && !fold(city).split(/\s+/).includes(w))

export default async (req: Request) => {
  const u = new URL(req.url)
  const hub = (u.searchParams.get("hub") || "").toUpperCase(), date = u.searchParams.get("date") || ""
  const win = Math.max(0, Math.min(1440, parseInt(u.searchParams.get("win") || "0", 10) || 0))
  const town = Math.max(0, Math.min(1440, parseInt(u.searchParams.get("town") || "0", 10) || 0))
  const lang = u.searchParams.get("lang") === "fr" ? "fr" : "en", cur = /^[A-Z]{3}$/.test(u.searchParams.get("cur") || "") ? u.searchParams.get("cur")! : "EUR"
  const sights = (u.searchParams.get("s") || "").split("|").map((x) => x.trim()).filter((x) => x && x.length <= 90).slice(0, 2)
  const num = (v: string | null, d: number) => { const n = parseFloat(v || ""); return n >= 0 && n <= 48 ? n : d }
  const a0 = num(u.searchParams.get("a"), 9), b0 = num(u.searchParams.get("b"), 21), at0 = (u.searchParams.get("st") || "").split("|").map((v) => num(v, -1))
  const H: any = (DATA as any[]).find((a) => a.c === hub)
  if (!IATA.test(hub) || !H || !DAY.test(date)) return Response.json({ error: "bad_request" }, { status: 400 })
  const day = Date.parse(date + "T12:00:00Z"), now = Date.now()
  if (!(day > now - 86400000 && day < now + 400 * 86400000)) return Response.json({ error: "bad_date" }, { status: 400 })

  let country = ""; try { country = new Intl.DisplayNames(["en"], { type: "region" }).of(H.cc) || "" } catch {}
  const city = String(H.cityEN || H.city), where = country ? `${city}, ${country}` : city
  const key = (Netlify.env.get("VIATOR_API_KEY") || "").trim(), locale = lang === "fr" ? "fr-FR" : "en-GB"
  let n = 0
  const find = async (term: string, dur: number | null): Promise<P[]> => {
    if (key) { try { return await viaApi(key, term, dur, cur, lang) } catch {} }
    return viaMcp(term, date, dur, cur, locale, ++n)
  }
  const q = await Promise.allSettled([
    win >= 150 ? find(`layover tour with airport pickup in ${where}`, Math.min(win, 720)) : Promise.resolve([]),
    town >= 90 ? find(`${where} highlights tour`, Math.min(town, 360)) : Promise.resolve([]),
    find(`private transfer from ${city} airport to the city centre`, 150),
    ...sights.map((s) => find(`${s}, ${where}`, town >= 60 ? Math.min(town, 360) : null)),
  ])
  const got = (i: number) => (q[i] && q[i].status === "fulfilled" ? (q[i] as PromiseFulfilledResult<P[]>).value : [])
  if (q.every((x) => x.status === "rejected")) return Response.json({ error: "upstream" }, { status: 502, headers: { "Cache-Control": "no-store" } })

  const isLay = (x: P) => /layover|stopover|transit|lay-over|escale/i.test(x.t)
  const isTransfer = (x: P) => /transfer|shuttle|private car|chauffeur/i.test(x.t) && !isLay(x)
  const isFar = (x: P) => /day trip|full.day|multi.day|\b\d+\s*days?\b|from .+ to /i.test(x.t)
  // "Taj Mahal from Delhi": starts here, but the visit is in another place
  const away = new RegExp(`\\b(from|depuis|au depart de) (the |new )?${fold(city).replace(/[^a-z ]/g, ".")}\\b`)
  const isAway = (x: P) => away.test(fold(x.t))
  const isDark = (x: P) => /hitler|nazi|third reich|ghost|crime|murder|horror|haunted|pub crawl/i.test(x.t)
  const good = (x: P) => score(x) + (/highlight|best of|old (city|town)|historic|essential|must.see|skip.the.line|walking tour|city tour/i.test(x.t) ? .6 : 0)
  const seen = new Set<string>(), uniq = (x: P) => { const k = x.u.split("?")[0]; if (seen.has(k)) return false; seen.add(k); return true }

  const here = inCity(hub, city), fits = inHours(a0, b0)
  const layover = got(0).filter((x) => here(x) && fits(x) && isLay(x) && !isFar(x) && !isDark(x) && (x.d == null || (x.d >= 90 && x.d <= win))).sort((a, b) => score(b) - score(a)).filter(uniq).slice(0, 3)
  const tours = got(1).filter((x) => here(x) && !isAway(x) && fits(x) && !isTransfer(x) && !isFar(x) && !isDark(x) && x.d != null && x.d >= 45 && x.d <= town).sort((a, b) => good(b) - good(a)).filter(uniq).slice(0, 3)
  const transfer = got(2).filter((x) => here(x) && isTransfer(x) && !(OTHER[hub] && OTHER[hub].test(fold(x.t))) && /airport/i.test(x.t) && !/expo|exhibition|convention|cruise|\bport\b|seaport|railway|train station|disney|stadium/i.test(x.t) && x.p != null && (x.r == null || x.r >= 4)).sort((a, b) => (a.p! - b.p!) || score(b) - score(a))[0] || null
  const forSight: Record<string, P> = {}
  sights.forEach((s, i) => {
    const want = toks(s, city); if (!want.length) return
    const used = new Set(Object.values(forSight).map((x) => x.u))
    const ok = at0[i] >= 0 ? inHours(at0[i], at0[i] + (gapOf(at0[i]))) : fits
    const m = got(3 + i).filter((x) => here(x) && ok(x) && !isFar(x) && !isTransfer(x) && !isDark(x) && !used.has(x.u) && want.some((w) => fold(x.t).includes(w))).sort((a, b) => score(b) - score(a))[0]
    if (m) forSight[s] = m
  })
  const out = (x: P | null) => x && { ...x, u: tag(x.u) }
  return Response.json(
    { provider: "viator", src: key ? "api" : "public", tagged: !!(Netlify.env.get("VIATOR_PID") || "").trim(), cur, layover: layover.map(out), tours: tours.map(out), transfer: out(transfer), sights: Object.fromEntries(Object.entries(forSight).map(([k, v]) => [k, out(v)])), at: now },
    { headers: { "Cache-Control": "public, max-age=3600", "Netlify-CDN-Cache-Control": "public, durable, s-maxage=43200, stale-while-revalidate=86400", "Netlify-Vary": "query" } },
  )
}

export const config: Config = {
  path: "/api/tours",
  method: "GET",
  rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 },
}
