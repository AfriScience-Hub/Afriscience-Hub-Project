# AfriScience Hub

A Next.js platform for a pan-African science, technology, innovation, and ecosystem-discovery network. Browse institutions, scientists, Afro-Innovations, specialist centers, competitions, awards, and voting — plus full user and admin dashboards for listing management, messaging, verification and invoice settlement.

The project is now partially API-backed. Scientist/technologist listings, Afro-Innovation visitor listings, authentication, profiles, wallets, messaging, user management and the scientist invoice ledger consume live backend endpoints, while several other modules still use local mock data.

**Last updated:** November 2026

## Tech Stack

| Technology | Purpose |
|---|---|
| **Next.js 16** | App Router framework |
| **React 18/19** | UI framework |
| **TypeScript 6** | Type safety |
| **Tailwind CSS v4** | Utility-first styling |
| **shadcn/ui** (Radix-based) | Accessible component primitives |
| **Lucide React** | Icon library |
| **Recharts** | Dashboard charts |
| **React Hook Form** | Form state management |
| **Leaflet** | Map rendering |

## Quick Start

```bash
npm install
npm run dev        # → http://localhost:3000
npx tsc --noEmit   # Type check
npm run lint       # Lint (use npm.cmd on Windows if PS policy blocks npm)
npm run build      # Production build
```

## Environment

```env
NEXT_PUBLIC_API_URL=/api/proxy
```

The API is proxied through the Next.js app (`next.config.ts` → `/api/proxy/:path*`) so the backend's HttpOnly refresh cookie stays first-party. This is required for reliable token refresh; direct cross-origin usage can cause browsers to drop the refresh cookie and force repeated logins.

Authentication uses short-lived access tokens with automatic refresh. A `401`/token error triggers one refresh-and-retry before the affected scope is cleared; user and admin sessions are stored and cleared independently.

## Routes

| Route | Description |
|---|---|
| `/` | Landing page with hero, categories, featured sections |
| `/about` | Mission, values, team, services |
| `/contact` | Contact form and information |
| `/competitions` | Browse current competitions (Afri-Anime, Afri-Presentations, Afri-Memes, Afri-MySpace) |
| `/competitions/[id]` | Competition detail with apply flow |
| `/competitions/[id]/apply` | Multi-step application form |
| `/competitions/[id]/submission` | Post-application media upload |
| `/competitions/pastcompetition` | Browse past competition finalists |
| `/voting` | Live voting dashboard with persistent votes |
| `/awards` | Browse awards and fellowships with certificate preview |
| `/innovations` | Afro-Innovations directory with advanced filtering |
| `/innovations/[id]` | Innovation detail page |
| `/institutes` | Institutions directory |
| `/institutes/[id]` | Institution detail (overview, academics, gallery, etc.) |
| `/scientists` | Scientists and technologists directory |
| `/scientists/[id]` | Scientist detail page |
| `/specialist-centers` | Specialist centers directory |
| `/specialist-centers/[id]` | Center detail page |
| `/impact` | Impact stories directory |
| `/impact/[id]` | Impact story detail with timeline and gallery |
| `/impact/apply` | Apply for impact support |
| `/faq` | Searchable FAQ |
| `/support` | Support hub |
| `/support/donate` | Donation flow |
| `/support/sponsor` | Sponsor landing page with tiers, benefits, corporate CTA |
| `/support/sponsor/all` | Filterable sponsor directory (industry, status, country) |
| `/support/sponsor/apply` | Multi-section sponsorship application form with tier pre-selection |
| `/support/sponsor/[id]` | Sponsor detail page (about, catalog by industry, licenses, awards, media, map) |
| `/support/volunteer` | Volunteer opportunities |
| `/login` | Login UI |
| `/signup` | Signup UI |
| `/profile` | User profile |
| `/privacy-policy` | Privacy policy |
| `/terms-of-service` | Terms of service |
| `/cookie-policy` | Cookie policy |

### Dashboard Routes

| Route | Description |
|---|---|
| `/dashboard/overview` | Stats and recent activity |
| `/dashboard/my-profile` | Profile editing (personal, professional, education, etc.) |
| `/dashboard/my-listings` | CRUD for user's submitted listings |
| `/dashboard/submissions` | Submitted listings and review status |
| `/dashboard/upload-new-listing` | Multi-type listing upload (scientist/technologist and Afro-Innovation forms are API-connected) |
| `/dashboard/my-services` | Service offerings |
| `/dashboard/messages` | Combined innovation and scientist conversation inbox |
| `/dashboard/invoices` | Invoice tracking and listing interest |
| `/dashboard/payout` | Payout summary |
| `/dashboard/notifications` | Notification center |
| `/dashboard/reviews` | Reviews and ratings |
| `/dashboard/verification-status` | Verification tracking |
| `/dashboard/settings` | Account settings |
| `/dashboard/donations` | Donation history |
| `/dashboard/archive` | Archived items |
| `/dashboard/awards` | User's awards |

### Admin Routes

| Route | Description |
|---|---|
| `/admin/login` | Admin login portal |
| `/admin/forgot-password` | Admin password reset |
| `/admin/dashboard` | Admin dashboard overview with stats, alerts, quick actions, and charts |
| `/admin/user-management` | All users list |
| `/admin/user-management/admin-management` | Admin account management |
| `/admin/user-management/roles-permissions` | Role definitions and permission matrix |
| `/admin/user-management/activity-logs` | Admin action audit trail |
| `/admin/categories/institutes` | Institute management |
| `/admin/categories/scientists-technologies` | Scientist overview with live stats, charts and workflow lists |
| `/admin/categories/scientists-technologies/all` | Live and adjusted scientist listings |
| `/admin/categories/scientists-technologies/submissions` | Scientist review queue |
| `/admin/categories/scientists-technologies/create` | Admin scientist listing form |
| `/admin/categories/scientists-technologies/manage-options` | Fields, professions, degrees, services and pricing CRUD |
| `/admin/categories/scientists-technologies/messages` | Scientist conversations |
| `/admin/categories/scientists-technologies/invoice-ledger` | Scientist invoice ledger, settlement and fee settings |
| `/admin/categories/special-centres` | Specialist centres |
| `/admin/categories/afro-innovations` | Afro-Innovation admin listings and review actions |
| `/admin/categories/afro-innovations/manage-options` | Afro-Innovation option management |
| `/admin/categories/competitions` | Competition management |
| `/admin/categories/voting` | Live voting monitor |
| `/admin/categories/awards` | Awards and fellowships |
| `/admin/categories/impact-stories` | Impact stories |
| `/admin/approvals` | Pending approvals queue |
| `/admin/verification-centre` | Profile verification |
| `/admin/invoices` | Invoice tracking |
| `/admin/notifications` | System notifications |
| `/admin/volunteers` | Volunteer applications |
| `/admin/reports-analytics` | Analytics and reports |
| `/admin/system-settings` | Platform configuration |
| `/admin/help-support` | Help documentation |

## Competition Types

- **Afri – Anime** (18+) — Anime-themed competition
- **Afri – Presentations** — 6 categories: Lower Primary, Upper Primary, Junior Secondary, Senior Secondary, Undergraduates, Graduates
- **Afri – Memes** (18+) — Meme creation competition
- **Afri – MySpace** (18+) — Personal space design competition

## Key Features

- **Authentication** — User and admin login, signup, email verification, Google sign-in, token refresh, scoped session storage and route guards
- **Scientist & technologist module** — Public directory and detail API, listing create/edit/submit/upgrade flow, contact details (phone, e-mail, website), public messaging, admin review, verification, adjusted-listing publishing, manage-options CRUD and invoice settlement
- **Afro-Innovation module** — Visitor listing API, innovation detail pages, user listing submission API, admin approval/rejection/verification actions and option management
- **Messaging** — Innovation and scientist conversations for users and admins, including chat history, two-way replies and read state
- **Invoice ledger** — Scientist payment attempts, global commission/tax/processing-fee settings, row action menu and settlement using the API-provided reference ID plus an admin note
- **Admin scientist analytics** — Overview cards, field/degree/country breakdowns, registration trend and workflow lists derived from admin endpoints where available
- **Homepage ecosystem sections** — Educational institutes, trending innovations, scientists/technologists and specialist centers use the same card components as their public listing pages
- **Advertisement section** — Stationary sponsor CTA panel plus an auto-rotating sponsor slider with logo, motto, address, contact details, description, catalog images and sponsor links
- **Sponsor module** — Landing page with tier pricing, tier pre-selection on the application form, industry/catalog management, licenses and awards
- **Competition flows** — Competition detail, application, submission and media upload flows; admin competition creation is API-connected
- **Live voting** — Real-time voting UI with localStorage persistence and one-vote-per-category enforcement
- **Dashboard listing forms** — Multiple category-specific forms; scientist and Afro-Innovation submissions persist through the API
- **Shared UI library** — 40+ Radix-based components and reusable dashboard/admin primitives

## Current Progress

### API-connected
- Authentication, access-token refresh and scoped user/admin sessions
- User profile and wallet
- Scientist public listings, details, listing forms, public/admin conversations, admin workflows, options, invoices and settlement
- Afro-Innovation visitor listings, user submission, admin review actions and options
- Admin user management and volunteer applications
- Innovation and scientist message threads

### Still using mock/local data
- Educational institute detail content
- Specialist center detail content
- Awards and past competition content
- Impact stories and some application flows
- Sponsor catalog and detail content
- Competition application/submission persistence
- Some admin dashboard and analytics cards without matching endpoints

### Verification
- `npx tsc --noEmit` passes.
- Endpoint testing has been completed for scientist public/admin flows, manage options, verification/unverification and invoice settlement.
- Production builds should be run after restarting the dev server (Next.js build lock can block a parallel build).

## Documentation

- `PROJECT_DOCUMENTATION.md` — Full architectural reference
- `SKILL.md` — Workflow and review checklist
- `AGENTS.md` — Agent rules (Next.js version warnings, code limits)
- `ATTRIBUTIONS.md` — Third-party attributions
