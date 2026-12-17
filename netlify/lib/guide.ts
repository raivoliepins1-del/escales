// City guide built from free, open sources: Wikivoyage (text, CC BY-SA) and Wikimedia Commons / Wikipedia (photos).
// Everything is parsed here on the server and cached at Netlify's CDN, so visitors never hit Wikimedia directly.
import DATA from "../../src/data.json"
import CEN from "../../src/centres.json"

const UA = "LayGo/1.0 (https://laygo-app.netlify.app; student project)"
const TITLE: Record<string, Record<string, string>> = {
  en: { "Paris Orly": "Paris", "New York": "New York City", "Washington": "Washington, D.C.", "Bali": "Bali", "Réunion": "Réunion", "Mauritius": "Mauritius" },
  fr: { "Paris Orly": "Paris", "Mexico": "Mexico" },
}
const CEN_: Record<string, [number, number]> = CEN as any

export type Sight = { n: string; d: string; lat: number | null; lon: number | null; km: number | null; img: string | null; file: string | null; wp: string | null; kind: "see" | "do" | "eat" }
export type Guide = { hub: string; city: string; lang: string; textLang: string; tipsLang: string; src: { title: string; url: string }; sights: Sight[]; eats?: Eat[]; tips: Record<string, string>; at: number }

// l = price level: 1 budget, 2 mid-range, 3 splurge, taken from the Wikivoyage section the place is listed in (null when it says nothing)
export type Eat = { n: string; d: string; lat: number; lon: number; km: number; l: number | null; p?: string; h?: string; u?: string; a?: string; file?: string | null; img?: string | null }

const km = (a: [number, number], b: [number, number]) => {
  const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(h))
}

async function api(host: string, p: Record<string, string>, ms = 8000): Promise<any> {
  const u = `https://${host}/w/api.php?` + new URLSearchParams({ ...p, format: "json", formatversion: "2", maxlag: "5" })
  for (let k = 0; ; k++) {
    const r = await fetch(u, { headers: { "User-Agent": UA, "Api-User-Agent": UA }, signal: AbortSignal.timeout(ms) })
    if (r.ok) { const j = await r.json(); if (j?.error?.code === "maxlag" && k < 1) { await new Promise((f) => setTimeout(f, 1200)); continue } if (j?.error) throw new Error("wm_" + j.error.code); return j }
    if ((r.status === 429 || r.status >= 500) && k < 1) { await new Promise((f) => setTimeout(f, 1200)); continue }
    throw new Error(`wm_${r.status}`)
  }
}
// set when a secondary lookup failed: the guide is still served but cached briefly, so a better one replaces it soon
export const CTX = { partial: false }
export async function pages(host: string, titles: string[]): Promise<{ title: string; text: string }[]> {
  if (!titles.length) return []
  const j = await api(host, { action: "query", prop: "revisions", rvprop: "content", rvslots: "main", redirects: "1", titles: titles.join("|") })
  return (j?.query?.pages || []).filter((p: any) => p.revisions).map((p: any) => ({ title: p.title, text: p.revisions[0]?.slots?.main?.content || "" }))
}

// ---------- wikitext helpers ----------
type Tpl = { name: string; p: Record<string, string>; start: number; end: number }
function scan(src: string): Tpl[] {
  const out: Tpl[] = []
  for (let i = 0; i < src.length - 1; i++) {
    if (src[i] !== "{" || src[i + 1] !== "{") continue
    let d = 0, j = i
    for (; j < src.length - 1; j++) {
      if (src[j] === "{" && src[j + 1] === "{") { d++; j++ }
      else if (src[j] === "}" && src[j + 1] === "}") { d--; j++; if (d === 0) break }
    }
    const body = src.slice(i + 2, j - 1)
    out.push({ ...split(body), start: i, end: j + 1 })
    i = j
  }
  return out
}
function split(body: string) {
  const parts: string[] = []; let d = 0, cur = ""
  for (let i = 0; i < body.length; i++) {
    const c = body[i], n = body[i + 1]
    if ((c === "{" && n === "{") || (c === "[" && n === "[")) { d++; cur += c + n; i++; continue }
    if ((c === "}" && n === "}") || (c === "]" && n === "]")) { d--; cur += c + n; i++; continue }
    if (c === "|" && d === 0) { parts.push(cur); cur = ""; continue }
    cur += c
  }
  parts.push(cur)
  const name = (parts.shift() || "").trim().toLowerCase()
  const p: Record<string, string> = {}
  let k = 1
  for (const x of parts) {
    const e = x.indexOf("=")
    if (e > 0 && !/[\[{]/.test(x.slice(0, e))) p[x.slice(0, e).trim().toLowerCase()] = x.slice(e + 1).trim()
    else p[String(k++)] = x.trim()
  }
  return { name, p }
}
const KEEP = /^(iata|icao|km|mi|m|ft|c|f|metric|lang|nowrap|small|smaller|station|marker|flag|rint|transit|line|ruby|zh|ja|ko|th|ar|tr|sic|nb)$/
function untemplate(s: string): string {
  let out = "", last = 0
  for (const t of scan(s)) {
    out += s.slice(last, t.start)
    if (KEEP.test(t.name)) {
      const v = t.p.name || t.p["1"] || ""
      out += t.name === "km" || t.name === "mi" || t.name === "m" ? `${v} ${t.name}` : t.name === "c" ? `${v} °C` : t.name === "rint" ? (t.p["2"] || v) : v
    }
    last = t.end
  }
  return out + s.slice(last)
}
export function clean(s: string): string {
  if (!s) return ""
  s = s.replace(/<!--[\s\S]*?-->/g, "").replace(/<ref[^>]*\/>/g, "").replace(/<ref[\s\S]*?<\/ref>/g, "")
  s = untemplate(s)
  for (let k = 0; k < 3; k++) s = s.replace(/\[\[(?:File|Image|Fichier|Media):[^\[\]]*(?:\[\[[^\]]*\]\][^\[\]]*)*\]\]/gi, "")
  s = s.replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1").replace(/\[https?:\/\/[^\]]+\]/g, "")
  s = s.replace(/'{2,}/g, "").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
  s = s.replace(/^[*#:;]+\s*/gm, "").replace(/\s+/g, " ").trim()
  return s
}
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-ZÀ-Ý0-9«"(])/).map((x) => x.trim()).filter((x) => x.length > 25 && x.length < 400)
function cut(s: string, n: number) {
  if (s.length <= n) return s
  const ss = sentences(s); let o = ""
  for (const x of ss) { if ((o + " " + x).trim().length > n) break; o = (o + " " + x).trim() }
  return o || s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…"
}
type Sec = { h: string; lvl: number; body: string }
function sections(text: string): Sec[] {
  const re = /^(={2,4})\s*([^=].*?)\s*\1\s*$/gm, out: Sec[] = []; let m: RegExpExecArray | null, prev: { h: string; lvl: number; i: number } | null = null
  while ((m = re.exec(text))) {
    if (prev) out.push({ h: prev.h, lvl: prev.lvl, body: text.slice(prev.i, m.index) })
    prev = { h: clean(m[2]).toLowerCase(), lvl: m[1].length, i: m.index + m[0].length }
  }
  if (prev) out.push({ h: prev.h, lvl: prev.lvl, body: text.slice(prev.i) })
  return out
}
// body of a level 2 section including its subsections
function block(secs: Sec[], re: RegExp): string {
  const i = secs.findIndex((s) => s.lvl === 2 && re.test(s.h)); if (i < 0) return ""
  let o = secs[i].body
  for (let j = i + 1; j < secs.length && secs[j].lvl > 2; j++) o += "\n" + secs[j].body
  return o
}
function sub(secs: Sec[], parent: RegExp, re: RegExp): string {
  const i = secs.findIndex((s) => s.lvl === 2 && parent.test(s.h)); if (i < 0) return ""
  for (let j = i + 1; j < secs.length && secs[j].lvl > 2; j++) if (re.test(secs[j].h)) {
    let o = secs[j].body; const L = secs[j].lvl
    for (let k = j + 1; k < secs.length && secs[k].lvl > L; k++) o += "\n" + secs[k].body
    return o
  }
  return ""
}

// ---------- listings ----------
const SEE = /^(see|voir|do|faire|listing|eat|manger)$/
// the price level from a section title such as "Budget", "Mid-range", "Bon marché" or "Luxe"
const levelOf = (h: string): number | null => /budget|cheap|bon march|[ée]conomique|petits? prix|pas cher|street food|food (stall|court|cart|truck)|hawker|fast/i.test(h) ? 1 : /splurge|expensive|upscale|luxe|haut de gamme|gastronomi|^cher|fine dining|[ée]lev[ée]/i.test(h) ? 3 : /mid|moyen|mod[ée]r/i.test(h) ? 2 : null
const levelText = (d: string): number | null => /fine dining|michelin|gourmet|upscale|high.?end|expensive|haute cuisine|gastronomique|tasting menu|splurge|pricey|très cher|luxueu|five.star|5.star/i.test(d) && !/not (too |very )?(expensive|pricey)|inexpensive|in expensive|pas (trop )?cher/i.test(d) ? 3 : /\b(cheap|inexpensive|budget|affordable|bon marché|pas cher|abordable|economical|street food|prix raisonnables?|good value|self.service|food stall|takeaway|take-away)\b/i.test(d) ? 1 : null
// "Forbidden City (紫禁城 Zǐjìnchéng) or Palace Museum" → "Forbidden City"
function shortName(n: string): string {
  let o = n.replace(/\s*[(（][^)）]*[^\u0000-\u024F\s,.;:'’\-–()][^)）]*[)）]/g, "").replace(/\s+/g, " ").trim()
  if (o.length > 48) o = o.split(/\s+(?:or|ou|aka|alias)\s+|\s*[\/;–]\s*/)[0].trim()
  return o
}
function listingsIn(text: string, hint: "see" | "do" | "eat" | null, lvl: number | null = null): Sight[] {
  const out: Sight[] = []
  for (const t of scan(text)) {
    if (!SEE.test(t.name)) continue
    const p = t.p, type = (p.type || "").toLowerCase()
    let kind: "see" | "do" | "eat" | null = t.name === "see" || t.name === "voir" ? "see" : t.name === "do" || t.name === "faire" ? "do" : t.name === "eat" || t.name === "manger" ? "eat" : null
    if (!kind) kind = /^(see|voir)$/.test(type) ? "see" : /^(do|faire)$/.test(type) ? "do" : /^(eat|manger)$/.test(type) ? "eat" : !type ? hint : null
    if (!kind) continue
    const n = shortName(clean(p.name || p.nom || "")); if (!n || n.length > 80) continue
    const lat = parseFloat(p.lat || p.latitude || ""), lon = parseFloat(p.long || p.longitude || p.lon || "")
    const file = clean(p.image || "").replace(/^(File|Fichier|Image):/i, "") || null
    out.push({ n, d: cut(clean(p.content || p.description || ""), 230), lat: Number.isFinite(lat) ? lat : null, lon: Number.isFinite(lon) ? lon : null, km: null, img: null, file, wp: clean(p.wikipedia || p["wikipédia"] || "") || null, kind,
      ...(kind === "eat" ? { l: lvl ?? levelText(clean(p.content || p.description || "")), p: clean(p.price || p.prix || "").slice(0, 60), h: clean(p.hours || p.horaire || "").slice(0, 90), u: /^https?:\/\/[^\s"<>]+$/.test((p.url || "").trim()) ? p.url.trim() : "", a: clean(p.address || p.adresse || "").slice(0, 90) } : {}) } as any)
  }
  return out
}
export function listings(text: string): Sight[] {
  const secs = sections(text); let out: Sight[] = []
  for (let i = 0; i < secs.length; i++) {
    if (secs[i].lvl !== 2) continue
    let body = secs[i].body; for (let j = i + 1; j < secs.length && secs[j].lvl > 2; j++) body += "\n" + secs[j].body
    const h = secs[i].h, hint = /^(see|voir|à voir)/.test(h) ? "see" : /^(do|faire|à faire)/.test(h) ? "do" : /^(eat|manger)/.test(h) ? "eat" : null
    if (hint === "eat") {
      out = out.concat(listingsIn(secs[i].body, hint))
      let up: number | null = null
      for (let j = i + 1; j < secs.length && secs[j].lvl > 2; j++) { const l = levelOf(secs[j].h); if (secs[j].lvl === 3) up = l; out = out.concat(listingsIn(secs[j].body, hint, l ?? (secs[j].lvl > 3 ? up : null))) }
    } else out = out.concat(listingsIn(body, hint))
    if (hint === "see") {
      // attractions that have their own article (Forbidden City, Summer Palace…) are links, not listings
      let prose = "", last = 0; for (const t of scan(body)) { prose += body.slice(last, t.start); last = t.end } prose += body.slice(last)
      for (const m of prose.matchAll(/\[\[([^|\]#:]+)(?:\|([^\]]*))?\]\]/g)) {
        const tt = m[1].trim(); if (tt.includes("/") || tt.length > 60) continue
        out.push({ n: shortName(clean(m[2] || tt)), d: "", lat: null, lon: null, km: null, img: null, file: null, wp: tt, kind: "see", link: true } as any)
      }
    }
  }
  return out
}
export function districtTitles(text: string, city: string): string[] {
  const secs = sections(text), b = block(secs, /^(districts|quartiers|arrondissements)/) || ""
  const set: string[] = []
  for (const t of scan(b)) for (const [k, v] of Object.entries(t.p)) if (/^region\d+name$/.test(k)) { const m = v.match(/\[\[([^|\]]+)/); if (m) set.push(m[1].trim()); else { const w = clean(v).split(/[\s(]/)[0]; if (w) set.push(`${city}/${w}`) } }
  for (const m of b.matchAll(/\[\[([^|\]#]+)(?:\|[^\]]*)?\]\]/g)) { const x = m[1].trim(); if (x.toLowerCase().startsWith(city.toLowerCase() + "/") || x.includes("(")) set.push(x) }
  return [...new Set(set)].filter((x) => !/^(file|fichier|image|category|catégorie):/i.test(x)).slice(0, 10)
}

// ---------- practical tips ----------
const KW: Record<string, RegExp> = {
  air: /\b(train|metro|subway|mrt|bts|express|rail|bus|shuttle|taxi|navette|métro|rer|tram|ligne)\b/i,
  money: /\b(currency|atm|atms|cash|credit card|cards?|exchange|devise|monnaie|distributeurs?|en espèces|argent liquide|carte bancaire|change|euro|dollar|yuan|baht|lira|dirham|riyal|yen|won|ringgit|rupee|pound|krona|krone)\b/i,
  net: /\b(wi-?fi|sim|esim|internet|4g|5g|data)\b/i,
  bag: /(left luggage|luggage storage|baggage storage|lockers?\b|consigne)/i,
}
function pick(text: string, re: RegExp, n: number, boost?: RegExp, max = 300): string {
  const ss = sentences(clean(text)).filter((s) => re.test(s))
  const sc = ss.map((s, i) => ({ s, i, v: (boost && boost.test(s) ? 3 : 0) + (/\d+\s?(min|minutes|mins|km|h\b)/i.test(s) ? 1 : 0) - i * .01 }))
  const top = sc.sort((a, b) => b.v - a.v).slice(0, n).sort((a, b) => a.i - b.i)
  let o = ""; for (const x of top) { if ((o + " " + x.s).length > max) break; o = (o + " " + x.s).trim() }
  return o
}
function tipsOf(text: string, code: string): Record<string, string> {
  const secs = sections(text), noListings = (s: string) => { let o = "", last = 0; for (const t of scan(s)) { if (SEE.test(t.name) || /^(sleep|eat|drink|buy|go|listing)$/.test(t.name)) { o += s.slice(last, t.start); last = t.end } } return o + s.slice(last) }
  const getin = sub(secs, /^(get in|aller|y aller|arriver)/, /(plane|air|avion|aéroport|airport)/) || block(secs, /^(get in|aller|y aller|arriver)/)
  const tips: Record<string, string> = {}
  const codeRe = new RegExp(`\\b${code}\\b`)
  const flat = (src: string) => { let o = "", last = 0; for (const t of scan(src)) { o += src.slice(last, t.start); if (SEE.test(t.name) || /^(listing|go|marker)$/.test(t.name)) o += ` ${t.p.name || t.p.nom || ""}. ${t.p.content || t.p.description || ""} `; last = t.end } return o + src.slice(last) }
  const a = pick(flat(getin), KW.air, 2, codeRe); if (a) tips.air = a
  const m = pick(noListings(block(secs, /^(buy|acheter|argent|money)/)), KW.money, 2); if (m) tips.money = m
  const s = sentences(clean(noListings(block(secs, /^(stay safe|sécurité|rester en sécurité|se protéger)/)))).slice(0, 2).join(" "); if (s) tips.safe = cut(s, 300)
  const n = pick(noListings(block(secs, /^(connect|communiquer|communication)/)), KW.net, 2); if (n) tips.net = n
  const b = pick(text, KW.bag, 1, undefined, 300); if (b && /(airport|aéroport|terminal|station|gare)/i.test(b)) tips.bag = b
  return tips
}

// ---------- photos ----------
const thumb = (file: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, "_"))}?width=480`
type Info = { file?: string; views: number; lat?: number; lon?: number; title?: string }
async function wikiInfo(list: Sight[], lang: string): Promise<Map<Sight, Info>> {
  const out = new Map<Sight, Info>(); if (!list.length) return out
  const host = lang === "fr" ? "fr.wikipedia.org" : "en.wikipedia.org"
  for (let i = 0; i < list.length; i += 40) {
    const part = list.slice(i, i + 40), titles = part.map((s) => (s.wp || s.n.split(/\s+(?:or|ou)\s+/)[0]).slice(0, 120))
    try {
      const base = { action: "query", prop: "pageimages|pageviews|coordinates", piprop: "name", pvipdays: "30", colimit: "max", redirects: "1", titles: titles.join("|") }
      const hop: Record<string, string> = {}, by: Record<string, Info> = {}
      let cont: Record<string, string> = {}
      for (let round = 0; round < 8; round++) {
        const j = await api(host, { ...base, ...cont }, 7000)
        ;[...(j?.query?.normalized || []), ...(j?.query?.redirects || [])].forEach((x: any) => { hop[x.from] = x.to })
        ;(j?.query?.pages || []).forEach((p: any) => {
          if (p.missing) return
          const o = by[p.title] || (by[p.title] = { views: 0 })
          o.title = p.title
          if (p.pageimage && !/\.svg$/i.test(p.pageimage)) o.file = p.pageimage
          if (p.coordinates && p.coordinates[0]) { o.lat = p.coordinates[0].lat; o.lon = p.coordinates[0].lon }
          if (p.pageviews) o.views = Math.max(o.views, Object.values(p.pageviews).reduce((a: number, b: any) => a + (+b || 0), 0) as number)
        })
        if (!j?.continue) break
        cont = Object.fromEntries(Object.entries(j.continue).map(([k, v]) => [k, String(v)]))
      }
      // an article found by name alone must be about a place right there: "Rotunda" or "Bank of America" would lend a building the fame of something else
      const same = (s: Sight, o: Info) => !!s.wp || (o.lat != null && (s.lat == null || s.lon == null || km([s.lat, s.lon], [o.lat, o.lon!]) <= 2.5))
      part.forEach((s, k) => { let t = titles[k]; t = hop[t] || t; t = hop[t] || t; if (by[t] && same(s, by[t])) out.set(s, by[t]) })
    } catch { CTX.partial = true }
  }
  return out
}
const CHAIN = /madame tussaud|hard rock|starbucks|ikea|legoland|sea life|ripley|wax museum|musée de cire|\bpass\b|combopass|evjf|tourist (office|information)|office de tourisme|guided tours?|visites? guidées?|hop.on|bus tour/i
const DULL = /\b(cinema|cinéma|university|université|universidad|college|school|école|hospital|hôpital|ministry|ministère|stadium|stade|headquarters|siège|embassy|ambassade|office|bureau)\b/i
const thumbOk = (f: string | null) => !!f && !/\.(svg|pdf|tif|tiff|ogg|webm)$/i.test(f)
function rank(all: Sight[], info: Map<Sight, Info>): Sight[] {
  const sc = (s: Sight) => { const v = s.kind === "see" ? info.get(s)?.views || 0 : 0; return Math.log10(v + 10) * 2 - (s.km == null ? 3 : s.km * .16) + (s.file ? .3 : 0) + (s.d.length > 60 ? .2 : 0) - (s.kind === "do" ? 1.5 : 0) - (DULL.test(s.n) ? 2.5 : 0) }
  const sorted = [...all].sort((a, b) => sc(b) - sc(a)), out: Sight[] = [], first: Record<string, number> = {}
  const titles = new Set<string>()
  for (const s of sorted) {
    const w = s.n.toLowerCase().split(/[\s'’-]+/).find((x) => x.length > 3) || ""
    if ((first[w] || 0) >= 2) continue
    const tt = info.get(s)?.title; if (tt) { if (titles.has(tt)) continue; titles.add(tt) }
    first[w] = (first[w] || 0) + 1; out.push(s); if (out.length >= 10) break
  }
  return out
}

// ---------- places to eat ----------
// LayGo is for people travelling on a budget: mostly cheap and mid-range places, and only a few expensive ones for those who ask
export function pickEats(all: any[]): Eat[] {
  // a little further out when there is not much in the very centre
  const far = all.filter((s) => s.kind === "eat" && s.km != null && s.km <= 5).length < 14 ? 10 : 5
  const ok = all.filter((s) => s.kind === "eat" && s.lat != null && s.km != null && s.km <= far && !CHAIN.test(s.n) && !/mcdonald|burger king|\bkfc\b|subway|pizza hut|domino|starbucks/i.test(s.n))
  const sc = (s: any) => s.km - (s.d.length > 60 ? .6 : 0) - (s.file ? .8 : 0) - (s.p ? .3 : 0)
  const take = (f: (s: any) => boolean, n: number) => ok.filter(f).sort((a, b) => sc(a) - sc(b)).slice(0, n)
  return [...take((s) => s.l === 1, 12), ...take((s) => s.l === 2 || s.l == null, 12), ...take((s) => s.l === 3, 5)]
    .map((s) => ({ n: s.n, d: cut(s.d, 200), lat: s.lat, lon: s.lon, km: s.km, l: s.l, p: s.p || undefined, h: s.h || undefined, u: s.u || undefined, a: s.a || undefined, file: thumbOk(s.file) ? s.file : null, img: thumbOk(s.file) ? thumb(s.file) : null }))
}

// ---------- main ----------
// cities whose guide is split in a way the district reader can't follow: the central districts, by name (English Wikivoyage)
export const MORE: Record<string, string[]> = {
  FRA: ["Frankfurt/Altstadt", "Frankfurt/Innenstadt", "Frankfurt/Süd", "Frankfurt/West"], ORD: ["Chicago/Loop", "Chicago/Near North", "Chicago/Near South", "Chicago/Near West Side"],
  JFK: ["Manhattan/Theater District", "Manhattan/Midtown East", "Manhattan/Chelsea", "Manhattan/Greenwich Village", "Manhattan/Chinatown", "Manhattan/Financial District", "Manhattan/Central Park"],
  DEL: ["Delhi/Central", "New Delhi/Central", "New Delhi/North", "Delhi/Old Delhi"], GRU: ["São Paulo/Downtown", "São Paulo/West Side", "São Paulo/South Central"], BOG: ["Bogotá/La Candelaria", "Bogotá/Santa Fé-Los Mártires", "Bogotá/Parque 93"],
  DPS: ["Denpasar", "Kuta", "Seminyak", "Sanur", "Canggu", "Jimbaran"], MRU: ["Port Louis", "Mahebourg"], RUN: ["Saint-Denis (Réunion)"],
  JNB: ["Johannesburg/Inner City", "Johannesburg/Sandton"], PVG: ["Shanghai/Huangpu", "Shanghai/Jing'an", "Shanghai/French Concession", "Shanghai/Old City"], MIA: ["Miami/Downtown", "Miami/Little Havana", "Miami/Midtown", "Miami Beach/South Beach"],
}
async function build(hub: any, lang: string, wantLang: string): Promise<Guide | null> {
  const host = `${lang}.wikivoyage.org`
  const cityName = lang === "fr" ? hub.city : hub.cityEN
  const title = TITLE[lang][cityName] || TITLE[lang][hub.cityEN] || cityName
  let country = ""; try { country = new Intl.DisplayNames([lang], { type: "region" }).of(hub.cc) || "" } catch { }
  const got0 = await pages(host, country && country !== title ? [title, country] : [title])
  const main = got0.find((p) => p.title.toLowerCase() === title.toLowerCase()) || got0.find((p) => p.title !== country) || got0[0]
  const ctry = got0.find((p) => p !== main && p.title.toLowerCase() === country.toLowerCase())
  if (!main || !main.text || /^#(redirect|redirection)/i.test(main.text)) return null
  const centre: [number, number] = CEN_[hub.cityEN] || [hub.lat, hub.lon]
  let all = listings(main.text)
  const geo = () => all.filter((s) => s.lat != null && s.kind === "see").length
  const fed = () => all.filter((s) => s.lat != null && s.kind === "eat").length
  if (geo() < 40 || fed() < 24) {
    const ds = [...new Set([...((lang === "en" && MORE[hub.c]) || []), ...districtTitles(main.text, main.title)])]
    if (ds.length) {
      try {
        const got = await pages(host, ds.slice(0, 10))
        for (const p of got) all = all.concat(listings(p.text))
      } catch { CTX.partial = true }
    }
  }
  const seen = new Set<string>()
  all = all.filter((s) => { const k = s.n.toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true })
  for (const s of all) if (s.lat != null && s.lon != null) s.km = Math.round(km(centre, [s.lat, s.lon]) * 10) / 10
  const links = all.filter((s: any) => s.link).slice(0, 30)
  const byKm = (a: Sight, b: Sight) => (a.km ?? 99) - (b.km ?? 99)
  const eats = pickEats(all as any[])
  const pool = all.filter((s: any) => !s.link && s.kind !== "eat" && (s.km == null || s.km <= 12) && !CHAIN.test(s.n))
  const rich = pool.filter((s) => s.file || s.wp).sort(byKm).slice(0, 110), plain = pool.filter((s) => !s.file && !s.wp).sort(byKm).slice(0, 40)
  const cand = rich.concat(plain, links)
  const info = await wikiInfo(cand, lang)
  for (const s of cand) { const f = info.get(s); if (s.lat == null && f && f.lat != null) { s.lat = f.lat; s.lon = f.lon!; s.km = Math.round(km(centre, [f.lat, f.lon!]) * 10) / 10 } }
  const near = rank(cand.filter((s: any) => !s.link || (info.get(s) && s.km != null && s.km <= 12)), info)
  // short intro from Wikipedia for sights that have no text of their own
  const bare = near.filter((s) => !s.d && info.get(s)?.title)
  if (bare.length) {
    try {
      const host = lang === "fr" ? "fr.wikipedia.org" : "en.wikipedia.org"
      const j = await api(host, { action: "query", prop: "extracts", exintro: "1", explaintext: "1", exsentences: "2", exlimit: "20", titles: bare.map((s) => info.get(s)!.title!).join("|") }, 6000)
      const ex: Record<string, string> = {}; (j?.query?.pages || []).forEach((p: any) => { if (p.extract) ex[p.title] = p.extract })
      for (const s of bare) { const e = ex[info.get(s)!.title!]; if (e) s.d = cut(e.replace(/\s*\([^)]*\)/g, "").replace(/\s+/g, " ").trim(), 230) }
    } catch { CTX.partial = true }
  }
  for (const s of near as any[]) { delete s.link; s.v = info.get(s)?.views || 0 }
  for (const s of near) { if (!thumbOk(s.file)) s.file = info.get(s)?.file || null; if (!thumbOk(s.file)) s.file = null }
  for (const s of near) s.img = s.file ? thumb(s.file) : null
  const tips = tipsOf(main.text, hub.c)
  if (ctry) { const t2 = tipsOf(ctry.text, hub.c); for (const k of ["money", "net"]) if (!tips[k] && t2[k]) tips[k] = t2[k] }
  if (DEBUG) (globalThis as any).__dbg = { n: all.length, cand: cand.map((s) => [s.n, s.km, info.get(s)?.views || 0]), districts: districtTitles(main.text, main.title), country, ctry: !!ctry }
  return { hub: hub.c, city: wantLang === "fr" ? hub.city : hub.cityEN, lang: wantLang, textLang: lang, tipsLang: lang, src: { title: main.title, url: `https://${host}/wiki/${encodeURIComponent(main.title.replace(/ /g, "_"))}` }, sights: near, eats, tips, at: Date.now() }
}

const MEM = new Map<string, Guide>()
let DEBUG = false
export const setDebug = (v: boolean) => { DEBUG = v }
export async function guideFor(code: string, lang: string, fresh = false): Promise<Guide | null> {
  const hub = (DATA as any[]).find((a) => a.c === code); if (!hub) return null
  const key = code + "|" + lang
  const hit = MEM.get(key); if (!fresh && hit && Date.now() - hit.at < 864e5) return hit
  let g: Guide | null = null, failed = 0
  CTX.partial = false
  if (lang === "fr") { try { g = await build(hub, "fr", "fr") } catch { g = null; failed++ } }
  if (!g || g.sights.length < 6) {
    let e: Guide | null = null
    try { e = await build(hub, "en", lang) } catch { e = null; failed++ }
    if (e && (!g || e.sights.length > g.sights.length)) {
      // keep French practical tips if we had them
      if (g && lang === "fr" && Object.keys(g.tips).length >= 2) { e.tips = g.tips; e.tipsLang = "fr" }
      g = e
    }
  }
  if (!g && failed) throw new Error("upstream")
  if (g && failed) CTX.partial = true
  if (g && !CTX.partial) MEM.set(key, g)
  return g
}
