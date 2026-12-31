# Deploy on Vercel

## PostKit only (recommended while Netlify is unavailable)

Use the **standalone** app in the `postkit/` folder — one secret, no Supabase:

See **`postkit/README.md`**: import repo on Vercel, set **Root Directory = `postkit`**, add `GEMINI_API_KEY`, deploy.

---

## Full ViralSnap monorepo

ViralSnap and embedded PostKit (`/postkit`) run as one **TanStack Start** app with **Nitro** (`preset: "vercel"`).

## Import the repo

1. [vercel.com/new](https://vercel.com/new) → import **ViralSnap** from GitHub.
2. Framework should detect as **TanStack Start** (see `vercel.json`).
3. Build command: `npm run build` (default).
4. Add environment variables below → **Deploy**.

CLI alternative:

```bash
npm i -g vercel
vercel link
vercel env pull .env.local
vercel --prod
```

## Environment variables

Copy everything you had on Netlify into **Project → Settings → Environment Variables** (Production + Preview).

| Variable | Client? | Notes |
|----------|---------|--------|
| `VITE_SUPABASE_URL` | Yes | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Yes | Anon key |
| `SUPABASE_URL` | Server | Same as above |
| `SUPABASE_PUBLISHABLE_KEY` | Server | Same anon key (server functions) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | **Secret** — service role |
| `GEMINI_API_KEY` | Server | **Secret** — PostKit + Pro generators |
| `STRIPE_ENV` | Both | `sandbox` or `live` |
| `STRIPE_SECRET_KEY` / `STRIPE_SECRET_KEY_TEST` / `STRIPE_SECRET_KEY_LIVE` | Server | As you use today |
| `VITE_PAYMENTS_CLIENT_TOKEN` or Stripe publishable | Client | Per Stripe setup |
| `PAYMENTS_TEST_WEBHOOK_SECRET` / `PAYMENTS_LIVE_WEBHOOK_SECRET` | Server | Point Stripe webhooks to `https://<domain>/api/public/payments/webhook` |
| `PUBLIC_APP_URL` | Server | e.g. `https://viralsnap.online` |
| `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET`, `R2_PUBLIC_URL` | Server | Media storage |
| `MEDIA_RESTORE_SECRET`, `MODERATION_SECRET` | Server | Admin routes |

**Rules**

- Never prefix secrets with `VITE_` (those ship to the browser).
- After changing env vars, **redeploy** production.

## Stripe & Supabase callbacks

Update allowlists to your Vercel production URL:

- Supabase Auth → redirect URLs
- Stripe webhook endpoint URL on Vercel
- Any OAuth redirect URIs

## PostKit

No extra service: uses `GEMINI_API_KEY` on the same deployment.

- Landing: `/postkit`
- App: `/postkit/create`

## Local dev

```bash
npm install
npm run dev
```

Server functions run through the Vite/Nitro dev server; set `.env` from `vercel env pull`.

## Migrating off Netlify

1. Import to Vercel and verify preview URL.
2. Copy DNS from Netlify to Vercel when ready (A/CNAME per Vercel docs).
3. Disable or delete the Netlify site to avoid split-brain deploys.