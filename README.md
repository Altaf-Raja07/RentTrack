# RentTrack

RentTrack is a PG (Paying Guest) rent management app for small PG owners. It replaces notebooks and spreadsheets with one simple workspace to manage residents, track monthly rent, record payments, follow up on overdue dues and send WhatsApp reminders.

> **Project status:** Task 1 of 8 complete — application foundation and responsive dashboard UI. The dashboard shows **clearly labelled demo data**; the other modules (Residents, Rent & Payments, Reminders, Reports, Settings) currently show honest "in development" previews. **No resident, rent or payment data is connected yet.**

## Tech stack

| Layer      | Choice                                             |
| ---------- | -------------------------------------------------- |
| Framework  | Next.js 16 (App Router, Cache Components)          |
| Language   | TypeScript (strict)                                |
| Styling    | Tailwind CSS v4 (`@tailwindcss/turbopack`)         |
| Icons      | Lucide React                                       |
| Charts     | Recharts                                           |
| Utilities  | clsx + tailwind-merge                              |
| Fonts      | Geist Sans / Geist Mono via `next/font`            |
| Data       | Supabase — _planned (Task 5)_                      |

## Getting started

Requires Node.js **20.9 or newer** (developed on Node 26).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — you will be redirected to `/dashboard`.

### Scripts

| Command             | Purpose                                  |
| ------------------- | ---------------------------------------- |
| `npm run dev`       | Start the development server             |
| `npm run build`     | Create a production build                |
| `npm run start`     | Serve the production build               |
| `npm run lint`      | Run ESLint (Next.js core-web-vitals)     |
| `npm run typecheck` | Run the TypeScript compiler with no emit |

### Environment variables

No environment variables are required yet. When Supabase is integrated (Task 5), placeholders will be documented in `.env.example`. Never commit `.env` or `.env.local` — both are ignored by Git.

## Routes

| Route         | Status                                                                 |
| ------------- | ---------------------------------------------------------------------- |
| `/`           | Redirects to `/dashboard`                                              |
| `/dashboard`  | Overview: KPI cards, monthly collection chart, upcoming rent and recent payments (demo data) |
| `/residents`  | Resident management preview — in development                           |
| `/payments`   | Rent & Payments preview — in development                               |
| `/reminders`  | WhatsApp reminders preview — in development                            |
| `/reports`    | Reports preview — in development                                       |
| `/settings`   | Settings preview — in development                                      |

Every sidebar and header link resolves to a real page; there are no dead buttons or placeholder `#` links.

## Demo data

The dashboard is a front-end preview only. Every figure on it comes from `src/lib/demo-data.ts` and is fictional (all amounts in Indian rupees, residents are made up). So it can never be mistaken for live records, the sample data is labelled in several places:

- An amber **"Demo data"** notice at the top of the dashboard
- A **"Demo data"** badge in the header (hidden on narrow phones, where space is tight)
- A **"Demo"** badge on each dashboard section (Monthly collection, Upcoming rent due, Recent payments)
- A **"Demo preview"** card in the sidebar footer and mobile drawer
- A **"Demo"** badge and per-item "Demo" timestamps in the notifications popover

The header bell opens sample notifications, and "Mark all as read" works locally for the preview (it resets on reload). The profile menu links to `/settings` and states that sign-in isn't enabled yet. Replacing `src/lib/demo-data.ts` with real queries is the natural next step once Supabase is integrated.

## Project structure

```text
src/
  app/
    (app)/                      # App-shell routes
      layout.tsx                # Wraps pages in the responsive AppShell
      error.tsx                 # Error boundary rendered inside the shell
      dashboard/page.tsx        # Demo dashboard: stats, chart, dues, payments
      residents/page.tsx        # "In development" previews
      payments/page.tsx
      reminders/page.tsx
      reports/page.tsx
      settings/page.tsx
    layout.tsx                  # Root layout: fonts, metadata, viewport
    page.tsx                    # "/" → redirects to /dashboard
    not-found.tsx               # Friendly 404 page
    globals.css                 # Tailwind import + RentTrack design tokens
    icon.svg                    # Brand favicon
  components/
    layout/                     # AppShell, Sidebar, NavigationItem, Header,
                                # NotificationMenu, ProfileMenu, Logo, SidebarFooter
    dashboard/                  # StatCard, CollectionChart, RecentPayments, UpcomingRent
    ui/                         # Button, Card, Badge, Input, Select, EmptyState, PageHeader
    ModulePlaceholder.tsx       # Honest "in development" preview for unbuilt modules
  hooks/
    useFocusTrap.ts             # Mobile drawer focus trap, Escape, scroll lock
    useDismissable.ts           # Popover dismissal on outside click / Escape
  lib/
    navigation.ts               # Single source of truth for nav sections/items
    demo-data.ts                # Clearly labelled sample dashboard data (demo only)
    format.ts                   # INR currency formatting + initials helpers
    utils.ts                    # cn() class name helper
  types/
    dashboard.ts                # TypeScript types for dashboard data
```

## Design system

Tokens live in `src/app/globals.css` under Tailwind v4's `@theme` and are available as normal utilities (for example `bg-canvas`, `text-ink`, `border-line`, `bg-brand-600`, `shadow-card`, `rounded-card`).

| Token             | Value                                             |
| ----------------- | ------------------------------------------------- |
| Primary (`brand`) | Emerald scale centered on `#059669` (`brand-600`) |
| Canvas            | `#F8FAFC`                                         |
| Surface           | `#FFFFFF`                                         |
| Border (`line`)   | `#E2E8F0`                                         |
| Text              | Slate — `ink` `#0F172A`, `ink-muted` `#475569`, `ink-subtle` `#64748B` |

Guidelines: white cards on the slate canvas, light-gray borders, emerald reserved for primary actions and active states, and subtle 150–220 ms transitions only where they aid understanding.

## Roadmap

- [x] **Task 1** — Project initialization, Git setup and responsive dashboard UI (demo data)
- [ ] **Task 2** — Dashboard implementation
- [ ] **Task 3** — Resident management
- [ ] **Task 4** — Rent and payment management
- [ ] **Task 5** — Supabase database integration
- [ ] **Task 6** — WhatsApp payment reminders
- [ ] **Task 7** — Reports and settings
- [ ] **Task 8** — Testing, optimization and deployment preparation
