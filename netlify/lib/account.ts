// LayGo app accounts, made with Sign in with Apple. Kept per person: the email, the language and the yes or no to news.
// Nothing about searches or trips ever comes here.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto"

export interface Person { email: string; news: boolean; newsAt: string | null; lang: "fr" | "en"; created: string; key: string }
export interface Box { get(id: string): Promise<Person | null>; set(id: string, p: Person): Promise<void>; delete(id: string): Promise<void> }
type Keys = () => Promise<JsonWebKey[]>

const APP = "app.laygo.ios", APPLE = "https://appleid.apple.com"
const sha = (s: string) => createHash("sha256").update(s).digest("hex")
const part = (s: string) => Buffer.from(s, "base64url")
const no = (status: number, error: string) => Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } })
const yes = (body: object) => Response.json(body, { headers: { "Cache-Control": "no-store" } })

/** Checks that Apple signed the token, for our app, for this sign-in, and that it has not run out. */
export async function readToken(token: string, nonce: string, keys: Keys, now = Date.now()) {
  const p = token.split(".")
  if (p.length !== 3) return null
  try {
    const head = JSON.parse(part(p[0]).toString()), c = JSON.parse(part(p[1]).toString())
    if (head.alg !== "RS256") return null
    const jwk = (await keys()).find((k: any) => k.kid === head.kid)
    if (!jwk) return null
    const alg = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }
    const key = await crypto.subtle.importKey("jwk", { kty: jwk.kty, n: jwk.n, e: jwk.e }, alg, false, ["verify"])
    if (!(await crypto.subtle.verify(alg, key, part(p[2]), Buffer.from(p[0] + "." + p[1])))) return null
    if (c.iss !== APPLE || c.aud !== APP || !(c.exp * 1000 > now) || !nonce || c.nonce !== sha(nonce) || typeof c.sub !== "string") return null
    return { sub: c.sub as string, email: String(c.email_verified) === "true" && typeof c.email === "string" ? (c.email as string) : null }
  } catch { return null }
}

/** POST signs in, PATCH changes the yes or no to news, DELETE removes the person. The app proves who it is with the key given at sign-in. */
export async function handle(req: Request, box: Box, keys: Keys): Promise<Response> {
  let b: any
  try { const t = await req.text(); if (t.length > 8000) return no(413, "too_big"); b = JSON.parse(t) } catch { return no(400, "bad_request") }
  const lang = b?.lang === "fr" ? "fr" : "en"

  if (req.method === "POST") {
    const who = await readToken(String(b?.token || ""), String(b?.nonce || ""), keys)
    if (!who) return no(401, "bad_token")
    const id = sha(who.sub), old = await box.get(id), email = who.email || old?.email
    if (!email) return no(422, "no_email")
    const key = randomBytes(32).toString("hex"), at = new Date().toISOString()
    // Signing in again without ticking the box never cancels an earlier yes; that is done with PATCH.
    const news = b?.news === true || !!old?.news
    await box.set(id, { email, news, newsAt: news ? (old?.news ? old.newsAt : at) : old?.newsAt ?? null, lang, created: old?.created || at, key: sha(key) })
    return yes({ id, key, email, news })
  }

  const id = String(b?.id || ""), given = String(b?.key || "")
  if (!/^[0-9a-f]{64}$/.test(id)) return no(400, "bad_request")
  const p = await box.get(id)
  if (!p || !timingSafeEqual(Buffer.from(p.key), Buffer.from(sha(given)))) return no(401, "signed_out")
  if (req.method === "DELETE") { await box.delete(id); return yes({ deleted: true }) }
  if (req.method === "PATCH" && typeof b?.news === "boolean") {
    if (p.news !== b.news) await box.set(id, { ...p, news: b.news, newsAt: new Date().toISOString(), lang })
    return yes({ email: p.email, news: b.news })
  }
  return no(400, "bad_request")
}
