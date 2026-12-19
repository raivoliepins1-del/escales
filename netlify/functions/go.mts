import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"

// /api/go?k=tzw9hmsr6f: a click on a Kiwi.com booking button. Opens the same booking page through Travelpayouts, so the sale counts for LayGo.
// Kiwi.com's search gives short links (kiwi.com/u/...). Travelpayouts adds its tag to the address it is given, and a short link
// drops that tag, so the short link is opened here first to get the full booking address.
// Template and Kiwi.com's promo_id: https://support.travelpayouts.com/hc/en-us/articles/360010109719 (their Partner Links API does not cover Kiwi.com).
// Travelpayouts reads the site name (laygo.fr) from the Referer, which the browser keeps through this redirect.
const CLICK = "https://c111.travelpayouts.com/click?shmarker=824538&promo_id=3791&source_type=customlink&type=click&custom_url="

/** The full booking address behind a short link, without the tag of Kiwi.com's search tool; null when it is anything else. */
async function booking(k: string): Promise<string | null> {
  const r = await fetch(`https://www.kiwi.com/u/${k}/`, { redirect: "manual", headers: { "User-Agent": "LayGo/1.0 (+https://laygo.fr)" }, signal: AbortSignal.timeout(6000) })
  const u = new URL(r.headers.get("location") || "", "https://www.kiwi.com")
  if (u.origin !== "https://www.kiwi.com" || !/^\/[a-z-]+\/booking\/?$/.test(u.pathname) || !u.searchParams.get("token")) return null
  u.searchParams.delete("affilid")
  return u.href
}

export default async (req: Request, ctx: Context) => {
  const k = new URL(req.url).searchParams.get("k") || ""
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(k)) return Response.json({ error: "bad_request" }, { status: 400 })
  const no = await over("go", ctx?.ip, 300, 30); if (no) return stop(no)
  let full: string | null = null
  try { full = await booking(k) } catch (e) { console.log("go", (e as Error).name) }
  if (!full) console.log("go untagged", k)
  // the visitor always reaches the flight, even when the tag cannot be added
  return new Response(null, { status: 302, headers: { Location: full ? CLICK + encodeURIComponent(full) : `https://www.kiwi.com/u/${k}/`, "Cache-Control": "no-store", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex" } })
}

export const config: Config = { path: "/api/go", method: "GET", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 } }
