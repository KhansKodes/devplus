# DevPulse

**Live Production App:** [https://devvplus.vercel.app/](https://devvplus.vercel.app/)

DevPulse is a **React single-page Progressive Web Application (PWA)** for discovering open-source GitHub repositories, evaluating repository health and license compatibility, following personalized tech news, finding beginner-friendly issues to contribute to, and organizing research into shareable **Project Stacks**.

---

## Architecture & Key Engineering Highlights

- **Single-Page Application (`react-router-dom`)**: Client-side routing via `BrowserRouter`, `Routes`, and `Route` in [src/App.jsx](src/App.jsx), with dynamic page titles and smooth hash-link scrolling (`RouteEffects`).
- **Authentication & Route Protection**: Email/password authentication and recovery via Supabase Auth (`AuthContext`), paired with an `AuthGate` layout route (`<Route element={<AuthGate />}>`) protecting all private pages and backed by PostgreSQL Row-Level Security (RLS).
- **Performance Optimization**:
  - Route-level code splitting with `React.lazy` + `Suspense` for every page in [src/App.jsx](src/App.jsx).
  - Heavy chart library splitting (`recharts`) via lazy-loaded `StackCharts` in [src/pages/StackDetail.jsx](src/pages/StackDetail.jsx).
  - Component and hook memoization using `React.memo` (`HealthBadge`, `RepoCard`, `NewsCard`), `useMemo`, and `useCallback`.
- **Offline & PWA Capabilities**:
  - Production **Service Worker** ([public/sw.js](public/sw.js)) + **Web App Manifest** ([public/manifest.webmanifest](public/manifest.webmanifest)) caching the app shell and static assets for offline navigation.
  - **Dexie (IndexedDB)** ([src/lib/db.js](src/lib/db.js)) caching repository searches, tech news feeds, and user-scoped Project Stack snapshots.
  - **`localStorage`** storing per-user article bookmarks and fallback topic preferences.

---

## Routes & How to Use the App

| Route | Access | Purpose |
| --- | --- | --- |
| `/` | Public | Landing page, product overview, workflow, FAQ, and interactive **Live Health Analyzer** demo |
| `/register/` | Public | Create an account (full name, email, password `8+` chars, password confirmation) |
| `/login/` | Public | Sign in with email & password, or request a password-reset email |
| `/reset-password/` | Recovery session | Set a new password after opening a Supabase recovery email link |
| `/dashboard/` | Authenticated (`AuthGate`) | Personalized tech news feed (DEV Community + Hacker News), bookmarks, and **Contribution Radar** |
| `/explore/` | Authenticated (`AuthGate`) | Live GitHub repository explorer with language, license, minimum stars, and sort filters |
| `/stacks/` | Authenticated (`AuthGate`) | Create, inspect, and delete Project Stacks |
| `/stacks/detail/?id=<uuid>` | Authenticated (`AuthGate`) + Member | View stack analytics, license compatibility, saved items, team sharing, and export PDF briefings |
| `/settings/` | Authenticated (`AuthGate`) | View account profile and select 1 to 6 tracked technology interests |

### User Workflow
1. **Register & Sign In**: Create an account at `/register/`, confirm your email if confirmation is enabled, and sign in at `/login/`.
2. **Choose Interests (`/settings/`)**: Pick 1 to 6 interests (`react`, `javascript`, `typescript`, `python`, `ai`, `cloud`, `cybersecurity`, `devops`, `rust`). These shape your dashboard feed, GitHub explorer defaults, and Contribution Radar.
3. **Read News & Find Issues (`/dashboard/`)**:
   - Filter curated articles by **For you / Saved articles**, technology tag, publisher (`DEV Community` / `Hacker News`), or search keywords.
   - Bookmark articles locally or save them into any editable Project Stack.
   - Use **Contribution Radar** to find open GitHub `good first issue` issues filtered by your preferred programming languages.
4. **Explore GitHub Repositories (`/explore/`)**:
   - Search repositories with qualifiers for primary language, SPDX license (`mit`, `apache-2.0`, `gpl-3.0`, `bsd-3-clause`, `mpl-2.0`), minimum stars (`100+`, `1000+`, `10000+`), and sort order (`best-match`, `stars`, `updated`).
   - Each repository shows a **0–100 Health Score** (`Thriving` >= 70, `Maintenance Mode` 40–69, `High Risk` < 40) computed heuristically in [src/utils/healthScore.js](src/utils/healthScore.js) from push recency, stars, open-issue ratio, license presence, and archive status.
5. **Collaborate in Project Stacks (`/stacks/` & `/stacks/detail/?id=<uuid>`)**:
   - Create a stack and save repositories/articles from `/explore/`, `/dashboard/`, or by entering `owner/repository` / article URLs in **Add to this stack**.
   - Inspect **Stars vs. open issues** and **Languages by repository** charts (`Recharts`), plus **License compatibility** warnings ([src/utils/licenseChecker.js](src/utils/licenseChecker.js)).
   - Share stacks with registered DevPulse users by email as **Viewer** (read + export) or **Editor** (add/remove items); **Owners** can also rename, delete, and manage members.
   - Click **Export briefing PDF** ([src/services/pdfExportService.js](src/services/pdfExportService.js)) to download a formatted A4 technical briefing (`jsPDF` + `jspdf-autotable`), even when offline using cached stack snapshots.

---

## APIs & External Integrations

All external HTTP calls go through [src/services/http.js](src/services/http.js), which applies a 16-second `AbortController` timeout and standardized rate-limit/timeout error handling.

### 1. GitHub REST API ([src/services/githubApi.js](src/services/githubApi.js))
Uses `Accept: application/vnd.github+json` and `X-GitHub-Api-Version: 2022-11-28` (unauthenticated public requests):
- **Repository Search**: `GET https://api.github.com/search/repositories?q=...&per_page=18` (builds `language:`, `license:`, and `stars:>=` qualifiers plus optional `sort` & `order=desc`).
- **Contribution Radar Issues**: `GET https://api.github.com/search/issues?q=label:"good first issue" state:open is:issue language:<lang>&sort=updated&order=desc&per_page=6` (queries up to 2 languages in parallel via `Promise.allSettled` and deduplicates up to 8 issues).
- **Direct Repository Lookup**: `GET https://api.github.com/repos/{owner}/{repo}` (used by `StackQuickAdd` after validating `owner/repository` format).
- **Rate Limits & Fallback**: If GitHub returns `403` or `429`, the UI surfaces a clear rate-limit error and falls back to cached IndexedDB results when available (`useOfflineCache`).

### 2. Tech News APIs ([src/services/newsApi.js](src/services/newsApi.js))
Queries up to 6 user topics in parallel (`Promise.allSettled`), deduplicates by URL, and sorts newest-first (up to 24 articles):
- **DEV Community API**: `GET https://dev.to/api/articles?tag=<topic>&per_page=7`
- **Hacker News Algolia API**: `GET https://hn.algolia.com/api/v1/search?query=<topic>&tags=story&hitsPerPage=7`

### 3. Supabase Auth, PostgREST & RPCs ([src/lib/supabaseClient.js](src/lib/supabaseClient.js), [src/services/stackService.js](src/services/stackService.js))
- **Authentication (`supabase.auth`)**: `signUp`, `signInWithPassword`, `resetPasswordForEmail`, `updateUser`, `signOut`, `getSession`, and `onAuthStateChange`.
- **Database Tables (PostgreSQL + RLS)**:
  - `public.profiles` (`id`, `display_name`, `topic_preferences`) — auto-created by `on_auth_user_created` trigger.
  - `public.stacks` (`id`, `owner_id`, `name`, `description`) — auto-adds creator as `owner` via `on_stack_created` trigger.
  - `public.stack_members` (`stack_id`, `user_id`, `role`: `'owner' | 'editor' | 'viewer'`).
  - `public.saved_items` (`id`, `stack_id`, `item_type`: `'repo' | 'article'`, `item_key`, `payload` `jsonb`, `added_by`).
- **Database RPCs (`SECURITY INVOKER` wrappers over `private.*` functions)**:
  - `share_stack(p_stack_id, p_email, p_role)`
  - `remove_stack_member(p_stack_id, p_user_id)`
  - `list_stack_members(p_stack_id)`

### 4. Browser Storage & Service Worker
- **IndexedDB (`Dexie` database `devpulse-cache`)**: Stores `cachedRepos`, `cachedNews`, and `offlineStacks` ([src/lib/db.js](src/lib/db.js)).
- **`localStorage`**: Stores `devpulse:bookmarks:<userId>` and `devpulse:topics:<userId>`.
- **Service Worker ([public/sw.js](public/sw.js))**: Registered in production (`import.meta.env.PROD`) inside [src/main.jsx](src/main.jsx). Uses network-first navigation with `/index.html` offline fallback and stale-while-revalidate for same-origin static assets (cross-origin API requests pass straight through).

---

## Project Structure

```text
DevPulse/
├── index.html                  # Root SPA HTML document + PWA manifest link
├── public/
│   ├── favicon.svg             # App icon
│   ├── manifest.webmanifest    # PWA manifest
│   └── sw.js                   # Production Service Worker
├── src/
│   ├── main.jsx                # React root mount + Service Worker registration
│   ├── App.jsx                 # BrowserRouter, lazy routes, Suspense fallback, AuthGate
│   ├── pages/                  # LandingPage, RegisterPage, LoginPage, PasswordResetPage,
│   │                           # Dashboard, ExploreRepos, ProjectStacks, StackDetail, SettingsPage, NotFoundPage
│   ├── components/
│   │   ├── auth/               # AuthShell, AuthGate
│   │   ├── dashboard/          # FeedFilters, NewsCard, RepoCard, IssueRadar
│   │   ├── landing/            # HealthPreview, FeatureGrid, Workflow, FAQ
│   │   ├── layout/             # AppLayout, Navbar
│   │   ├── stacks/             # StackCharts, StackEditor, StackItems, StackQuickAdd, LicensePanel, MembersPanel
│   │   └── ui/                 # HealthBadge, Link, SaveToStack, SectionHeading, StateNotice
│   ├── contexts/               # AuthContext (session, profile display name, topic preferences)
│   ├── hooks/                  # useAuth, useBookmarks, useOfflineCache, useOnlineStatus, useStacks
│   ├── lib/                    # supabaseClient.js, db.js (Dexie IndexedDB)
│   ├── services/               # githubApi.js, newsApi.js, stackService.js, pdfExportService.js, http.js
│   ├── utils/                  # healthScore.js, licenseChecker.js, format.js
│   └── index.css               # Tailwind CSS v4 theme & component utility classes
├── supabase/
│   └── migrations/
│       ├── 001_devpulse.sql            # Core schema, triggers, private helpers, RPCs, RLS
│       ├── 002_devpulse_profiles.sql   # Profile display_name column and trigger update
│       └── 003_fix_stack_read_rls.sql  # Allows stack owners to read rows during INSERT ... RETURNING
├── tests/
│   ├── site-structure.test.js  # Verifies SPA routing, AuthGate, PWA files, and registration form
│   └── utilities.test.js       # Unit tests for healthScore and licenseChecker
├── .env.example                # Environment variable template
├── vite.config.js              # Vite configuration
└── package.json
```

---

## Local Installation & Setup

### 1. Prerequisites
- **Node.js** `20.19+` (Node.js `22` recommended)
- **npm** or **pnpm**
- A **Supabase** project

### 2. Install Dependencies
```bash
cd DevPulse
npm install
# or: pnpm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` (or `.env.local`) inside `DevPulse/`:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

> **Important:**
> - Set `VITE_SUPABASE_URL` to your **base project URL** (`https://YOUR_PROJECT_REF.supabase.co`) — do **not** include `/rest/v1/`.
> - Use only your **public anon or publishable key**. Never put a `service_role` or secret key in any `VITE_` variable.
> - `.env` and `.env.local` are ignored by `.gitignore`.

### 4. Set Up the Supabase Database
In **Supabase Dashboard → SQL Editor**, execute the three migration files **in order**:
1. `supabase/migrations/001_devpulse.sql`
2. `supabase/migrations/002_devpulse_profiles.sql`
3. `supabase/migrations/003_fix_stack_read_rls.sql`

### 5. Configure Supabase Authentication
1. Under **Authentication → Providers**, enable **Email** sign-in.
2. Under **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` for local dev (or `https://devvplus.vercel.app` for production).
   - Add **Redirect URLs** for both local and production environments:
     ```text
     http://localhost:5173/login/
     http://localhost:5173/reset-password/
     https://devvplus.vercel.app/login/
     https://devvplus.vercel.app/reset-password/
     ```
3. Configure custom SMTP in Supabase for production emails, or toggle **Confirm email** off under **Authentication → Providers → Email** for fast local testing.

### 6. Run Locally
```bash
npm run dev
```
Open `http://localhost:5173/` in your browser.

---

## Scripts & Testing

Run from inside `DevPulse/`:

| Script | Command | Purpose |
| --- | --- | --- |
| Dev server | `npm run dev` | Start Vite development server on port `5173` (`--host 0.0.0.0`) |
| Production build | `npm run build` | Build optimized SPA + PWA assets into `dist/` |
| Preview build | `npm run preview` | Serve `dist/` locally (with Service Worker active) |
| Run tests | `npm test` | Execute `node --test tests/*.test.js` |

---

## Production Deployment (Vercel)

Live URL: **[https://devvplus.vercel.app/](https://devvplus.vercel.app/)**

When deploying to Vercel (or any static SPA host):
1. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the project's Environment Variables.
2. Build command: `npm run build` · Output directory: `dist`.
3. Configure **SPA fallback rewrites** so direct visits or browser refreshes on routes like `/dashboard/` or `/stacks/detail/` serve `/index.html` (for example, via a `vercel.json` rewrite from `/(.*)` to `/index.html`).
4. Ensure `https://devvplus.vercel.app/login/` and `https://devvplus.vercel.app/reset-password/` are listed in **Supabase → Authentication → URL Configuration**.

---

## Disclaimers

- Repository health scores (`0–100`) are heuristic indicators, not security audits.
- License compatibility checks flag common SPDX combinations for manual review and do not constitute legal advice.
