# PostKit (standalone)

Creator publish kit generator — **only needs `GEMINI_API_KEY`**. No Netlify, no Supabase, no Stripe.

## Deploy on Vercel (free hobby tier)

1. Push this repo to **GitHub** (folder `postkit` lives inside ViralSnap).
2. Go to [vercel.com/new](https://vercel.com/new) → import **ViralSnap**.
3. **Root Directory:** click Edit → set to **`postkit`** → Continue.
4. Framework: **Vite** (auto). Build: `npm run build`. Output: `dist`.
5. **Environment variables** → add:
   - **Key:** `GEMINI_API_KEY`
   - **Value:** your key from [Google AI Studio](https://aistudio.google.com/apikey)
   - Environments: Production + Preview
6. **Deploy**.

Your live URLs:

- Home: `https://<your-project>.vercel.app/`
- App: `https://<your-project>.vercel.app/create`

### Optional custom domain

Vercel → Project → Settings → Domains → add e.g. `postkit.yourdomain.com`.

## Get Gemini API key

1. Open https://aistudio.google.com/apikey  
2. Create API key (Google account).  
3. Paste into Vercel as `GEMINI_API_KEY` only — **do not** use a `VITE_` prefix (that would expose it in the browser).

## Local dev

```bash
cd postkit
npm install
# Full stack (API + UI):
npx vercel dev
```

Or UI only (`npm run dev`) — generate will fail until API is running via `vercel dev`.

## What it does

- 5 free generations / month per browser (localStorage)
- Video → frame analysis + brief → titles, captions, hashtags, hook, on-screen text
- Optional audio or text-only

## Repo layout

- `src/` — React UI (Vite)
- `api/generate.ts` — Vercel serverless → Gemini