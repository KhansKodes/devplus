# DevPulse — Professional multi-page developer workspace

DevPulse is a **true multi-page React web application**, not a client-side single-page application. Every primary route has its own HTML document and React entry point, built with **Vite multi-page compilation**. Navigation between the landing page, registration, sign-in, dashboard, repository explorer, stacks, and settings performs normal browser navigation.

The marketing site explains how DevPulse works before asking the visitor to create an account. A developer registers using **full name, email, password and password confirmation**, then signs in to access a personalized workspace.

## Routes

| Address | Page | Authentication |
| --- | --- | --- |
| `/` | Landing page: product explanation, demo, feature grid, workflow, FAQ | Public |
| `/register/` | Account registration (name, email, password, confirmation) | Public |
| `/login/` | Email + password sign-in, password-reset email | Public |
| `/reset-password/` | New-password form for valid recovery sessions | Recovery session |
| `/dashboard/` | Personalized tech-news feed, topic/source/text filters, contribution radar | Required |
| `/explore/` | GitHub discovery with search, language, license, min stars and sort filters | Required |
| `/stacks/` | Create, manage and access Project Stacks | Required |
| `/stacks/detail/?id=<uuid>` | Stack charts, member roles, saved items, license review and PDF export | Required + stack membership |
| `/settings/` | Account details and up to 6 user-selected topics | Required |

All private pages are individually protected by `AuthGate` and the underlying database actions are enforced by **Supabase PostgreSQL Row-Level Security**. The browser never receives a service-role credential.

## Stack

- React 19 + Vite 7, JavaScript/JSX, Tailwind CSS v4, Lucide icons.
- **Vite multi-page build:** separate `<html>` files under the root and page folders, with entry files in `src/entries/`.
- Supabase Authentication and PostgreSQL RLS. New user profile metadata is created by a database trigger.
- GitHub search + issue search, DEV Community, Hacker News Algolia.
- Dexie (IndexedDB) for fetched repositories, articles and stack snapshots; localStorage for bookmarks and topic preferences.
- Recharts for stack comparisons; jsPDF + AutoTable for downloadable technical evaluation briefings.
- No PWA, no service worker. Offline data in an already-loaded page is supported where cached.

## Local installation

Prerequisites: Node.js 20.19+ (Node.js 22 recommended) and npm. Run:

```bash
npm install
cp .env.example .env.local
```

Set real project credentials in `.env.local`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

**Never include a Supabase service-role key in `VITE_...` environment variables** because Vite bundles them into browser code. The landing page can render without Supabase credentials, but auth and protected workspace features require them.

In your Supabase project, go to **SQL Editor**. Execute both files **in this exact order**:

1. `supabase/migrations/001_devpulse.sql` — enums, tables, indexes, ownership triggers, private authorization helpers and RLS.
2. `supabase/migrations/002_devpulse_profiles.sql` — profile `display_name` and registration-name initialization.

The first migration is intended for a **fresh DevPulse schema**. For projects that already ran `001_devpulse.sql` in the previous version, run only the second migration. Do not reapply `001` on existing tables.

Under **Supabase → Authentication → Providers**, enable Email sign-in. Under **Authentication → URL Configuration**, set the Site URL to your development origin (usually `http://localhost:5173`) and add the following redirect allow-list entries for development:

```text
http://localhost:5173/login/
http://localhost:5173/reset-password/
```

Use the equivalent absolute HTTPS URLs for your deployed production domain. Configure a production SMTP provider for reliable signup, verification and reset emails. Supabase's default email-confirmation setting determines whether users must verify before signing in. DevPulse requires users to complete a separate sign-in after the signup form.

Start the app:

```bash
npm run dev
```

Open `http://localhost:5173/` and follow the registration and sign-in flow. Vite serves the nested pages via each `index.html` during development.

## Production build

```bash
npm run build
npm run preview
```

Vite writes the individual HTML documents to `dist/index.html`, `dist/register/index.html`, `dist/login/index.html`, etc. Deploy the entire `dist/` directory to any static hosting provider that serves directory `index.html` files (including nested `/stacks/detail/`). Configure HTTPS and set your production Supabase redirect allow-list. **Do not use a global SPA catch-all redirect to `/index.html`**, since that would defeat multi-page navigation.

## Features and role enforcement

The onboarding process sets `topic_preferences = ['react','ai','cloud','cybersecurity']` via the `profiles` trigger. Signed-in users can choose up to six interests in `/settings/`, which inform the news feed, suggested repository searches, and contribution radar. Dashboard controls additionally narrow news by individual topic, source and free-text title/description search. Explorer filters build native GitHub repository search qualifiers.

Project Stack roles:

| Role | View and export | Add/remove saved items | Rename/delete/share stacks |
| --- | --- | --- | --- |
| Owner | Yes | Yes | Yes |
| Editor | Yes | Yes | No |
| Viewer | Yes | No | No |

The UI hides actions that the member cannot perform. **RLS policies and Supabase RPC server checks provide the authorization boundary**, not hidden buttons alone. Stack sharing is limited to users who already registered.

Health scores are **heuristics**, not repository security audits or clinical-grade risk assessments. License warnings flag combinations that may require review, not legal conclusions.

## Project structure

```text
src/
  entries/         # Independent React mounts for each HTML page
  pages/           # Landing, registration, login, recovery, dashboard, explore, stacks, settings
  components/
    auth/          # Sign-in shell and private-page authorization guard
    dashboard/     # News, filtering, repository cards and contribution radar
    landing/       # Hero preview, features, product workflow and FAQ
    layout/        # Nav, offline banner and footer
    stacks/        # Charts, editor, members, license panel, saved items
    ui/            # Shared controls and native document links
  contexts/        # Supabase session and preferences
  hooks/           # Auth, local cache, bookmarks and stacks
  lib/             # Supabase client and Dexie schema
  services/        # GitHub, news, Supabase stack operations and PDF export
  utils/           # Health scoring, license analysis, formatting
supabase/migrations/
tests/
```

## Reliability and caching

A successful online read stores fetched news and repositories into IndexedDB. Saved stacks have user-scoped IndexedDB snapshots. On disconnect, data can be shown from those snapshots and PDFs can be generated from cached stack details. If there is no cached result, the UI displays an actionable empty/error message. Writes are disabled when offline.

Without a service worker, **loading a fresh page when fully offline is not supported**, even though already-loaded pages can show cached data. GitHub unauthenticated API calls are rate limited, and API errors may fall back to saved results. This app has no hardcoded demo articles or fake live repository metrics.

## Testing / current verification

Run unit and project-structure tests:

```bash
npm test
```

The code was parsed using the TypeScript JSX parser and relative imports were checked. Live Supabase signup, real GitHub/DEV/HN network calls and a Vite production build must be checked after installing dependencies and configuring your Supabase project. They cannot be confirmed without access to your backend credentials and npm registry.
#   d e v p l u s  
 