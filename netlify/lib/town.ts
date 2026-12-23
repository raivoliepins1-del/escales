// The minutes in town between two flights, and whether they span the small hours. The same count as the page (src/engine.js:
// evalPair and awake), so a price under a day is one the page really shows when people tap that day.
// h: the airport of the layover, O and D: where the trip starts and ends, s: its two flights, serene: minutes added for the way back
export function inTown(h: any, O: any, D: any, s: any[], serene: number): { min: number; night: boolean } | null {
  const city = (a: any) => a.city.split(" ")[0]
  if (!h || s[0].to !== s[1].from || city(h) === city(O) || city(h) === city(D)) return null
  const tr = h.tr || 45, back = tr + (h.sch && D.sch ? 75 : D.cc === "US" ? 130 : 100) + serene
  const end = Date.parse(s[1].departureTime + "Z") - back * 60000
  let at = Date.parse(s[0].arrivalTime + "Z") + ((O.sch && h.sch ? 20 : h.ex || 40) + tr) * 60000, min = 0, night = false
  for (; at < end; at += 300000) {
    const x = new Date(at).getUTCHours()
    if (x >= 7 && x < 23) min += Math.min(5, (end - at) / 60000)
    else if (x >= 1 && x < 5) night = true
  }
  return { min: Math.round(min), night }
}
