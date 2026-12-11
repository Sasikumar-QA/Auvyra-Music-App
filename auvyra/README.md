# AUVYRA

## Run locally

Install dependencies and start Vite from the app folder:

```sh
npm install
npm run dev
```

The Vite configuration loads the workspace-level `.env` file from `D:\AUVYRA APP\.env`.
It must define `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Restart Vite after changing
these values. Do not put a Supabase service-role/secret key in a Vite environment variable.

## Supabase songs table

The app reads the existing `songs` table; it does not create or modify database objects.
The client selects these columns: `id`, `title`, `artist`, `album`, `audio_url`,
`cover_url`, `duration`, and `genre`. Genre navigation filters for exact `Tamil`,
`Telugu`, `Happy`, `Sad`, `Travel`, `Vibe`, and `Melody` values. Search matches song
title or artist.

If the table or columns are missing, create/configure them manually in Supabase. Reading
also requires appropriate table permissions and an RLS read policy if RLS is enabled.
The app shows Supabase errors and does not provide demo song records.

## Checks

```sh
npm run build
npm run lint
```
