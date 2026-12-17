// Checks the sights of every finished guide against Wikipedia and ranks them again:
// - an article only counts when it is about a place right there, so "Rotunda" no longer borrows the fame of every rotunda
// - famous places that only one of the two languages has are added to the other one
// Run: node tools/fix_sights.mjs [hubs…]   (writes public/guides, prints what changed)
import fs from 'node:fs'
const dir = 'public/guides', J = f => JSON.parse(fs.readFileSync(f, 'utf8')), wait = ms => new Promise(f => setTimeout(f, ms))
const CEN = J('src/centres.json'), DATA = J('src/data.json'), OVER = fs.existsSync('tools/sight_choices.json') ? J('tools/sight_choices.json') : {}
const only = process.argv.slice(2), hubs = [...new Set(fs.readdirSync(dir).map(f => f.slice(0, 3)))].filter(h => !only.length || only.includes(h))
const km = (a, b) => { const r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(x)) }
const nrm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
const thumb = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f.replace(/ /g, '_'))}?width=480`
const DULL = /\b(cinemas?|cinéma|universit\w+|college|school|école|hospital|hôpital|ministry|ministère|stadium|stade|headquarters|siège|embassy|ambassade|office|bureau|studios|stock exchange|bourse|bank|banque|airport|aéroport|company|mall|shopping)\b/i
const EVENT = /^(assassination|murder|battle|siege|death|list|assassinat|bataille|liste|mort|history|histoire) |grand prix|attack|attentat/i
// One request at a time, waiting whenever Wikipedia asks for it. Answers are kept, so a second run asks nothing again.
const CACHE = process.env.CACHE || '', KEPT = CACHE && fs.existsSync(CACHE) ? J(CACHE) : {}
let calls = 0, line = Promise.resolve()
const api = (lang, q) => line = line.catch(() => { }).then(async () => {
  for (let n = 0; n < 12; n++) {
    let pause = 5000
    try {
      calls++
      const r = await fetch(`https://${lang}.wikipedia.org/w/api.php?` + new URLSearchParams({ action: 'query', format: 'json', formatversion: '2', maxlag: '5', ...q }), { headers: { 'User-Agent': 'guide-checker/1.0' }, signal: AbortSignal.timeout(20000) })
      if (r.ok) { const j = await r.json(); if (!j.error) { await wait(1200); return j } }
      pause = Math.max(5, +r.headers.get('retry-after') || 5) * 1000 + 500
    } catch { }
    console.error('waiting', pause / 1000, 's, after', calls, 'requests'); await wait(pause)
  }
  throw new Error('Wikipedia did not answer')
})
const INFO = KEPT.info || {}, EX = KEPT.text || {}
const keep = () => { if (CACHE) fs.writeFileSync(CACHE, JSON.stringify({ info: INFO, text: EX })) }
/// title -> { title, views, lat, lon, file, other } for every title asked
async function info(lang, titles) {
  const other = lang === 'en' ? 'fr' : 'en', out = {}, todo = [...new Set(titles)].filter(t => t && !((lang + t) in INFO))
  for (let i = 0; i < todo.length; i += 45) {
    const part = todo.slice(i, i + 45), hop = {}, by = {}; let cont = {}
    for (let r = 0; r < 12; r++) {
      const j = await api(lang, { prop: 'pageimages|pageviews|coordinates|langlinks', piprop: 'name', pilimit: '50', pvipdays: '30', colimit: 'max', lllang: other, lllimit: 'max', redirects: '1', titles: part.join('|'), ...cont })
      ;[...(j.query?.normalized || []), ...(j.query?.redirects || [])].forEach(x => { hop[x.from] = x.to })
      ;(j.query?.pages || []).forEach(p => {
        if (p.missing) return
        const o = by[p.title] || (by[p.title] = { title: p.title, views: 0 })
        if (p.pageimage && /\.(jpe?g|png|webp)$/i.test(p.pageimage) && !/logo|map|flag|coat|blason|carte/i.test(p.pageimage)) o.file = p.pageimage
        if (p.coordinates?.[0]) { o.lat = p.coordinates[0].lat; o.lon = p.coordinates[0].lon }
        if (p.pageviews) o.views = Math.max(o.views, Object.values(p.pageviews).reduce((a, b) => a + (+b || 0), 0))
        if (p.langlinks?.[0]) o.other = p.langlinks[0].title
      })
      if (!j.continue) break; cont = j.continue
    }
    for (const t of part) { let x = hop[t] || t; x = hop[x] || x; x = hop[x] || x; INFO[lang + t] = by[x] || null }
    keep(); console.error(lang, i + part.length, 'of', todo.length)
  }
  for (const t of titles) if (t) out[t] = INFO[lang + t]
  return out
}
/// Titles nobody is sure about: one light question first, so only articles that exist cost a full one
async function exists(lang, titles) {
  const todo = [...new Set(titles)].filter(t => t && !((lang + t) in INFO))
  for (let i = 0; i < todo.length; i += 50) {
    const part = todo.slice(i, i + 50), j = await api(lang, { redirects: '1', titles: part.join('|') }), hop = {}, ok = new Set((j.query?.pages || []).filter(p => !p.missing && !p.invalid).map(p => p.title))
    ;[...(j.query?.normalized || []), ...(j.query?.redirects || [])].forEach(x => { hop[x.from] = x.to })
    for (const t of part) { let x = hop[t] || t; x = hop[x] || x; x = hop[x] || x; if (!ok.has(x)) INFO[lang + t] = null }
    keep(); console.error(lang, 'exists', i + part.length, 'of', todo.length)
  }
}
async function texts(lang, titles) {
  const todo = [...new Set(titles)].filter(t => !((lang + t) in EX))
  for (let i = 0; i < todo.length; i += 20) {
    const part = todo.slice(i, i + 20), j = await api(lang, { prop: 'extracts', exintro: '1', explaintext: '1', exsentences: '2', exlimit: '20', titles: part.join('|') })
    for (const t of part) EX[lang + t] = ''
    ;(j.query?.pages || []).forEach(p => { if (p.extract) EX[lang + p.title] = p.extract }); keep()
  }
}
const cut = (s, n) => { s = s.replace(/\s*\[[^\]]*\]/g, '').replace(/\s*\([^()]*(\([^()]*\)[^()]*)*\)/g, '').replace(/\s+/g, ' ').replace(/ ([,.])/g, '$1').trim(); if (s.length <= n) return s; const p = s.slice(0, n).lastIndexOf('. '); return p > 60 ? s.slice(0, p + 1) : s.slice(0, s.lastIndexOf(' ', n - 1)) + '…' }
const lead = s => (s.wp || s.o || s.n.split(/\s+(?:or|ou)\s+/)[0]).split('#')[0].slice(0, 120)

// other ways an article about this very place can be called
const ways = (s, A) => { const n = (s.o || s.n).split('#')[0], c = A.cityEN; return [`${n}, ${c}`, `${n} (${c})`, `${c} ${n}`] }
const far = (s, o) => o.lat != null && s.lat != null ? km([s.lat, s.lon], [o.lat, o.lon]) : null
const right = (s, o, named) => { if (!o) return false; const d = far(s, o); return d != null ? d <= (named ? 6 : 2.5) : named || (s.lat == null && o.lat != null) }

// 1. every sight and its article
const G = {}, AIR = {}, art = new Map()
for (const h of hubs) { G[h] = { en: J(`${dir}/${h}.en.json`), fr: J(`${dir}/${h}.fr.json`) }; AIR[h] = (DATA.airports || DATA).find(a => a.c === h) }
// the French guides that were translated from English still point to English articles
const src = (h, l) => G[h][l].textLang === 'fr' ? 'fr' : 'en'
const each = f => { for (const h of hubs) for (const l of ['en', 'fr']) for (const s of G[h][l].sights) f(h, l, s) }
const ask = async pick => { const T = { en: [], fr: [] }; each((h, l, s) => T[src(h, l)].push(...pick(h, l, s))); for (const l of ['en', 'fr']) await info(l, T[l]) }
await ask((h, l, s) => [lead(s)])
each((h, l, s) => { const o = INFO[src(h, l) + lead(s)]; if (right(s, o, !!s.wp)) art.set(s, { ...o, lang: src(h, l) }) })
const maybe = { en: [], fr: [] }
each((h, l, s) => { if (!art.has(s)) maybe[src(h, l)].push(...ways(s, AIR[h])) })
for (const l of ['en', 'fr']) await exists(l, maybe[l])
await ask((h, l, s) => art.has(s) ? [] : ways(s, AIR[h]))
each((h, l, s) => { if (art.has(s)) return; for (const w of ways(s, AIR[h])) { const o = INFO[src(h, l) + w]; if (right(s, o, false)) { art.set(s, { ...o, lang: src(h, l) }); return } } })
// a French sight can still point to the English article, or share its spot with a sight of the English guide (and the other way round)
each((h, l, s) => { if (art.get(s)?.lat != null) return; const o = INFO['en' + lead(s)]; if (o && s.wp && right(s, o, true)) art.set(s, { ...o, lang: 'en' }) })
const spot = []
each((h, l, s) => {
  if (art.has(s) || s.lat == null || s.kind !== 'see') return
  const near = G[h][l === 'en' ? 'fr' : 'en'].sights.filter(x => art.has(x) && x.lat != null && x.kind === 'see').map(x => ({ x, d: km([s.lat, s.lon], [x.lat, x.lon]) })).sort((a, b) => a.d - b.d)[0]
  const word = t => new Set(nrm(t).split(' ').filter(w => w.length > 3 && !/^(muse|place|plac|temple|palace|palais|parc|park|city|ville|hotel|hall|church|eglise|house|maison|tower|tour)/.test(w)).map(w => w.slice(0, 5)))
  if (near && (near.d < .025 || (near.d < .15 && [...word(s.n)].some(w => word(near.x.n).has(w))))) spot.push([s, art.get(near.x), h, near.x.n, near.d, l])
})
const taken = new Set(); each((h, l, s) => { const o = art.get(s); if (o) taken.add(h + l + o.lang + o.title) })
for (const [s, o, h, n, , l] of spot.sort((a, b) => a[4] - b[4])) { const k = h + l + o.lang + o.title; if (taken.has(k)) continue; taken.add(k); art.set(s, o); console.log('same spot', h, '|', s.n, '=', n) }
// 2. the same article in the other language. English articles are read by far more people, so their count decides; French ones only lend their title
await info('en', [...[...art.values()].filter(o => o.lang === 'fr' && o.other).map(o => o.other), ...hubs.flatMap(h => (OVER[h]?.add || []).map(x => x.t || x))])
const twin = o => o.lang === 'fr' ? INFO['en' + o.other] || null : { ...o, title: o.other, views: 0 }
const pair = (s, o = art.get(s)) => { if (!o) return null; const b = (o.other && twin(o)) || null; return { en: o.lang === 'en' ? o : b, fr: o.lang === 'fr' ? o : b, v: Math.max(o.views, b?.views || 0) } }

// 3. rank again
const log = [], fresh = { en: [], fr: [] }
for (const h of hubs) {
  const A = AIR[h], c = CEN[A.cityEN] || [A.lat, A.lon], P = { en: new Map(), fr: new Map() }, orig = { en: G[h].en.sights, fr: G[h].fr.sights }
  for (const l of ['en', 'fr']) for (const s of orig[l]) { const p = pair(s); if (p) P[l].set(s, p) }
  for (const l of ['en', 'fr']) {
    const m = l === 'en' ? 'fr' : 'en', mine = orig[l], first = a => a.slice().sort((x, y) => (y.v || 0) - (x.v || 0)).slice(0, 3).map(s => s.n), was = first(mine)
    const have = new Set([...P[l].values()].flatMap(p => [p.en && 'en' + p.en.title, p.fr && 'fr' + p.fr.title]).filter(Boolean)), extra = []
    for (const [s, p] of P[m]) {
      const t = p[l]; if (!t || have.has(l + t.title) || (t.lat == null && s.lat == null) || EVENT.test(t.title) || s.kind !== 'see') continue
      have.add(l + t.title)
      const lat = t.lat ?? s.lat, lon = t.lon ?? s.lon
      if (mine.some(x => x.lat != null && km([x.lat, x.lon], [lat, lon]) < .06)) continue
      extra.push({ n: t.title.replace(/\s*\([^)]*\)$/, '').replace(new RegExp(`,[^,]*(${A.cityEN}|New South Wales|Kenya).*$`), '').replace(/^./, x => x.toUpperCase()), d: '', lat, lon, km: Math.round(km(c, [lat, lon]) * 10) / 10, img: s.img || (t.file ? thumb(t.file) : null), file: s.file || t.file || null, wp: t.title, kind: 'see', _p: p })
    }
    for (const w of OVER[h]?.add || []) {
      const name = w.t || w, o = INFO['en' + name] && { ...INFO['en' + name], ...(w.t ? { lat: w.at[0], lon: w.at[1] } : {}) }, p = o && pair(null, { ...o, lang: 'en' }), t = p?.[l] || (p && { ...p.en, title: null })
      if (!o || o.lat == null) { console.log(h, 'not found on the map:', name); continue }
      if (have.has('en' + o.title) || (t.title && have.has(l + t.title))) continue
      have.add('en' + o.title)
      extra.push({ n: (t.title || o.title).replace(/\s*\([^)]*\)$/, '').replace(new RegExp(`,[^,]*(${A.cityEN}|New South Wales|Kenya).*$`), '').replace(/^./, x => x.toUpperCase()), d: '', lat: o.lat, lon: o.lon, km: Math.round(km(c, [o.lat, o.lon]) * 10) / 10, img: o.file ? thumb(o.file) : null, file: o.file || null, wp: t.title, kind: 'see', _p: p })
    }
    const all = [...mine, ...extra].filter(s => !(OVER[h]?.drop || []).includes(s.n))
    for (const s of all) {
      const p = s._p || P[l].get(s), name = p ? (p.en || p.fr).title : ''
      s.v = p && !EVENT.test(name) && !EVENT.test(s.wp || '') ? p.v : 0
      if (DULL.test(s.n) || DULL.test(name)) s.v = Math.round(s.v / 20)
      if ((OVER[h]?.low || []).includes(s.n)) s.v = 0
    }
    const sc = s => Math.log10((s.kind === 'see' ? s.v : 0) + 10) * 2 - (s.km == null ? 3 : s.km * .16) + (s.img ? .3 : 0) + ((s.d || '').length > 60 || s._p ? .2 : 0) - (s.kind === 'do' ? 1.5 : 0)
    const seen = new Set(), one = s => { const p = s._p || P[l].get(s), k = [nrm(s.n), p && 'a' + (p.en || p.fr).title].filter(Boolean); if (k.some(x => seen.has(x))) return false; k.forEach(x => seen.add(x)); return true }
    const top = all.sort((a, b) => sc(b) - sc(a)).filter(one).slice(0, 10)
    for (const s of top) s.n = s.n.replace(/^\p{Ll}/u, x => x.toUpperCase())
    G[h][l].sights = top; fresh[l].push(...top.filter(s => s._p))
    log.push(`${h} ${l} | was ${was.join(', ')} | now ${first(top).join(', ')} | new ${top.filter(s => s._p).map(s => s.n).join(', ') || '-'} | gone ${mine.filter(s => !top.includes(s)).map(s => s.n).join(', ') || '-'}`)
  }
}
for (const l of ['en', 'fr']) { await texts(l, fresh[l].map(s => s.wp)); for (const s of fresh[l]) { s.d = cut(EX[l + s.wp] || '', 230); delete s._p } }
// photos that left Wikimedia Commons, and a few names, texts and photos chosen by hand (keys: old file name, or the sight's name)
each((h, l, s) => {
  const swap = OVER.photos || {}, k = [s.file, s.file?.replace(/_/g, ' '), s.n].find(x => x && x in swap)
  if (k) { s.file = swap[k] || null; s.img = swap[k] ? thumb(swap[k]) : null }
  if (l === 'fr' && !s.d) s.d = OVER.fr?.[s.n] || ''
  const more = OVER.more?.[s.n]; if (more && !(s.d || '').includes(more)) s.d = `${(s.d || '').replace(/\s*…$/, '.')} ${more}`.trim()
  s.n = OVER.names?.[s.n] || s.n
})
for (const h of hubs) for (const l of ['en', 'fr']) fs.writeFileSync(`${dir}/${h}.${l}.json`, JSON.stringify(G[h][l]))
console.log(log.join('\n')); console.log('done', hubs.length, 'cities,', calls, 'requests')
