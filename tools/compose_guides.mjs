// Joins the raw city guides (tools/build_guides.ts) with the texts and price estimates written by Claude, and writes public/guides/<hub>.<lang>.json.
// Run: node tools/compose_guides.mjs <raw folder> <texts folder>
import fs from 'node:fs'
const [raw, txt] = process.argv.slice(2), out = 'public/guides', J = f => { try { return JSON.parse(fs.readFileSync(f, 'utf8')) } catch { return null } }, wait = ms => new Promise(f => setTimeout(f, ms))
const UA = 'LayGo/1.0 (https://laygo-app.netlify.app; student project)', PF = txt + '/_pics.json', PICS = J(PF) || {}
fs.mkdirSync(out, { recursive: true })
const hubs = fs.readdirSync(raw).filter(f => f.endsWith('.en.json')).map(f => f.slice(0, 3)), T = {}, N = 7
for (const h of hubs) { const s = J(`${txt}/${h}.s.json`), g = J(`${raw}/${h}.en.json`), n = Math.ceil((g.eats || []).length / N), P = Array.from({ length: n }, (_, i) => J(`${txt}/${h}.${i}.json`)); if (s && P.every(Boolean)) T[h] = { s, eats: P.flatMap((p, i) => (p.eats || []).map(e => ({ ...e, i: i * N + e.i }))) } }
// articles about a whole cuisine often show a painting, a map or a raw ingredient: use a typical dish instead
const ALT = { 'Thai cuisine': 'Green curry', Veganism: 'Vegetarian cuisine', Vegan: 'Vegetarian cuisine', 'Ottoman cuisine': 'Dolma', 'Mediterranean cuisine': 'Hummus', 'Fine dining': 'Tasting menu', Bistro: 'Steak frites', 'Chinese cuisine': 'Dim sum', 'Cantonese cuisine': 'Char siu', 'British cuisine': 'Sunday roast', 'Icelandic cuisine': 'Skyr', 'Dutch cuisine': 'Stamppot', 'Japanese cuisine': 'Tempura', 'Grilled fish': 'Fish as food', Bacalhau: 'Bacalhau à Brás', Dosa: 'Masala dosa', Pide: 'Lahmacun', 'Lamb and mutton': 'Roast lamb', Noodle: 'Lo mein', Pastry: 'Croissant', 'Danish pastry': 'Croissant', Schweinsbraten: 'Sunday roast', Pinsa: 'Pizza', 'Fusion cuisine': 'Tasting menu', 'New Nordic Cuisine': 'Smørrebrød', 'Hot chocolate': 'Chocolate cake', Barbecue: 'Spare ribs', 'Fast food': 'Hamburger', 'Street food': 'Taco', Brunch: 'Full breakfast', 'American-style breakfast': 'Full breakfast', 'Latvian cuisine': 'Cold borscht', 'Norwegian cuisine': 'Fårikål', Mandu: 'Mandu (food)', 'Grilled sardines': 'Sardines as food', Petiscos: 'Tapas', Haring: 'Soused herring', 'Herring sandwich': 'Soused herring', 'Macanese cuisine': 'Minchee', Fika: 'Cinnamon roll', Escargot: 'Snails as food', 'Beef brisket noodles': 'Beef noodle soup', 'Pork noodle': 'Beef noodle soup', 'Thai Chinese cuisine': 'Pad thai', 'Asian cuisine': 'Fried rice', 'Asian fusion cuisine': 'Fried rice', 'Moroccan cuisine': 'Tajine', 'Egyptian cuisine': 'Koshary', 'Lebanese cuisine': 'Hummus', 'Mexican cuisine': 'Taco', 'Italian cuisine': 'Pasta', 'Korean cuisine': 'Bibimbap', 'Indonesian cuisine': 'Nasi goreng', 'Malaysian cuisine': 'Nasi lemak', 'American cuisine': 'Hamburger', 'Ethiopian cuisine': 'Wat (food)', 'Peruvian cuisine': 'Ceviche', 'Brazilian cuisine': 'Feijoada', 'Colombian cuisine': 'Bandeja paisa', 'Uzbek cuisine': 'Pilaf', 'Georgian cuisine': 'Khachapuri', 'Grilled fish': 'Fish and chips', 'Grilled sardines': 'Espeto', 'Sardines as food': 'Espeto', Escargot: 'Coq au vin', 'Goat cheese salad': 'Salad', Pyzy: 'Pierogi', 'Cordon bleu': 'Cordon bleu (dish)', Toast: 'Sandwich', Tenderloin: 'Steak', Parrilla: 'Asado', 'Rib eye steak': 'Steak', 'Volaille demi-deuil': 'Coq au vin', 'Plat du jour': 'Coq au vin', Panini: 'Panini (sandwich)', Aperitivo: 'Antipasto', 'Galette (Brittany)': 'Crêpe', 'Galette (Breton)': 'Crêpe', 'Night markets in Taiwan': 'Beef noodle soup', 'Canadian cuisine': 'Poutine', 'Auvergne (region)': 'Aligot', 'Salmon soup': 'Lohikeitto', 'Roman Jewish cuisine': 'Carciofi alla giudia', 'Mozambican cuisine': 'Piri piri', 'Dak-kalguksu': 'Kal-guksu', 'Kjötsúpa': 'Lamb soup', Plokkfiskur: 'Fish stew', 'Viking cuisine': 'Smoked salmon', 'Pastel de Chaves': 'Empanada', 'BeaverTails (pastry)': 'Doughnut' }
const wOf = e => ALT[e.w] && PICS[ALT[e.w]] !== null ? ALT[e.w] : e.w
// one photo per dish, from its Wikipedia article
const need = [...new Set(Object.values(T).flatMap(t => t.eats.map(wOf)).filter(Boolean))].filter(w => !(w in PICS))
for (let i = 0; i < need.length; i += 45) {
  const b = need.slice(i, i + 45), q = new URLSearchParams({ action: 'query', prop: 'pageimages', piprop: 'name', pilimit: '50', redirects: '1', titles: b.join('|'), format: 'json', formatversion: '2' })
  const j = await (await fetch('https://en.wikipedia.org/w/api.php?' + q, { headers: { 'User-Agent': UA } })).json(), hop = {}, im = {}
  ;[...(j.query?.normalized || []), ...(j.query?.redirects || [])].forEach(n => { hop[n.from] = n.to }); (j.query?.pages || []).forEach(p => { if (p.pageimage && /\.(jpe?g|png|webp)$/i.test(p.pageimage) && !/flag|map|logo|coat/i.test(p.pageimage)) im[p.title] = p.pageimage })
  b.forEach(w => { let x = hop[w] || w; x = hop[x] || x; PICS[w] = im[x] || null }); await wait(500)
}
fs.writeFileSync(PF, JSON.stringify(PICS))
// pictures that show something else than the dish, the restaurant or the sight (an animal, a logo, a painting), checked by eye: another photo, or null for none
const FIX = J('tools/picture_fixes.json') || {}, pic = w => { const f = PICS[w] && PICS[w].replace(/ /g, '_'); return f in FIX ? FIX[f] : f }
const thumb = f => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(f.replace(/ /g, '_'))}?width=480`
// the same list for photos of places
const ph = u => { if (!u) return undefined; const f = decodeURIComponent(u.split('FilePath/').pop().split('?')[0]).replace(/ /g, '_'); return f in FIX ? (FIX[f] ? thumb(FIX[f]) : undefined) : u }
// photos for sights that Wikivoyage lists without one, by guide and name, checked by eye
const SEE = J('tools/sight_photos.json') || {}
const BAD = /temporarily closed|permanently closed|currently closed|closed (permanently|temporarily|down|until|for (renovation|repair|now|work))|(now|is|has) closed\b|no longer (open|exists)|out of business|actuellement ferm|ferm(é|ée) (pour|temporair|définitiv|jusqu)|n[’']existe plus/i
const r1 = x => Math.max(0, Math.round(+x || 0)); let n = 0, few = [], nopic = 0, tot = 0
for (const h of Object.keys(T)) {
  const en = J(`${raw}/${h}.en.json`), fr = J(`${raw}/${h}.fr.json`), { s, eats } = T[h]
  const E = eats.map(e => ({ ...e, x: en.eats[e.i] })).filter(e => e.x && e.t !== 'no' && Array.isArray(e.e) && !BAD.test([e.x.h, e.x.d, e.x.fr, e.fr, e.en].join(' ')))
  for (const l of ['en', 'fr']) {
    const base = l === 'en' ? en : fr && fr.textLang === 'fr' ? fr : { ...en, lang: 'fr', sights: en.sights.map((q, i) => s.sights && s.sights[i] && s.sights[i].n ? { ...q, n: s.sights[i].n, d: s.sights[i].d || q.d, ...(s.sights[i].n !== q.n ? { o: q.n } : {}) } : q) }
    const list = E.map(e => { const a = [r1(e.e[0]), Math.max(r1(e.e[0]), r1(e.e[1]))], m = (a[0] + a[1]) / 2, im = ph(e.x.img), f = !im && pic(wOf(e)); return { n: e.x.n, d: (l === 'fr' ? e.fr : e.en) || '', lat: +e.x.lat.toFixed(5), lon: +e.x.lon.toFixed(5), km: e.x.km, l: m <= 15 ? 1 : m <= 35 ? 2 : 3, e: a, t: e.t, dish: (l === 'fr' ? e.df : e.de) || undefined, img: im, dimg: f ? thumb(f) : undefined, h: e.x.h || undefined, u: e.x.u || undefined, a: e.x.a || undefined } }).sort((a, b) => a.l - b.l || a.km - b.km)
    const tips = (s.tips && s.tips[l]) || {}
    fs.writeFileSync(`${out}/${h}.${l}.json`, JSON.stringify({ ...base, sights: base.sights.map(q => { const f = (SEE[`${h}.${l}`] || {})[q.n]; return f || q.img ? { ...q, img: f ? thumb(f) : ph(q.img) || null } : q }), lang: l, textLang: l, tipsLang: l, tips, eats: list, at: undefined }))
    if (l === 'fr') { n++; tot += list.length; nopic += list.filter(x => !x.img && !x.dimg).length; if (list.filter(x => x.t === 'meal').length < 8) few.push(h + ':' + list.filter(x => x.t === 'meal').length) }
  }
}
console.log(n, 'cities written of', hubs.length, '| places', tot, '| without picture', nopic, '| few places:', few.join(' '))
// The food is then made local first with: python3 tools/food/apply.py
