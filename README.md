# LayGo

Your layover isn't a wait any more. It's a city. LayGo finds flights whose connection leaves you real time to explore the layover city, then an AI guide plans a walk that gets you back to the airport on time.

Intuit Lab, Master 1 UX/UI design sprint.
Live site: https://laygo.fr

## How it works

1. **Flights.** Real flights from Kiwi.com's public flight search (or Duffel if a live `DUFFEL_TOKEN` is set). Demo mode uses simulated schedules on the real hub network.
2. **Time in town.** For each connection LayGo takes off the exit and border time, the trip to the centre and back, and the margin before the next flight (security included). Only hours between 7:00 and 23:00 count, and daylight is worked out from the sun for that date.
3. **AI walk.** Claude picks real places for your tastes, pace and budget. LayGo then places each stop on the clock and drops anything that would make you miss the flight.

## Project layout

| Path | What it is |
| --- | --- |
| `src/app.js` | The whole interface: search, results, cards, walk, FR / EN texts (dictionary `T` at the top) |
| `src/engine.js` | Layover maths: time zones, daylight, time in town, scoring, simulated schedules, real itinerary import |
| `src/body.html` | Page markup and CSS |
| `src/info.js` | The "Good to know" page, `#bon-a-savoir/LIS` and `#good-to-know/LIS`: money, emergency numbers, safety, internet. The plan only links to it |
| `src/guide.js` + `src/food.js` | The ready plan. The day budget (€, €€, €€€) shapes meals, sights, walking or taxi, and the airport ride, as in the iPhone app |
| `src/head.html` | `<head>` and base styles |
| `src/data.json` | 91 airports: city names FR / EN, hubs, transfer times, entry rules (made by `tools/build_data.py`) |
| `src/build.py` | Glues everything into `public/index.html` |
| `src/blog.py` + `src/blog.css` | The city guide pages for search engines, `/escales/` and `/layovers/`: one page per city and language, made on every build from the planner's own data. `/?via=IST` opens the planner with that layover |
| `netlify/functions/flights.mts` | `/api/flights`: real flights (Kiwi.com, or Duffel with a live token) |
| `netlify/functions/go.mts` | `/api/go?k=…&f=CDG&t=LIS&d=2027-01-20`: a click on a Kiwi.com booking button, sent through Travelpayouts to Kiwi.com's results for that route and day. Needs no key. Test: `node tools/go_check.mjs` |
| `netlify/functions/walk.mts` | `/api/walk`: AI walk through Netlify's AI Gateway (no API key needed) |
| `netlify/functions/health.mts` | `/api/health`: tells the page which live features are on |
| `netlify/functions/flights.mts` with `&stops=2` + `src/two.js` | Trips with two layovers: searched after the first results, with their own list and a button per city in the layover window |
| `netlify/functions/guide.mts` + `netlify/lib/guide.ts` | `/api/guide?hub=PEK&lang=fr`: city guide for the layover popup (top sights, practical tips) built from Wikivoyage (CC BY-SA) and Wikimedia Commons photos, cached 14 days at Netlify's CDN. Free, no key |
| `netlify/lib/prompt.ts` | The walk prompt (keep in sync with `promptFor` in `src/app.js`) |

Never edit `public/index.html`: it is rebuilt from `src/` on every deploy.

## Work on it

```bash
git clone https://github.com/raivoliepins1-del/escales.git
cd escales
npm install
python3 src/build.py            # builds the site into public/ (Python 3.12 or newer)
python3 -m http.server 4173 --directory public   # then open http://localhost:4173 (no live flights or chat)
```

On your computer the page shows the free font Onest and no brand photos, and the build prints two warnings. That is normal: those files are not in this public repo. Netlify adds them (`src/private_files.py`).

## Change the site

1. Make a branch. Never work on `main`.
2. Edit the files in `src/`, build, and look at the result.
3. Push the branch and open a pull request. Netlify builds a preview of it.
4. Raivo looks at the preview and merges. The merge publishes to https://laygo.fr a few minutes later.

Each merge costs Netlify credits, previews do not: put several small changes in one pull request.
Never commit the NV Anthem font files, the brand photos, `legal.json` or any key. If a build fails, the live site stays as it was.

## Settings on Netlify

| Variable | Needed? | What for |
| --- | --- | --- |
| `DUFFEL_TOKEN` | optional | A **live** Duffel token switches flights from Kiwi.com to Duffel. Set it in Netlify, never in the code. |
| `WALK_MODEL` | optional | Model for the AI walk (default `claude-sonnet-5-5`). |

Prices and schedules from Kiwi.com are real; booking happens on Kiwi.com. Entry rules are indicative for EU passports.

## Mobile app

The phone companion lives in [`mobile/`](mobile/README.md) (Expo). Run `npm run sync` there after changing `src/engine.js` or `src/data.json`.

## Chat assistant

The button in the corner (`src/chat.js`) talks to `POST /api/chat` (`netlify/functions/chat.mts`, prompt and tools in `netlify/lib/chat.ts`). The server runs one Claude turn and streams it. The tools (search, two layovers, city guide, day plan) run in the page, on the same results the visitor sees, so the chat cannot quote a price the page does not have. The API key stays on Netlify. The button only shows when `/api/health` says `ai: true`. `CHAT_MODEL` changes the model (default `claude-sonnet-5-5`). Limits: 20 requests a minute per visitor, 80 messages a chat.

## City guides

Every city guide is a ready made file, `public/guides/<airport>.<fr|en>.json` (sights, tips, places to eat with price levels, pictures). `/api/guide` is only the backup. Sources: Wikivoyage, Wikimedia Commons, OpenStreetMap. French texts and the price per person are written by Claude, so prices are estimates. `tools/build_guides.ts` collects the raw guides, `tools/compose_guides.mjs` joins them with the texts.
