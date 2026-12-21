import type { Config, Context } from "@netlify/functions"
import { over, stop } from "../lib/limit.ts"

// /api/go?k=tzw9hmsr6f&f=CDG&t=LIS&d=2027-01-20: a click on a Kiwi.com booking button, sent through Travelpayouts so the sale counts for LayGo.
// f, t: first departure and final arrival airport. d: local departure date. r: local return date, only for one booking of both ways. a: adults.
// k: the code of Kiwi.com's own short link (kiwi.com/u/...), used only when the flight details are missing.
//
// The address is built from the flight itself, as a Kiwi.com deep link: it opens Kiwi.com's results for that route and day.
// Checked on 2026-12-21: Kiwi.com keeps our tag on a deep link, but replaces it with "kiwi-mcp" when a short link is opened, and
// from Netlify the short links could not be opened first to get the full booking address (from a home connection they can).
// Template and Kiwi.com's promo_id: https://support.travelpayouts.com/hc/en-us/articles/360010109719 (their Partner Links API does not cover Kiwi.com).
// Travelpayouts reads the site name (laygo.fr) from the Referer, which the browser keeps through this redirect.
const CLICK = "https://c111.travelpayouts.com/click?shmarker=824538.web&promo_id=3791&source_type=customlink&type=click&custom_url="

const IATA = /^[A-Z]{3}$/
const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s)) && new Date(s).toISOString().startsWith(s)

/** The Kiwi.com address for a click, or null when the request makes no sense. */
export function target(q: URLSearchParams): string | null {
  const f = q.get("f") || "", t = q.get("t") || "", d = q.get("d") || "", r = q.get("r") || "", a = q.get("a") || "1", k = q.get("k") || ""
  if (IATA.test(f) && IATA.test(t) && f !== t && isDay(d) && (!r || (isDay(r) && r >= d)) && /^[1-9]$/.test(a))
    return `https://www.kiwi.com/deep?from=${f}&to=${t}&departure=${d}${r ? `&return=${r}` : ""}${a !== "1" ? `&adults=${a}` : ""}`
  return /^[A-Za-z0-9_-]{4,40}$/.test(k) ? `https://www.kiwi.com/u/${k}/` : null
}

export default async (req: Request, ctx: Context) => {
  const url = target(new URL(req.url).searchParams)
  if (!url) return Response.json({ error: "bad_request" }, { status: 400 })
  const no = await over("go", ctx?.ip, 300, 30); if (no) return stop(no)
  return new Response(null, { status: 302, headers: { Location: CLICK + encodeURIComponent(url), "Cache-Control": "no-store", "Referrer-Policy": "strict-origin-when-cross-origin", "X-Robots-Tag": "noindex" } })
}

export const config: Config = { path: "/api/go", method: "GET", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 30 } }
