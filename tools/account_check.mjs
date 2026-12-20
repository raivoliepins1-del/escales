// node tools/account_check.mjs : checks the account rules with made-up people and a made-up Apple key. Nothing leaves this computer.
import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'
import { handle } from '../netlify/lib/account.ts'
import { checkCode, sendCode, TRIES } from '../netlify/lib/code.ts'
const alg = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }
const pair = await crypto.subtle.generateKey(alg, true, ['sign', 'verify']), other = await crypto.subtle.generateKey(alg, true, ['sign', 'verify'])
const jwk = { ...(await crypto.subtle.exportKey('jwk', pair.publicKey)), kid: 'k1' }, keys = async () => [jwk]
const b = o => Buffer.from(JSON.stringify(o)).toString('base64url'), sha = s => createHash('sha256').update(s).digest('hex')
const token = async (c = {}, k = pair.privateKey, head = {}) => { const t = b({ alg: 'RS256', kid: 'k1', ...head }) + '.' + b({ iss: 'https://appleid.apple.com', aud: 'app.laygo.ios', exp: Date.now() / 1000 + 600, nonce: sha('n'), sub: 'ana', email: 'ana@example.com', email_verified: true, ...c }); return t + '.' + Buffer.from(await crypto.subtle.sign(alg, k, Buffer.from(t))).toString('base64url') }
const m = new Map(), box = { get: async i => m.get(i) ?? null, set: async (i, p) => void m.set(i, p), delete: async i => void m.delete(i) }
const call = async (method, body) => { const r = await handle(new Request('https://x/api/account', { method, body: typeof body === 'string' ? body : JSON.stringify(body) }), box, keys); return [r.status, await r.json()] }
const bad = async (n, t, nonce = 'n') => { assert.equal((await call('POST', { token: t, nonce }))[0], 401, n); assert.equal(m.size, 0, n) }
await bad('signed by someone else', await token({}, other.privateKey)); await bad('another app', await token({ aud: 'x' })); await bad('too old', await token({ exp: 1 })); await bad('another sign-in', await token(), 'zzz')
await bad('no nonce', await token({ nonce: undefined }), ''); await bad('alg none', await token({}, pair.privateKey, { alg: 'none' })); await bad('not a token', 'a.b.c'); await bad('wrong issuer', await token({ iss: 'x' }))
assert.equal((await call('POST', { token: await token({ email: undefined }), nonce: 'n' }))[0], 422); assert.equal((await call('POST', { token: await token({ email_verified: false }), nonce: 'n' }))[0], 422)
assert.equal((await call('POST', '{'))[0], 400); assert.equal((await call('POST', 'x'.repeat(9000)))[0], 413)
let [s, a] = await call('POST', { token: await token(), nonce: 'n', lang: 'fr' }); assert.equal(s, 200); assert.equal(a.news, false); assert.equal(m.get(a.id).newsAt, null); assert.equal(m.get(a.id).lang, 'fr'); assert.ok(!JSON.stringify([...m]).includes(a.key), 'key is only stored scrambled')
assert.equal((await call('PATCH', { id: a.id, key: 'wrong', news: true }))[0], 401); assert.equal((await call('DELETE', { id: a.id, key: '' }))[0], 401); assert.equal((await call('PATCH', { id: '../x', key: a.key, news: true }))[0], 400)
assert.equal((await call('PATCH', { id: a.id, key: a.key, news: true }))[1].news, true); assert.ok(m.get(a.id).newsAt)
const [, again] = await call('POST', { token: await token({ email: undefined }), nonce: 'n', news: false }); assert.equal(again.news, true, 'an earlier yes stays'); assert.equal(again.email, 'ana@example.com'); assert.equal(m.size, 1)
assert.equal((await call('DELETE', { id: a.id, key: a.key }))[0], 401, 'old key stops working'); assert.equal((await call('DELETE', { id: a.id, key: again.key }))[0], 200); assert.equal(m.size, 0)

// Email and code
let sent = [], ok = true, v = 0; const codes = new Map()
const post = { get: async i => codes.has(i) ? { v: { ...codes.get(i).v }, tag: codes.get(i).tag } : null, put: async (i, c, tag) => { if ((codes.get(i)?.tag ?? null) !== tag) return false; codes.set(i, { v: c, tag: String(++v) }); return true }, send: async (to, code, lang) => void sent.push({ to, code, lang }), allow: async () => ok }
const mail = async (body, p = post, method = 'POST') => { const r = await handle(new Request('https://x/api/account', method === 'GET' ? {} : { method, body: JSON.stringify(body) }), box, keys, p); return [r.status, await r.json()] }
assert.equal((await mail(0, null, 'GET'))[1].email, false); assert.equal((await mail(0, post, 'GET'))[1].email, true); assert.equal((await mail({ email: 'bo@example.com' }, null))[0], 503)
for (const e of ['', 'x', 'a@b', 'a b@c.fr', 'a@c.fr\nBcc: z@z.fr', 'a@c.fr,b@c.fr', '<a@c.fr>', 'x'.repeat(250) + '@c.fr', 5, null, ['a@c.fr']]) assert.equal((await mail({ email: e }))[0], 400, String(e))
assert.equal(sent.length, 0); assert.equal((await mail({ email: ' Bo@Example.com ', lang: 'fr' }))[0], 200); assert.equal(sent[0].to, 'bo@example.com'); assert.equal(sent[0].lang, 'fr'); assert.match(sent[0].code, /^\d{6}$/); assert.ok(!JSON.stringify([...codes]).includes(sent[0].code) && !JSON.stringify([...codes]).includes('example'), 'no code or email stored')
assert.equal((await mail({ email: 'bo@example.com' }))[0], 429, 'one a minute'); assert.equal(m.size, 0, 'no account before the code')
const wrong = c => c === '000000' ? '111111' : '000000'
assert.equal((await mail({ email: 'bo@example.com', code: wrong(sent[0].code) }))[0], 403); assert.equal((await mail({ email: 'bo@example.com', code: 'abc' }))[0], 403); assert.equal((await mail({ email: 'other@example.com', code: sent[0].code }))[0], 410)
const [st, bo] = await mail({ email: 'BO@example.com', code: sent[0].code, lang: 'fr' }); assert.equal(st, 200); assert.equal(bo.email, 'bo@example.com'); assert.equal(bo.news, false); assert.equal(m.size, 1)
assert.equal((await mail({ email: 'bo@example.com', code: sent[0].code }))[0], 410, 'works once'); assert.equal((await mail({ id: bo.id, key: bo.key, news: true }, post, 'PATCH'))[1].news, true); assert.equal((await mail({ id: bo.id, key: bo.key }, post, 'DELETE'))[0], 200); assert.equal(m.size, 0)
// many guesses at the same moment: never more than five
await mail({ email: 'cy@example.com' }); let seen = 0; const get = post.get; const slow = { ...post, get: async i => { const r = await get(i); seen++; await new Promise(f => setTimeout(f, 2)); return r } }
const many = await Promise.all(Array.from({ length: 40 }, () => mail({ email: 'cy@example.com', code: wrong(sent.at(-1).code) }, slow))); assert.ok(many.every(x => x[0] === 403 || x[0] === 410)); assert.ok(Math.max(...[...codes.values()].map(c => c.v.tries)) <= TRIES)
while ((await mail({ email: 'cy@example.com', code: wrong(sent.at(-1).code) }))[0] === 403); assert.equal((await mail({ email: 'cy@example.com', code: sent.at(-1).code }))[0], 410, 'locked after five')
const T = Date.parse('2027-01-15T23:55:00Z'), n = sent.length
assert.equal(await sendCode(post, 'di@example.com', 'en', T), 'sent'); assert.equal(await checkCode(post, 'di@example.com', sent.at(-1).code, T + 6 * 60e3), 'ok', 'over midnight')
for (let i = 0; i < 5; i++) assert.equal(await sendCode(post, 'ed@example.com', 'en', T - 9e6 + i * 61e3), 'sent'); assert.equal(await sendCode(post, 'ed@example.com', 'en', T - 8e6), 'too_many'); assert.equal(sent.length, n + 6)
assert.equal(await checkCode(post, 'ed@example.com', sent.at(-1).code, T - 9e6 + 4 * 61e3 + 601e3), 'expired', 'ten minutes')
ok = false; assert.equal((await mail({ email: 'fa@example.com' }))[0], 429, 'too many from one visitor')
// Google: same checks, its own people
const G = '123-abc.apps.googleusercontent.com', gg = async (body, g = { client: G, keys }, method = 'POST') => { const r = await handle(new Request('https://x/api/account', method === 'GET' ? {} : { method, body: JSON.stringify(body) }), box, keys, null, g); return [r.status, await r.json()] }
const gt = (c = {}, k) => token({ iss: 'https://accounts.google.com', aud: G, sub: 'ana', email: 'ana@gmail.com', ...c }, k), size = m.size
assert.equal((await gg(0, undefined, 'GET'))[1].google, G); assert.equal((await gg(0, null, 'GET'))[1].google, null); assert.equal((await gg({ google: await gt(), nonce: 'n' }, null))[0], 503)
for (const [n, t] of [['someone else', await gt({}, other.privateKey)], ['another app', await gt({ aud: 'x' })], ['an Apple token', await token()], ['too old', await gt({ exp: 1 })], ['another sign-in', await gt({ nonce: 'x' })], ['nothing', '']]) assert.equal((await gg({ google: t, nonce: 'n' }))[0], 401, n)
assert.equal((await call('POST', { token: await gt(), nonce: 'n' }))[0], 401, 'a Google token is not an Apple token'); assert.equal((await gg({ google: await gt({ email_verified: false }), nonce: 'n' }))[0], 422); assert.equal(m.size, size)
const [gs, ga] = await gg({ google: await gt(), nonce: 'n' }), [, ap] = await call('POST', { token: await token(), nonce: 'n' }); assert.equal(gs, 200); assert.equal(ga.email, 'ana@gmail.com'); assert.notEqual(ga.id, ap.id, 'same number at Apple and Google is not the same person')
console.log('account rules OK')
