// Builds the city guides once, on a computer, into public/guides/<hub>.<lang>.json, so visitors get them at once and Wikimedia is asked only here.
// Run: npx esbuild tools/build_guides.ts --bundle --platform=node --format=esm --outfile=/tmp/bg.mjs && node /tmp/bg.mjs [out folder] [hubs…]
import DATA from "../src/data.json"
import { guideFor, CTX, MORE, pages, listings, districtTitles, pickEats, type Guide, type Eat } from "../netlify/lib/guide.ts"
import CEN from "../src/centres.json"
import fs from "node:fs"
const out = process.argv[2] || "public/guides", only = process.argv.slice(3), wait = (ms: number) => new Promise((f) => setTimeout(f, ms))
const UA = "LayGo/1.0 (https://laygo-app.netlify.app; student project)"
const nrm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()
fs.mkdirSync(out, { recursive: true })
const cache: Record<string, string | null> = {}
// a real photo of the place on Wikimedia Commons, only when the file name carries the full name of the restaurant
async function photo(e: Eat, city: string) {
  const n = nrm(e.n); if (n.length < 6 || /^(cafe|restaurant|bar|bistro|market|marche|the \w+)$/.test(n)) return null
  const k = n + "|" + city; if (k in cache) return cache[k]
  try {
    const q = new URLSearchParams({ action: "query", list: "search", srnamespace: "6", srlimit: "8", srsearch: `"${e.n}" ${city}`, format: "json", formatversion: "2", maxlag: "5" })
    const r = await fetch("https://commons.wikimedia.org/w/api.php?" + q, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) })
    if (r.status === 429) { await wait(20000); return null }
    const j: any = await r.json(), f = (j?.query?.search || []).map((x: any) => x.title.replace(/^File:/, "")).find((t: string) => /\.(jpe?g|png|webp)$/i.test(t) && (" " + nrm(t) + " ").includes(" " + n + " ") && !/logo|menu|map|plan|sign\b/i.test(t))
    return cache[k] = f || null
  } catch { return null } finally { await wait(350) }
}
// older guides give an address but no coordinates: ask OpenStreetMap, one request a second
async function located(a: any, have: Eat[]): Promise<Eat[]> {
  const host = "en.wikivoyage.org", main = (await pages(host, [a.cityEN]))[0]; if (!main) return []
  const ds = [...new Set([...(MORE[a.c] || []), ...districtTitles(main.text, main.title)])].slice(0, 8), all = [main, ...(ds.length ? await pages(host, ds) : [])].flatMap((p) => listings(p.text)) as any[]
  const todo = all.filter((s) => s.kind === "eat" && s.lat == null && s.d && !have.some((e) => nrm(e.n) === nrm(s.n))).slice(0, 24), c = (CEN as any)[a.cityEN] || [a.lat, a.lon], got: any[] = []
  for (const s of todo) {
    await wait(1100)
    try {
      const q = new URLSearchParams({ q: `${s.n}, ${a.cityEN}`, format: "json", limit: "1", viewbox: `${c[1] - .12},${c[0] + .1},${c[1] + .12},${c[0] - .1}`, bounded: "1" })
      let j: any = await (await fetch("https://nominatim.openstreetmap.org/search?" + q, { headers: { "User-Agent": UA } })).json()
      const street = (s.a || "").replace(/\(.*?\)|,.*$/g, "").trim()
      if (!j.length && /\d/.test(street)) { await wait(1100); q.set("q", `${street}, ${a.cityEN}`); j = await (await fetch("https://nominatim.openstreetmap.org/search?" + q, { headers: { "User-Agent": UA } })).json() }
      if (j.length) { const lat = +j[0].lat, lon = +j[0].lon; got.push({ ...s, lat, lon, km: Math.round(Math.hypot((lat - c[0]) * 111, (lon - c[1]) * 111 * Math.cos(c[0] * Math.PI / 180)) * 10) / 10 }) }
    } catch { }
  }
  return pickEats(got)
}
const thumb = (f: string) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f.replace(/ /g, "_"))}?width=480`
const dist = (a: Eat, b: Eat) => Math.hypot((a.lat - b.lat) * 111, (a.lon - b.lon) * 111 * Math.cos(a.lat * Math.PI / 180))
for (const a of DATA as any[]) {
  if (only.length && !only.includes(a.c)) continue
  if (!only.length && fs.existsSync(`${out}/${a.c}.fr.json`) && fs.existsSync(`${out}/${a.c}.en.json`)) continue
  const g: Record<string, Guide | null> = {}
  for (const l of ["en", "fr"]) for (let k = 0; k < 3; k++) {
    try { g[l] = await guideFor(a.c, l, true); if (!CTX.partial) break } catch (e: any) { g[l] = null; console.log("  retry", a.c, l, e?.message) }
    await wait(8000 * (k + 1))
  }
  if (!g.en || !g.fr) { console.log("MISSING", a.c, !!g.en, !!g.fr); if (!g.en) continue }
  // the same restaurants in both languages: the English guide is richer, the French text is kept where it exists
  const E = (g.en!.eats || []).slice(), F = g.fr && g.fr.textLang === "fr" ? g.fr.eats || [] : []
  const add: (Eat & { lg?: string })[] = []
  for (const f of F) { const m = E.find((e) => nrm(e.n) === nrm(f.n) || (dist(e, f) < .06 && (nrm(e.n).includes(nrm(f.n)) || nrm(f.n).includes(nrm(e.n))))); if (m) { (m as any).fr = f.d; if (!m.l) m.l = f.l } else add.push({ ...f, lg: "fr" }) }
  const all = [...E.map((e) => ({ ...e, lg: "en" })), ...(E.length < 16 ? add : add.slice(0, 4))]
  if (all.length < 16) all.push(...(await located(a, all)).slice(0, 20).map((e) => ({ ...e, lg: "en" })))
  for (const e of all) if (!e.img) { const f = await photo(e, a.cityEN); if (f) { e.file = f; e.img = thumb(f) } }
  for (const l of ["en", "fr"]) if (g[l]) fs.writeFileSync(`${out}/${a.c}.${l}.json`, JSON.stringify({ ...g[l], eats: all }))
  console.log(a.c, a.cityEN, "| sights", g.en!.sights.length, g.fr?.sights.length, "fr text:", g.fr?.textLang, g.fr?.tipsLang, "| eats", all.length, "levels", [1, 2, 3, null].map((x) => all.filter((e) => e.l === x).length).join("/"), "photos", all.filter((e) => e.img).length)
  await wait(700)
}
console.log("done")
