# Phase 3.1 — Platform Foundation

## Scope delivered

- Supabase SSR package configuration with distinct browser, server, and proxy clients.
- Runtime validation for the public project URL and publishable key.
- Cookie refresh in the Next.js proxy without page-level authentication or authorization decisions.
- Reusable error/result utilities and server-only repository/service abstractions.
- A data-free `GET /api/health` endpoint that checks Supabase REST availability.

## Design decisions

- Server clients use `@supabase/ssr` and Next.js cookies, preserving browser sessions through server rendering and route handlers.
- The proxy refreshes a session only. Authorization belongs to later feature service layers, where role and resource checks can be tested with the use case that needs them.
- Repositories accept an authenticated `SupabaseClient`; they never create a service-role client. This maintains Row Level Security as the default boundary.
- Services return discriminated results, allowing UI code to handle expected failures without parsing database error text.
- The health endpoint returns only `ok` or `degraded`, never credentials, database rows, RLS details, or implementation errors.

## Generated database types

The live type-generation command requires an authenticated Supabase CLI session or database credential. Generate and commit the result with:

```powershell
npx supabase login
npx supabase gen types typescript --project-id mxlvijdilwtvhqtbmkao | Set-Content src/types/database.ts
```

After generation, repositories should import the `Database` type and create typed clients using `SupabaseClient<Database>`. Do not hand-author this file; it must remain generated from the linked schema.

## Verification

- `npm run lint`
- `npm run build`
- `GET /api/health` after `npm run dev`
