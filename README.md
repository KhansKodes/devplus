# DevPulse

DevPulse is a **React single-page Progressive Web Application (PWA)** for discovering open-source GitHub repositories, evaluating repository health and license compatibility, following personalized tech news, finding beginner-friendly issues to contribute to, and organizing research into shareable **Project Stacks**.

It uses **React Router (`react-router-dom`)** for client-side navigation, **`React.lazy` + `Suspense`** for route- and chart-level code splitting, **Context API** (`AuthContext`) for global session and preference state, **Dexie (IndexedDB)** + **`localStorage`** for client-side data caching, and a **Service Worker (`public/sw.js`)** for offline app-shell availability.

---

## What's Inside the Project

### Core Features

- **Landing & Interactive Demo (`/`)**: Product overview, feature breakdown, workflow, FAQ, and an interactive **Live Health Analyzer** preview where visitors can test how repository freshness, stars, issues, and licenses affect the 0–100 health score.
- **Authentication (`/register/`, `/login/`, `/reset-password/`)**:
  - Account registration with full name, email, password, and password confirmation.
  - Email/password sign-in and password-reset recovery emails via Supabase Auth.
  - All private routes are protected by `AuthGate` via React Router nested routes and enforced on the backend by **Supabase PostgreSQL Row-Level Security (RLS)**.
- **Developer Dashboard (`/dashboard/`)**:
  - Personalized tech news briefing pulled from **DEV Community** and **Hacker News (Algolia)** based on your selected topics.
  - Filter articles by tab (Latest / Bookmarked), topic, source, or keyword search, and bookmark articles locally.
  - **Contribution Radar** surfacing open GitHub `good first issue` opportunities matched to your interests.
- **GitHub Explorer (`/explore/`)**:
  - Live public GitHub repository search with filters for primary language, open-source license, minimum stars, and sort order (`best-match`, `stars`, `updated`), plus quick topic chips.
  - Displays a 0–100 heuristic health score badge on each repository and lets you save repositories directly into a Project Stack.
- **Project Stacks (`/stacks/` & `/stacks/detail/?id=<uuid>`)**:
  - Create, rename, update, and delete curated collections of GitHub repositories and tech articles.
  - Quick-add any GitHub repository by `owner/repository`.
  - Lazy-loaded **Recharts** visualizations (`StackCharts`) comparing stars, open issues, and language distribution.
  - Automated **License Compatibility Review** flagging missing/unknown SPDX licenses and mixed copyleft/permissive licenses.
  - **Role-based collaboration** (`owner`, `editor`, `viewer`) via Supabase RPCs (`share_stack`, `remove_stack_member`, `list_stack_members`) and RLS.
  - **PDF Technical Evaluation Briefing** export using `jsPDF` and `jspdf-autotable` (works online or from cached offline stack snapshots).
- **Settings (`/settings/`)**: View your authenticated profile details and choose 1 to 6 technology interests (`react`, `javascript`, `typescript`, `python`, `ai`, `cloud`, `cybersecurity`, `devops`, `rust`) stored in `public.profiles`.
- **Offline & PWA Support**:
  - **Service Worker (`public/sw.js`)** + **Web App Manifest (`public/manifest.webmanifest`)** cache the production app shell and static assets for offline navigation.
  - **Dexie (IndexedDB)** caches fetched repositories, news feeds, and user-scoped stack snapshots, and `localStorage` stores bookmarks and topic fallback preferences.

---

## Routes

| Route | Page | Access |
| --- | --- | --- |
| `/` | Landing page, interactive health demo, features, workflow, FAQ | Public |
| `/register/` | Account registration (name, email, password, confirm password) | Public |
| `/login/` | Email + password sign-in and password-reset request | Public |
| `/reset-password/` | Set a new password from a valid recovery session | Recovery session |
| `/dashboard/` | Personalized tech news feed, bookmarks, and Contribution Radar | Authenticated (`AuthGate`) |
| `/explore/` | GitHub repository search with language, license, star, and sort filters | Authenticated (`AuthGate`) |
| `/stacks/` | Create and manage Project Stacks | Authenticated (`AuthGate`) |
| `/stacks/detail/?id=<uuid>` | Stack charts, license check, items, member management, PDF export | Authenticated (`AuthGate`) + stack member |
| `/settings/` | Account info and up to 6 tracked technology interests | Authenticated (`AuthGate`) |

---

## Tech Stack

- **Frontend**: React 19, React Router DOM 7, Vite 7, Tailwind CSS v4, Lucide Icons (`lucide-react`)
- **Performance**: `React.lazy` + `Suspense` route & chart splitting, `React.memo`, `useMemo`, `useCallback`
- **Backend / Auth / Database**: Supabase (`@supabase/supabase-js`), PostgreSQL with Row-Level Security & private schema RPCs
- **Data & APIs**: GitHub REST Search/Repo APIs, DEV Community API, Hacker News Algolia API
- **Offline / PWA / Visualization**: Service Worker (`public/sw.js`), Web App Manifest, Dexie (IndexedDB), Recharts, jsPDF + `jspdf-autotable`
- **Testing**: Node.js built-in test runner (`node --test`)

---

## Project Structure

```text
DevPulse/
├── index.html                  # Root SPA HTML document
├── public/
│   ├── favicon.svg             # App icon
│   ├── manifest.webmanifest    # PWA manifest
│   └── sw.js                   # Production Service Worker for offline shell & asset caching
├── src/
│   ├── main.jsx                # React root mount & Service Worker registration
│   ├── App.jsx                 # BrowserRouter, lazy routes, Suspense fallback, AuthGate
│   ├── pages/                  # Route pages (Landing, Dashboard, Explore, Stacks, Settings, Auth, NotFound)
│   ├── components/
│   │   ├── auth/               # AuthShell and AuthGate route guard
│   │   ├── dashboard/          # FeedFilters, NewsCard, RepoCard, IssueRadar
│   │   ├── landing/            # HealthPreview, FeatureGrid, Workflow, FAQ
│   │   ├── layout/             # AppLayout and Navbar
│   │   ├── stacks/             # StackCharts, StackEditor, StackItems, StackQuickAdd, LicensePanel, MembersPanel
│   │   └── ui/                 # HealthBadge, Link, SaveToStack, SectionHeading, StateNotice
│   ├── contexts/               # AuthContext (session, profile display name, topic preferences)
│   ├── hooks/                  # useAuth, useBookmarks, useOfflineCache, useStacks
│   ├── lib/                    # supabaseClient.js and Dexie db.js schema
│   ├── services/               # githubApi.js, newsApi.js, stackService.js, pdfExportService.js, http.js
│   ├── utils/                  # healthScore.js, licenseChecker.js, format.js
│   └── index.css               # Tailwind v4 theme and component utility classes
├── supabase/
│   └── migrations/
│       ├── 001_devpulse.sql            # Core schema, triggers, private helpers, RPCs, and RLS
│       ├── 002_devpulse_profiles.sql   # Profile display_name column and trigger update
│       └── 003_fix_stack_read_rls.sql  # Allows stack owners to read new rows during INSERT ... RETURNING
├── tests/
│   ├── site-structure.test.js  # Verifies SPA routing, AuthGate, PWA files, and registration validation
│   └── utilities.test.js       # Unit tests for health scoring and license compatibility checks
├── .env.example                # Environment variable template
├── vite.config.js              # Vite configuration
└── package.json
```

---

## Local Installation & Setup

### 1. Prerequisites

- **Node.js** `20.19+` (Node.js `22` recommended)
- **npm** or **pnpm**
- A **Supabase** project (free tier works)

### 2. Install Dependencies

```bash
cd DevPulse
npm install
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env` (or `.env.local`) inside `DevPulse/` and fill in your Supabase project **root URL** and **public anon/publishable key**:

```env
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLIC_ANON_OR_PUBLISHABLE_KEY
```

> **Important:**
> - Use your base project URL (`https://YOUR_PROJECT_REF.supabase.co`) — do **not** append `/rest/v1/`.
> - **Never** put a `service_role` or secret key in any `VITE_` variable because Vite embeds `VITE_` variables into client-side browser bundles.
> - `.env` and `.env.local` are already excluded in `.gitignore`.

### 4. Set Up the Supabase Database

Open your project in the **Supabase Dashboard → SQL Editor** and execute the migration scripts **in order**:

1. `supabase/migrations/001_devpulse.sql` — enums, `profiles`, `stacks`, `stack_members`, `saved_items`, triggers, private helpers, RPCs, and RLS policies.
2. `supabase/migrations/002_devpulse_profiles.sql` — adds `display_name` to `profiles` and updates the signup trigger.
3. `supabase/migrations/003_fix_stack_read_rls.sql` — updates `stack_read` RLS so `createStack` (`INSERT ... RETURNING`) succeeds before the `AFTER INSERT` trigger adds the owner row to `stack_members`.

### 5. Configure Supabase Authentication

1. In **Supabase → Authentication → Providers**, ensure **Email** sign-in is enabled.
2. In **Supabase → Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:5173` (or your production HTTPS origin).
   - Add these **Redirect URLs**:
     ```text
     http://localhost:5173/login/
     http://localhost:5173/reset-password/
     ```
     *(Use your production HTTPS URLs when deploying.)*
3. Configure an SMTP provider in Supabase for reliable signup verification and password-reset emails (or toggle **Confirm email** off under **Authentication → Providers → Email** during local testing).

### 6. Start the Development Server

```bash
npm run dev
```

Open `http://localhost:5173/` in your browser, register an account at `/register/`, confirm your email if enabled, and sign in at `/login/`.

---

## Available Scripts

Run these from inside `DevPulse/`:

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server on port `5173` (`--host 0.0.0.0`) |
| `npm run build` | Build the optimized SPA bundle + PWA assets into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally (with Service Worker active) |
| `npm test` | Run the test suite (`node --test tests/*.test.js`) |

---

## Production Build & Deployment

1. Ensure `.env` / `.env.local` contains your production `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Build the production bundle:
   ```bash
   npm run build
   ```
3. Deploy the entire `dist/` directory to a static host (Vercel, Netlify, Cloudflare Pages, etc.) with **SPA fallback routing enabled** (rewrite unknown paths to `/index.html` with status `200`) so direct refreshes on routes like `/dashboard/` or `/stacks/` resolve cleanly.
4. Serve over **HTTPS** (required for Service Workers) and add your production `/login/` and `/reset-password/` URLs to **Supabase → Authentication → URL Configuration**.

---

## Notes & Disclaimers

- **GitHub API Rate Limits**: Repository and issue searches use unauthenticated public GitHub REST API requests, which are subject to GitHub's unauthenticated rate limits.
- **Health Scores & License Warnings**: Repository health scores (0–100) are heuristic indicators based on freshness, stars, open issues, archived status, and license presence—not security audits. License-mix warnings highlight combinations that warrant review and do not constitute legal advice.
