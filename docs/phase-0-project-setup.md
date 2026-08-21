# Phase 0 — Project Setup Record

## Completed prerequisites

| Item | Status | Notes |
| --- | --- | --- |
| Next.js workspace | Complete | Next.js App Router, TypeScript, and Tailwind CSS are installed. |
| Package management | Complete | npm lockfile is present for reproducible installs. |
| Source control | Complete | Local Git repository initialized; no remote repository is configured yet. |
| Secret handling | Complete | `.env.local` is ignored by Git; `.env.example` contains no credentials. |
| Supabase link | Complete | Workspace is linked to project `mxlvijdilwtvhqtbmkao`. |
| Local Supabase configuration | Complete | `.env.local` is loaded successfully by the production build. |
| Build quality gate | Complete | ESLint and the Next.js production build pass. |

## Required before production deployment

1. Create or connect a private GitHub repository and push the local repository.
2. Connect that repository to Vercel.
3. Add the two public Supabase environment variables to Vercel Production and Preview environments.
4. Configure production and preview Auth callback URLs in Supabase.
5. Do not commit `.env.local`, database passwords, service-role keys, or private API credentials.
