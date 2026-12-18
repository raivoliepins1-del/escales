import type { Config } from "@netlify/functions"
import { guideFor, setDebug, CTX } from "../lib/guide.ts"

// GET /api/guide?hub=PEK&lang=fr → top sights and practical tips for the layover city (Wikivoyage, CC BY-SA).
export default async (req: Request) => {
  const u = new URL(req.url)
  const hub = (u.searchParams.get("hub") || "").toUpperCase(), lang = u.searchParams.get("lang") === "en" ? "en" : "fr"
  if (!/^[A-Z]{3}$/.test(hub)) return Response.json({ error: "bad_request" }, { status: 400 })
  try {
    const dbg = u.searchParams.get("debug") === "1"; setDebug(dbg)
    const g = await guideFor(hub, lang, dbg)
    if (dbg) return Response.json({ g, dbg: (globalThis as any).__dbg }, { headers: { "Cache-Control": "no-store" } })
    if (!g) return Response.json({ error: "not_found" }, { status: 404, headers: { "Cache-Control": "public, max-age=600", "Netlify-CDN-Cache-Control": "public, s-maxage=3600", "Netlify-Vary": "query=hub|lang|debug" } })
    const cdn = CTX.partial ? "public, s-maxage=900" : "public, durable, s-maxage=1209600, stale-while-revalidate=604800"
    return Response.json(g, { headers: { "Cache-Control": CTX.partial ? "public, max-age=300" : "public, max-age=3600", "Netlify-CDN-Cache-Control": cdn, "Netlify-Vary": "query=hub|lang|debug" } })
  } catch (e: any) {
    return Response.json({ error: "upstream", detail: String(e?.message || "") }, { status: 502, headers: { "Cache-Control": "no-store" } })
  }
}

export const config: Config = { path: "/api/guide", rateLimit: { action: "rate_limit", aggregateBy: ["ip", "domain"], windowSize: 60, windowLimit: 60 } }
