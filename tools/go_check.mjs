// Checks the Kiwi.com booking links: the /api/go function, and the link helpers of the page. Run: node tools/go_check.mjs
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import go from '../netlify/functions/go.mts'

const CLICK = 'https://c111.travelpayouts.com/click'
const call = q => go(new Request('https://laygo.fr/api/go' + q), {})
async function to(q) {
  const r = await call(q); assert.equal(r.status, 302, q)
  assert.equal(r.headers.get('cache-control'), 'no-store'); assert.equal(r.headers.get('x-robots-tag'), 'noindex')
  const u = new URL(r.headers.get('location')), p = u.searchParams
  assert.equal(u.origin + u.pathname, CLICK); assert.equal(p.get('shmarker'), '824538.web'); assert.equal(p.get('promo_id'), '3791')
  assert.equal(p.get('source_type'), 'customlink'); assert.equal(p.get('type'), 'click')
  assert.deepEqual([...p.keys()], ['shmarker', 'promo_id', 'source_type', 'type', 'custom_url'])
  return p.get('custom_url')
}
const DEEP = 'https://www.kiwi.com/deep?from=CDG&to=LIS&departure=2027-01-20'
const ok = n => console.log('ok  ' + n)

assert.equal(await to('?k=xtck2vz7p6&f=CDG&t=LIS&d=2027-01-20'), DEEP); assert.equal(await to('?f=CDG&t=LIS&d=2027-01-20&a=1'), DEEP); ok('one way, with and without a short code')
assert.equal(await to('?f=CDG&t=LIS&d=2027-01-20&r=2027-01-27&a=2'), DEEP + '&return=2027-01-27&adults=2'); ok('return and adults')
assert.equal(await to('?k=7wtyvy9ju7'), 'https://www.kiwi.com/u/7wtyvy9ju7/'); assert.equal(await to('?k=7wtyvy9ju7&f=cdg&t=LIS&d=2027-01-20'), 'https://www.kiwi.com/u/7wtyvy9ju7/'); ok('only a short code: wrapped')
for (const q of ['', '?k=a/../b', '?k=abc', '?f=CDG&t=LIS', '?f=CDG&t=CDG&d=2027-01-20', '?f=CDGX&t=LIS&d=2027-01-20', '?f=CDG&t=LIS&d=2027-02-30', '?f=CDG&t=LIS&d=2027-13-01', '?f=CDG&t=LIS&d=20-01-2027', '?f=CDG&t=LIS&d=2027-01-20&r=x', '?f=CDG&t=LIS&d=2027-01-20&r=2027-01-19', '?f=CDG&t=LIS&d=2027-01-20&a=0', '?f=CDG&t=LIS&d=2027-01-20&a=10', '?f=CDG&t=LIS%26x=1&d=2027-01-20'])
  assert.equal((await call(q)).status, 400, q)
ok('junk gets 400')

// the page's own helpers, taken from src/app.js
const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8'), cut = src.slice(src.indexOf('const tagBook ='), src.indexOf('const bookRel ='))
const day = (tz, ms) => new Intl.DateTimeFormat('en-CA', { timeZone: tz }).format(ms), TZ = { CDG: 'Europe/Paris', NRT: 'Asia/Tokyo' }
const { tagBook, bookLegs, bookPair } = new Function('mcp', 'A', 'Escale', cut + '; return { tagBook, bookLegs, bookPair }')(false, c => TZ[c] && { tz: TZ[c] }, { localDate: day })
const L = (a, b, dep) => ({ a, b, dep: Date.parse(dep) }), K = 'https://kiwi.com/u/xtck2vz7p6', paris = { tz: 'Europe/Paris' }
assert.equal(tagBook(K, bookLegs({ legs: [L('CDG', 'IST', '2027-01-20T09:00Z'), L('IST', 'LIS', '2027-01-20T20:00Z')] }, paris)), '/api/go?k=xtck2vz7p6&f=CDG&t=LIS&d=2027-01-20')
assert.equal(bookLegs({ legs: [L('NRT', 'CDG', '2027-01-20T16:00Z')] }, paris).d, '2027-01-21'); assert.equal(bookLegs({ legs: [L('BVA', 'LIS', '2027-01-20T23:30Z')] }, paris).d, '2027-01-21'); ok('local departure date, also from an airport we do not know')
assert.deepEqual(bookLegs({ legs: [L('IST', 'DXB', '2027-01-21T09:00Z')], trip: { legs: [L('CDG', 'IST', '2027-01-20T09:00Z'), L('IST', 'DXB', '2027-01-21T09:00Z'), L('DXB', 'BKK', '2027-01-22T09:00Z')] } }, paris), { f: 'CDG', t: 'BKK', d: '2027-01-20' }); ok('two layovers: the whole trip')
const seg = (from, to, departureTime) => ({ from, to, departureTime })
assert.equal(await to(tagBook(K, bookPair({ outbound: { segments: [seg('CDG', 'IST', '2027-01-20T09:00:00'), seg('IST', 'LIS', '2027-01-20T20:00:00')] }, inbound: { segments: [seg('LIS', 'ORY', '2027-01-27T09:00:00')] } })).slice('/api/go'.length)), DEEP + '&return=2027-01-27'); ok('return pair, page to Travelpayouts')
assert.equal(tagBook('https://www.kiwi.com/en/booking/?token=x', { f: 'CDG', t: 'LIS', d: '2027-01-20' }), '/api/go?f=CDG&t=LIS&d=2027-01-20'); assert.equal(tagBook('https://example.com/', {}), 'https://example.com/'); ok('any Kiwi.com address goes through /api/go, others are left alone')
