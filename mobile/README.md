# LayGo mobile (Expo)

The phone companion of LayGo: search a trip, pick a layover, press **Démarrer mon escale**, and the app walks you through it with a countdown, a step by step guide, the AI walk and alerts on your phone.

## Try it on your phone (free, no developer account)

1. Install **Expo Go** from the App Store or Google Play.
2. On your Mac, in this folder:
   ```bash
   npm install
   npx expo start
   ```
3. Scan the QR code: with the iPhone camera, or from inside Expo Go on Android.
4. Phone and Mac must be on the same Wi‑Fi. If the school network blocks it, run `npx expo start --tunnel`.

## What is in it

| Screen | What it does |
| --- | --- |
| `src/app/index.tsx` | Search, real Kiwi.com flights through `laygo-app.netlify.app/api/flights`, simulated schedules as a fallback, circles of time in town. |
| `src/app/trip.tsx` | The companion: countdown, phases from landing to the next flight, checklist per phase, AI walk, simulated flight status, demo mode. |
| `src/lib/notify.ts` | Alerts scheduled on the phone itself (no server): landing, in town, 1 h left, 15 min, time to go, at the airport, boarding. |
| `src/lib/engine.js` | The website's engine, copied by `npm run sync` from `../src/engine.js`. Never edit it here. |

## Honest limits

- **Flight status is simulated.** Real delays and gate changes need a paid flight status API. The "simulate a delay" buttons move every time and every alert, for the demo.
- **Notifications** work in Expo Go because they are local. Remote push from a server would need a development build.
- **Demo mode** moves the app's clock forward; "Tester les alertes" fires every alert, one every 5 seconds.

## Publishing later

- App Store: an Apple Developer Program membership (yearly fee) in your legal name.
- Google Play: a Play Console account (one time fee).
- Build in the cloud with `npx eas-cli@latest build`, then `npx eas-cli@latest submit`. The bundle id `app.laygo.companion` in `app.json` can be changed before the first build.

## Checks

```bash
npx tsc --noEmit
npx expo-doctor
```
