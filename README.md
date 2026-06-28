# Tactful Lead Qualification Portal

An internal web application for capturing, scoring, and managing sales leads for Tactful AI.
Built as part of the Product Growth Manager technical task.

---

## Features

- **Authentication** — Email/password sign up, login, logout via Supabase Auth. All dashboard routes are protected.
- **Lead submission form** — 12-field structured form with client-side validation, character count on pain point, and 2-column desktop layout.
- **Automatic lead scoring** — Server-side scoring (0–100) based on company size, budget, urgency, industry fit, and interested module. Never trusted from the client.
- **Lead categorization** — Hot / Warm / Cold with color-coded badges.
- **AI-driven recommended action** — 6-condition logic that produces a plain-text next step per lead.
- **Dashboard with summary cards** — Total / Hot / Warm / Cold counts with skeleton loading.
- **Leads over time chart** — Line graph with 10 date range presets (Today → Last Year) plus custom date picker. Timezone-aware (Africa/Cairo).
- **Table filters** — Filter by category (All / Hot / Warm / Cold) and by status simultaneously.
- **Lead detail page** — Fully editable lead fields, status quick-select buttons, AI scoring section with progress bar, and activity log.
- **Activity log** — Log Phone Call / WhatsApp / Email activities with notes. Option to schedule the next activity with type, date/time, and notes.
- **Status management** — One-click status buttons (New → Contacted → Demo Scheduled → Not Qualified → Won → Lost).
- **Owner assignment** — Assign a lead to a named sales agent.
- **Slack notification** — Hot Leads (score ≥ 70) trigger a Block Kit Slack message with company, contact, score, pain point, and recommended action.
- **Tactful brand UI** — Real Tactful logo, `#0c646e` / `#1cb1bf` color palette, Inter font throughout.

---

## Tech Stack

| Layer | Technology | Reason |
|---|---|---|
| Frontend | React + Vite + Tailwind CSS | Fast build, utility-first styling |
| Backend | Node.js + Express | Simple REST API, wide ecosystem |
| Database & Auth | Supabase (PostgreSQL + Auth) | Free tier, built-in auth, RLS |
| Charts | Recharts | Lightweight, composable React chart library |
| Toasts | react-hot-toast | Zero-config, well-maintained |
| Integration | Slack Incoming Webhook | Real notification, no OAuth needed |

---

## Prerequisites

- Node.js v18 or higher
- npm v9 or higher
- A free Supabase account (https://supabase.com)
- A Slack workspace with permission to add apps (optional)

---

## Environment Setup

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_USERNAME/tactful-lead-portal.git
cd tactful-lead-portal

# 2. Copy the environment template
cp .env.example .env

# 3. Fill in the values (see table below)
```

| Variable | Where to find it |
|---|---|
| `SUPABASE_URL` | Supabase → Settings → API → Project URL |
| `SUPABASE_ANON_KEY` | Supabase → Settings → API → anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Settings → API → service_role key |
| `SLACK_WEBHOOK_URL` | Slack app → Incoming Webhooks → Webhook URL |
| `PORT` | Leave as `3001` |
| `VITE_SUPABASE_URL` | Same as `SUPABASE_URL` |
| `VITE_SUPABASE_ANON_KEY` | Same as `SUPABASE_ANON_KEY` |

> **Important:** Also create `client/.env` with the two `VITE_` variables. Vite reads env vars from the `client/` directory, not the monorepo root.

```
# client/.env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

---

## Supabase Setup

1. Create a new project at https://supabase.com
2. Go to **Authentication → Providers → Email** and enable Email/Password
3. Go to **SQL Editor** and run the full contents of `supabase/schema.sql`
4. Run the migration in `supabase/migration_001.sql` to add `phone`, `owner`, and the `activities` table

The schema creates:
- `leads` table with RLS — users can only access their own leads
- `activities` table with RLS — linked to leads, with type, notes, and optional next-activity scheduling

---

## Slack Setup (optional)

1. Go to https://api.slack.com/apps → **Create New App → From scratch**
2. Name: "Tactful Lead Alerts", select your workspace
3. Left sidebar → **Incoming Webhooks** → Toggle ON
4. "Add New Webhook to Workspace" → choose a channel (e.g. `#leads`) → Allow
5. Copy the Webhook URL → paste as `SLACK_WEBHOOK_URL` in `.env`

Slack messages are only sent for Hot Leads (score ≥ 70). If the webhook fails, the lead is still saved and a 201 is returned.

---

## Running Locally

```bash
# Install all dependencies (root + client + server)
npm run install:all

# Start both client and server concurrently
npm run dev

# Client:  http://localhost:5173
# Server:  http://localhost:3001
```

---

## Project Structure

```
tactful-lead-portal/
├── client/                        # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx         # Logo, nav links, user email, hamburger
│   │   │   ├── ProtectedRoute.jsx # Session guard with spinner
│   │   │   ├── TactfulLogo.jsx    # Embedded SVG logo
│   │   │   └── Toast.jsx          # (replaced by react-hot-toast)
│   │   ├── pages/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   ├── Dashboard.jsx      # Cards + chart + filters + table
│   │   │   ├── NewLead.jsx        # 12-field form
│   │   │   └── LeadDetail.jsx     # Editable fields + scoring + activities
│   │   └── lib/
│   │       └── supabaseClient.js
│   ├── .env                       # Vite env vars (gitignored)
│   └── .env.example
├── server/                        # Express backend
│   ├── index.js
│   ├── routes/
│   │   ├── leads.js               # CRUD + scoring + Slack
│   │   └── activities.js          # Activity log per lead
│   ├── middleware/
│   │   └── auth.js                # JWT verification via Supabase
│   └── utils/
│       ├── scoreLeads.js          # Scoring + recommended action logic
│       └── sendSlackNotification.js
├── supabase/
│   ├── schema.sql                 # Initial schema
│   └── migration_001.sql          # phone, owner, activities table
├── seed.js                        # Insert 10 test leads
├── .env                           # Server env vars (gitignored)
├── .env.example
└── README.md
```

---

## Claude Code Usage

### How Claude Code Was Used

Claude Code was the primary scaffolding and implementation tool for this entire project. All 7 epics were built by feeding Claude the structured user stories and acceptance criteria, then reviewing and correcting the output. Claude was most effective at generating consistent boilerplate across multiple files simultaneously — routes, components, SQL, and utilities in a single pass. It was least effective when business logic needed to exactly match a precise scoring table, and when environment/runtime assumptions (port numbers, file paths, module loading order) differed from the local setup.

### Prompts Used

1. *"Scaffold the full monorepo: root package.json with concurrently, /server with Express + dotenv + CORS + auth middleware + leads route, /client with Vite + React + Tailwind. Include .env.example with all required variables."*

2. *"Create the Supabase auth signup page per Story 2.1: confirm password field with match validation, min 8 chars, inline error messages, loading state on button, redirect to /dashboard if already logged in. If email confirmation is on, show a 'check your email' screen instead of redirecting."*

3. *"Rewrite scoreLeads.js with this exact scoring table — company size (500+=25, 201-500=20, 51-200=15, 11-50=8, 1-10=3), budget ($5000+/mo=25, $2000-5000=18, $500-2000=10, <$500=3), urgency (Immediate=25, Within 1 Month=18, Within 3 Months=10, Just Exploring=3), industry (Finance/Telecom=15, E-commerce/Retail=12, Hospitality=8, Other=5), Full Platform module +10 bonus. Clamp 0–100. Export calculateScore and getRecommendedAction separately."*

4. *"Build the dashboard with: 4 summary cards (Total/Hot/Warm/Cold) with skeleton loading, a Recharts line graph of leads per day with a dropdown for 10 date range presets plus a custom date picker, category filter tabs (All/Hot/Warm/Cold), status dropdown filter, and a responsive leads table."*

5. *"Create server/utils/sendSlackNotification.js using Block Kit format with header, fields section (company, contact, score, category), pain point section, recommended action section, and divider. Only call it for Hot Leads after a successful Supabase insert. If it succeeds update slack_notified=true. Never throw — Slack failure must not fail the lead creation."*

6. *"Redesign LeadDetail.jsx with: status quick-select buttons at the top, fully editable lead fields on the left with a Save Changes button that only appears when something changed, AI scoring section with large score number + color-coded progress bar + recommended action callout, and an activities panel on the right with Phone Call / WhatsApp / Email type tabs, notes textarea, optional next-activity scheduling section."*

7. *"Fetch the Tactful logo SVG from tactful.ai/logo-colour.svg and embed it as a React component. Apply the brand colors (#0c646e dark teal, #1cb1bf teal) across all buttons, links, active states, and the login page header."*

### What Claude Generated (used mostly as-is)

- `server/middleware/auth.js` — JWT token verification via Supabase
- `server/utils/sendSlackNotification.js` — Slack Block Kit message builder
- `supabase/schema.sql` — Full leads table with RLS policy
- `client/src/components/ProtectedRoute.jsx` — Session guard with loading spinner
- `client/src/components/TactfulLogo.jsx` — Embedded SVG from the live site
- `seed.js` — 10 realistic test leads across different categories and statuses
- All page layout skeletons (structure, routing, form fields, table columns)

### What Was Changed Manually

- **Scoring table values**: Claude's first version used incorrect point allocations (company size max 40 instead of 25, missing industry fit factor entirely). Had to correct every row to match the spec.
- **Slack trigger condition**: Initial implementation sent Slack notifications for all leads. Corrected to Hot Leads only (score ≥ 70).
- **Module-level Supabase client**: `auth.js` and `leads.js` created the Supabase client at import time, before dotenv had loaded. Fixed by moving client creation inside each function call.
- **Vite env vars**: Claude placed all env vars in the root `.env`. Vite requires a separate `client/.env` — this caused a white screen with "supabaseUrl is required" until fixed.
- **Port conflict**: Claude defaulted to port 5000, which macOS Control Center already owns. Changed server to 3001 and updated the Vite proxy config.
- **`PUT /api/leads/:id` missing**: The lead detail edit feature called a route that wasn't in the original scaffold. Added it with score recalculation.
- **Tailwind custom colors not generating**: `bg-tactful-dark` and similar classes weren't being picked up by JIT. Replaced with Tailwind arbitrary values (`bg-[#0c646e]`) and inline styles for the login/signup headers.
- **Cairo timezone**: Date range filters (Today, This Week, etc.) were using browser local time. Added `Africa/Cairo` timezone conversion using `Intl` API so "Today" matches Cairo time regardless of the reviewer's location.

### Where Claude Was Most Useful

- Generating consistent boilerplate across many files in one pass (server routes, React pages, SQL, utilities all at once)
- Repetitive-but-correct code: badge color maps, dropdown option lists, table column definitions, date range presets
- SQL schema generation from a table spec
- Structuring multi-file features with correct import/export wiring
- Writing the Slack Block Kit payload format correctly on the first try

### Where Claude Needed Correction

- Precise numerical business logic (scoring tables — always double-check the numbers)
- Environment variable loading order in Node.js ESM modules
- Port and file path assumptions that differ across local dev environments
- Tailwind JIT custom color class generation with `extend` config

---

## Product Decisions

- **Scoring is server-side only** — The client never sends or influences a score. This prevents manipulation and keeps the logic centralized and unit-testable.

- **Slack failure is non-blocking** — A failed webhook call logs to console but does not fail the lead creation. The API always returns 201. Losing a Slack notification is far better than losing a lead record.

- **RLS as the primary access control layer** — Supabase Row Level Security enforces data isolation at the database level. Even if a backend bug skips the `user_id` check, the database rejects the query. Defense in depth.

- **Service role key on backend only** — The frontend uses the anon key (subject to RLS). The service role key is used server-side only for operations that legitimately need to bypass RLS, such as updating `slack_notified` after a successful webhook send.

- **Score recalculates on lead update** — When a sales agent edits a lead's budget, urgency, or industry, the PUT route recalculates the score and recommended action server-side. The score always reflects current data, not just the original submission.

- **Activities as a separate table** — Activity logs (calls, WhatsApp, emails) are stored in a dedicated `activities` table linked to `leads`, not as a JSON column. This makes them queryable, auditable, and extensible (e.g. future reporting on activity volume per agent).

- **Owner as a free-text dropdown** — Assigned from a hardcoded list of agent names rather than a users table. Appropriate for a v1 internal tool; avoids the complexity of a full user management system before it's needed.

- **Separate `client/.env`** — Vite resolves env vars relative to its own root (`client/`), not the monorepo root. Both `.env` files are gitignored; only `.env.example` files are committed so no credentials are ever in version control.

- **`PATCH /api/leads/:id/status` separate from `PUT /api/leads/:id`** — Status updates are a distinct, frequent action from full lead edits. A dedicated PATCH endpoint makes the intent explicit, avoids sending the full lead payload on every status click, and allows the backend to apply different validation rules per operation type.
