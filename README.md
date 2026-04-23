# Daybook

A personal daily journal PWA — text entries, photos, and text-to-speech playback. Built for you and a few friends.

**Stack:** Next.js 14 · Supabase (auth + DB + storage) · Tailwind · browser `SpeechSynthesis` · `next-pwa`

## One-time setup

### 1. Create a Supabase project

1. Go to https://supabase.com → **New project**.
2. After it provisions, open **Project Settings → API**.
3. Copy the **Project URL** and the **anon public** key.

### 2. Configure env vars

```bash
cp .env.local.example .env.local
```

Then fill in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxxxxxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### 3. Run the database schema

In Supabase → **SQL Editor → New query**, paste the contents of `supabase/schema.sql`, and run it. This creates the `entries` and `entry_images` tables, a private `entry-images` storage bucket, and row-level security so users only see their own data.

### 4. (Optional) Lock down sign-ups

Supabase → **Authentication → Providers → Email** — keep magic link on. If you want to restrict to just you + friends, turn **Allow new users to sign up** off, and invite users manually from the dashboard.

## Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000 on your phone (same Wi-Fi) — or deploy to Vercel and install from your phone's browser (Share → Add to Home Screen).

## Project layout

```
app/
  page.tsx                  — list of entries
  login/page.tsx            — magic-link sign in
  auth/callback/route.ts    — OAuth callback
  entries/new/page.tsx      — new entry
  entries/[id]/page.tsx     — view entry + TTS playback
  entries/[id]/edit/page.tsx
  components/
    EntryEditor.tsx         — title, body, image upload
    TextToSpeech.tsx        — play / pause / voice / speed
    SignOutButton.tsx
    DeleteEntryButton.tsx
lib/supabase/
  client.ts                 — browser Supabase client
  server.ts                 — server-component Supabase client
middleware.ts               — auth redirects
public/
  manifest.json             — PWA manifest
  icons/                    — placeholder PNGs (replace with real ones)
supabase/schema.sql         — DB + RLS + Storage setup
```

## Replacing the PWA icons

`public/icons/icon-192.png` and `icon-512.png` are solid-violet placeholders. Generate real ones (e.g. https://realfavicongenerator.net) and overwrite them — keep the filenames identical.

## Notes

- PWA is disabled in dev (`disable: process.env.NODE_ENV === "development"` in `next.config.mjs`). Build and start to test the service worker: `npm run build && npm start`.
- TTS uses the browser's built-in voices — quality varies by device. iOS Safari has fewer voices than desktop Chrome.
- No AI services used. If you later want natural-sounding narration, swap `TextToSpeech.tsx` for an API call to ElevenLabs / OpenAI TTS / Google Cloud TTS.
