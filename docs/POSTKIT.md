# PostKit

Standalone creator tool (web today → Google Play next).

## URLs

- Landing: `/postkit`
- App: `/postkit/create`

## Stack

- UI: TanStack Router routes under `src/routes/postkit/`
- API: `generatePostKit` in `src/lib/postkit.functions.ts`
- Multimodal Gemini: `src/lib/gemini-multimodal.server.ts` (video frames as JPEG, optional audio)
- Free tier: 5 generations / month per browser (`src/lib/postkit.usage.ts`)

## Env

Uses existing `GEMINI_API_KEY` on Vercel (see `docs/DEPLOY_VERCEL.md`). Standalone deploy: `postkit/README.md`.

## Play Store path

1. Wrap web app with Capacitor (ViralSnap repo already has Capacitor Android tooling).
2. Add Google Play Billing for Pro / Founder tiers.
3. Point `postkit` as app id / separate flavor if bundled, or ship standalone repo fork.

## Pricing (product intent)

- Free: 5 kits / month
- Pro: $7.99/mo unlimited (fair use)
- Founder: $89 one-time, 100 kits / month cap