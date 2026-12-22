import type { Config } from "@netlify/functions"

// Tells the page which live features this deploy can offer. Never returns secrets.
// Flights: Kiwi.com public search by default, Duffel when a live token is set.
export default async () => {
  const token = Netlify.env.get("DUFFEL_TOKEN") || ""
  const ai = !!(Netlify.env.get("ANTHROPIC_API_KEY") || Netlify.env.get("ANTHROPIC_BASE_URL"))
  return Response.json(
    { flights: true, provider: token && !token.startsWith("duffel_test_") ? "duffel" : "kiwi", mode: "live", ai, tours: true, days: true, gyg: (Netlify.env.get("GYG_PARTNER_ID") || "").trim() },
    { headers: { "Cache-Control": "no-store" } },
  )
}

export const config: Config = { path: "/api/health", method: "GET" }
