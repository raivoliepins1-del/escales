// node tools/account_check.mjs : checks the account rules with made-up people and a made-up Apple key. Nothing leaves this computer.
import assert from 'node:assert/strict'; import { createHash } from 'node:crypto'
import { handle } from '../netlify/lib/account.ts'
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
console.log('account rules OK')
