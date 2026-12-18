// Sign up with an email and a six digit code. The code is never stored as it is, works once, for ten minutes and five tries.
import { createHash, randomBytes, randomInt, timingSafeEqual } from "node:crypto"

export interface Code { hash: string; salt: string; tries: number; sends: number; sentAt: number }
/** put writes only if nothing changed since the read (tag null: only if new), and says if it did. Two requests at once can never share a try. */
export interface Post {
  get(id: string): Promise<{ v: Code; tag: string } | null>
  put(id: string, v: Code, tag: string | null): Promise<boolean>
  send(to: string, code: string, lang: "fr" | "en"): Promise<void>
  /** false when this visitor asked for too many codes today */
  allow(): Promise<boolean>
}
export const MINUTES = 10, TRIES = 5, SENDS = 5, WAIT = 60_000
const sha = (s: string) => createHash("sha256").update(s).digest("hex")
const key = (email: string, t: number) => `${new Date(t).toISOString().slice(0, 10)}/code/${sha(email)}`   // dated, so clean.mts deletes it the next night

export function cleanEmail(x: unknown): string | null {
  const e = typeof x === "string" ? x.trim().toLowerCase() : ""
  return e.length <= 254 && /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(e) ? e : null
}

export async function sendCode(p: Post, email: string, lang: "fr" | "en", now = Date.now()): Promise<"sent" | "wait" | "too_many"> {
  const id = key(email, now), old = await p.get(id)
  if (old && now - old.v.sentAt < WAIT) return "wait"
  if (old && old.v.sends >= SENDS || !(await p.allow())) return "too_many"
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0"), salt = randomBytes(16).toString("hex")
  if (!(await p.put(id, { hash: sha(salt + code), salt, tries: 0, sends: (old?.v.sends ?? 0) + 1, sentAt: now }, old?.tag ?? null))) return "wait"
  await p.send(email, code, lang)
  return "sent"
}

export async function checkCode(p: Post, email: string, code: string, now = Date.now()): Promise<"ok" | "wrong" | "expired"> {
  for (let again = 0; again < 3; again++) {
    const today = key(email, now), before = key(email, now - MINUTES * 60_000)   // a code sent just before midnight still works
    let id = today, r = await p.get(id)
    if (!r && before !== today) r = await p.get(id = before)
    if (!r || !r.v.hash || r.v.tries >= TRIES || now - r.v.sentAt > MINUTES * 60_000) return "expired"
    const good = timingSafeEqual(Buffer.from(r.v.hash), Buffer.from(sha(r.v.salt + code)))
    if (await p.put(id, good ? { ...r.v, hash: "" } : { ...r.v, tries: r.v.tries + 1 }, r.tag)) return good ? "ok" : r.v.tries + 1 >= TRIES ? "expired" : "wrong"
  }
  return "expired"
}

/** Brevo sends the email. Nothing is tracked and no person's own text is in it. */
export async function brevo(apiKey: string, from: string, to: string, code: string, lang: "fr" | "en") {
  const fr = lang === "fr", subject = fr ? `${code} est ton code LayGo` : `${code} is your LayGo code`
  const a = fr ? "Ton code pour créer ton compte LayGo :" : "Your code to set up your LayGo account:"
  const z = fr ? `Il marche pendant ${MINUTES} minutes. Si tu n’as rien demandé, ignore cet e-mail.` : `It works for ${MINUTES} minutes. If you did not ask for it, ignore this email.`
  const r = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST", signal: AbortSignal.timeout(8000), headers: { "api-key": apiKey, "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sender: { name: "LayGo", email: from }, to: [{ email: to }], subject, textContent: `${a}\n\n${code}\n\n${z}`,
      htmlContent: `<div style="font-family:-apple-system,Helvetica,Arial,sans-serif;color:#000;max-width:440px;margin:0 auto;padding:32px 20px"><p style="font-size:22px;margin:0 0 24px"><i>Lay<b>Go</b></i></p><p style="font-size:16px;margin:0 0 12px">${a}</p><p style="font-size:36px;font-weight:700;letter-spacing:8px;margin:0 0 20px">${code}</p><p style="font-size:14px;color:#555;margin:0">${z}</p></div>` }),
  })
  if (!r.ok) throw new Error("mail " + r.status)
}
