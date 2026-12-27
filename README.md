# RentTrack

RentTrack is a PG (Paying Guest) rent management app for small PG owners. It replaces notebooks and spreadsheets with one simple workspace to manage residents, track monthly rent, record payments, follow up on overdue dues and send WhatsApp reminders.

> **Project status:** Task 4 of 8 complete — dynamic dashboard (Task 2), working **Resident Management** (Task 3) and **Rent & Payment Management** (Task 4) modules backed by one shared typed data layer, pure calculation modules, shared validation and server actions. Everything still runs on **clearly labelled demo data** stored in server memory; the remaining modules (Reminders, Reports, Settings) currently show honest "in development" previews. **No Supabase or real resident, rent or payment data is connected yet.**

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
| Data       | DEMO DATA via a swappable data-source interface; Supabase — _planned (Task 5)_ |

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

| Route             | Status                                                                 |
| ----------------- | ---------------------------------------------------------------------- |
| `/`               | Redirects to `/dashboard`                                              |
| `/dashboard`      | Overview: KPI cards, monthly collection chart, upcoming rent and recent payments for the selected month (demo data). Use the month picker or `?month=YYYY-MM`. |
| `/residents`      | Resident management: summary cards, search/filter/sort/pagination, add, edit, deactivate and safe delete (demo data). Controls live in `?q=`, `?status=`, `?sort=`, `?page=`. |
| `/residents/[id]` | Resident profile, room/rent details and rent & payment history derived from the dataset (honest empty state when none). |
| `/payments`       | Rent & payments: month selector, summary cards, monthly collection, payment activity, outstanding rent, rent obligations (search/status filter/sort/pagination), payment history, generate monthly rent, record payments (demo data). Controls live in `?month=`, `?q=`, `?status=`, `?sort=`, `?page=`. |
| `/reminders`      | WhatsApp reminders preview — in development                            |
| `/reports`        | Reports preview — in development                                       |
| `/settings`       | Settings preview — in development                                      |

Every sidebar and header link resolves to a real page; there are no dead buttons or placeholder `#` links.

## Demo data

The dashboard is a front-end preview backed by a typed, replaceable data layer. Every figure on it comes from the fictional records in `src/lib/demo-data.ts` (all amounts in Indian rupees, residents are made up, and due-date statuses are calculated against a fixed as-of date of **25 Dec 2026**). So it can never be mistaken for live records, the sample data is labelled in several places:

- A **"Demo data"** notice at the top of the dashboard
- A **"Demo mode"** notice on the residents list and resident detail pages
- A **"Demo data"** notice on the Rent & Payments page explaining that rent obligations and payments are fictional and kept only in the demo server's memory
- A **"Demo data"** badge in the header (hidden on narrow phones, where space is tight)
- A **"Demo"** badge on each dashboard section (Monthly collection, Upcoming rent due, Recent payments)
- A **"Demo preview"** card in the sidebar footer and mobile drawer
- A **"Demo"** badge and per-item "Demo" timestamps in the notifications popover

### Dashboard data flow

1. **Records** — `src/lib/demo-data.ts` exports `demoRentDataset` (typed by `RentDataset` in `src/types/rent.ts`): 24 residents, monthly rent obligations from July to December 2026, and payment attempts (paid, pending, failed), plus the demo notifications. The dataset is marked `isDemo: true`.
2. **Data source** — `src/lib/dashboard-service.ts` defines the `DashboardDataSource` interface (`fetchRentDataset()`). `demoDashboardDataSource` is the active implementation and reads the shared in-memory demo store (`src/lib/demo-store.ts`), so dashboard figures reflect resident changes, generated rent obligations and recorded payments made on `/residents` and `/payments`. `getDashboardData(month?)` returns either a ready `DashboardSnapshot` or a recoverable error result. Integrating Supabase later means implementing this one interface and swapping the exported `dashboardDataSource` — the calculations, view model and UI stay unchanged.
3. **Calculations** — pure functions in `src/lib/dashboard-calculations.ts` derive everything for the selected month: KPI totals (residents, collected, pending, overdue), the six-month collection series, unpaid rent ordered by due date, and recent payments sorted newest first. All of them use the shared ledger in `src/lib/rent-ledger.ts`, so collected amounts count only settled (`paid`) payments, pending/overdue are outstanding balances split by due date, and the dashboard, residents, payments and reports views never disagree. Nothing is hardcoded in components.
4. **UI** — `src/app/(app)/dashboard/page.tsx` awaits `searchParams` inside `<Suspense>` and renders the month picker and every section from one snapshot. The month picker (`MonthSelector`) writes `?month=YYYY-MM` to the URL, so the selection is shareable and survives a reload; missing or unknown months fall back to the latest month with records. Months without rent records stay in the six-month chart as zero-value points with a "No rent recorded for this month" tooltip.
5. **Dates and statuses** — calendar dates are stored as `YYYY-MM-DD` / `YYYY-MM` strings and compared in UTC (`src/lib/date.ts`), so statuses never depend on the browser timezone. Upcoming rent is labelled **Overdue** (due date before the as-of date), **Due soon** (within 3 days) or **Upcoming** from `src/lib/rent-status.ts` — badges are never hand-assigned.
6. **States** — loading uses streamed skeletons (`loading.tsx` + `DashboardSkeleton`), an empty dataset renders honest zero/empty states instead of dead controls, and data-source failures show retryable alerts (`SectionError`) inside the page header/notice instead of crashing the route.

The header bell reads the same demo notification list. "Mark all as read" works locally for the preview (it resets on reload). The profile menu links to `/settings` and states that sign-in isn't enabled yet.

## Resident management

`/residents` is the first full management module. It uses the same demo dataset as the dashboard, so resident changes stay consistent across both views.

- **List** — summary cards (Total, Active, Inactive, Total Monthly Rent — active residents only), search by name, phone or room, occupancy filter with live counts, sort by name / joining date / rent, 10-per-page pagination, a desktop table and stacked mobile cards, plus honest loading, empty and no-match states. All controls are reflected in the URL and are keyboard accessible.
- **Add / Edit** — a modal form (bottom sheet on mobile) with required full name, Indian mobile phone, room number, monthly rent, security deposit and joining date, plus optional email and emergency contact. Validation is shared between client and server (`src/lib/resident-validation.ts`): 10-digit Indian mobile numbers are normalised to `+91XXXXXXXXXX`, amounts must be whole rupees, joining dates can't be after the demo's as-of date, emergency contact needs both a name and phone, and a room can't be assigned to two active residents at once. Edit pre-fills the current values and keeps rent obligations and payment history untouched. Errors are inline, focus moves to the first invalid field and a toast confirms success.
- **Details** — `/residents/[id]` shows contact details, room & occupancy, rent plan (rent, deposit, joining date), created/updated dates and rent history built strictly from existing obligations and payments (never invented). Residents without records show an honest "No rent history yet" state.
- **Deactivate / Delete** — moving out is a confirmation-gated **deactivation** that sets the resident to Inactive, records the moved-out date and keeps every rent obligation and payment. Inactive residents are excluded from active counts and the active monthly rent total. **Permanent deletion** is only offered when the resident has no rent or payment records (in the seeded demo data, all 24 residents have history, so only newly added, unbilled residents can be deleted); otherwise the UI explains that history is preserved.
- **Demo persistence caveat** — writes go through `src/lib/resident-repository.ts` into an in-process, in-memory demo store (`src/lib/demo-store.ts`) shared with the dashboard data source. Changes survive reloads and navigation while the server is running, but **reset to the seeded demo data on every server restart/deploy** and are not shared between devices or server instances. Swapping in Supabase later means implementing the repository interfaces — the service, calculations and UI stay unchanged.
- **Known limitations** — there is no reactivation flow yet (deactivated residents keep their history and can be viewed), and demo timestamps on edited records use the real current time while date labels such as the as-of date use the fixed demo date.

## Rent & payment management

`/payments` is the complete rent collection module. It extends the **same** shared demo store/dataset as the dashboard and residents — there is no second financial data store, and every view is derived from the shared ledger (`src/lib/rent-ledger.ts`).

- **Overview** — month selector (`?month=YYYY-MM`), summary cards for **Total Rent Billed**, **Rent Collected** (with collection rate and progress), **Pending Rent** and **Overdue Rent**, a monthly collection summary (rate, collected vs outstanding, paid/partially paid/pending/overdue counts), payment activity (paid / pending / failed attempt counts and totals), and an outstanding rent panel split into overdue vs not-yet-due. All figures are computed against the fixed demo as-of date (25 Dec 2026). A clear demo notice explains that records are fictional and reset on restart.
- **Rent obligations** — the seeded monthly bills for the selected month with Resident, Room, Billing Month, Rent Amount, Amount Paid, Outstanding, Due Date, Status and Actions (Record payment / Resident details). Search by resident or room (`?q=`), filter by payment status (`?status=`), sort by resident / due date / rent amount / outstanding (`?sort=`), paginate 10 per page (`?page=`), with honest empty/no-match states. A full table is shown from `2xl` up with stacked cards on laptop, tablet and mobile.
- **Payment history** — every recorded payment attempt for the selected month's obligations, newest first: Resident, Amount, Payment method, Date, Transaction reference, Status and optional notes. Paid, pending and failed attempts are all kept; attempts are never deleted when a payment succeeds. Table from `xl` up, cards below.
- **Generate monthly rent** — pick a billing month and review a server-built preview before confirming: number of obligations to create and total to bill, the exact resident/room/rent/due-date list, and a summary of skipped residents (already billed, inactive, joined later). Only **active** residents who joined on or before the month end are billed, using their **current** monthly rent; due date is the 5th of the month (set to the joining date when a resident joined after the 5th — no proration). Obligations are unique per resident + billing month: generating the same month twice keeps existing bills untouched and shows "nothing to generate". Existing historical obligations are never modified when a resident's rent or details change; generation is server-revalidated and never silently overwrites anything.
- **Record payment** — modal form with Resident, Rent obligation (billing month + live outstanding), Payment amount, Payment method (Cash, UPI, Bank Transfer, Other), Payment date, Payment status (Paid, Pending, Failed), optional Transaction reference and optional Notes. Supports partial payments and multiple payments per obligation. Client and server share the same validation (`src/lib/payment-validation.ts`): whole positive rupee amounts, no overpayment beyond live outstanding, valid date on/before the demo as-of date and not before the resident's joining date, reference/notes format and length limits. Errors are shown inline, focus moves to the first invalid field, submission is locked while saving to prevent duplicates and the server re-checks the live balance, so a stale dialog cannot overpay or double-record.
- **Exact money & financial integrity** — amounts are stored and summed as exact whole-rupee integers (`src/lib/money.ts`); no floating-point arithmetic is used for balances (only display percentages are rounded). Paid/Partially paid/Pending/Overdue status and outstanding balances are **derived** from recorded payments by the shared ledger, never stored twice. Rules enforced in the service/repository layer (not just the UI):
  - Only **Paid** payments reduce an obligation's outstanding balance; Pending and Failed attempts are kept for history but count as ₹0 collected. A UPI reference, screenshot or note never auto-marks a payment as paid.
  - A payment must reference an existing obligation belonging to the selected resident, be a positive whole-rupee amount and never exceed the live outstanding balance.
  - Partial payments accumulate; an obligation with any collected amount and a remaining balance is **Partially paid**; when outstanding reaches ₹0 it becomes **Paid**, and a fully paid obligation rejects any further payment/attempt (it cannot revert to Pending/Partially paid).
  - Overdue is derived from each obligation's due date compared with the demo as-of date (not stored), so clearing the balance immediately clears the overdue amount.
  - Obligations are unique per resident + billing month (also enforced in `src/lib/rent-repository.ts`); payments/residents referenced by financial records cannot be permanently deleted; deactivating a resident keeps all obligations and payment history visible on the resident detail and payments pages.
  - There is no advance-payment or credit-balance workflow: payments apply only up to the outstanding amount of an existing obligation.
- **Resident history** — the resident detail page shows the same accurate per-month rent records: original billed rent, total successfully collected, outstanding balance, derived status, and every individual payment attempt with date, amount, method, status, reference and notes. History remains after deactivation.
- **Persistence & limitations** — generated obligations and recorded payments go through `src/lib/rent-repository.ts` into the same in-process demo store as residents. They survive navigation/reloads while the server runs but **reset to the seeded demo data on server restart/deploy** and are not shared between devices or server instances. All amounts are whole rupees (no paise); there is no payment edit/void/refund flow, no resident reactivation, no auth/roles, and timestamps use the real clock while statuses use the fixed demo as-of date.

## Project structure

```text
src/
  app/
    (app)/                      # App-shell routes
      layout.tsx                # Wraps pages in the responsive AppShell
      error.tsx                 # Error boundary rendered inside the shell
      dashboard/
        page.tsx                # Streams month picker + dashboard from one snapshot
        loading.tsx             # Route-level skeleton while dashboard data loads
      residents/
        actions.ts              # Server actions: create, update, deactivate, delete
        page.tsx                # Resident list (URL-driven search/filter/sort/page)
        loading.tsx             # List skeleton
        [id]/
          page.tsx              # Resident details + rent history (per-request)
          loading.tsx           # Detail skeleton
      payments/
        actions.ts              # Server actions: preview/generate rent, record payment
        page.tsx                # Rent & Payments overview (per-request, URL-driven)
        loading.tsx             # Page skeleton
      reminders/page.tsx        # "In development" previews
      reports/page.tsx
      settings/page.tsx
    layout.tsx                  # Root layout: fonts, metadata, viewport
    page.tsx                    # "/" → redirects to /dashboard
    not-found.tsx               # Friendly 404 page
    globals.css                 # Tailwind import + RentTrack design tokens
    icon.svg                    # Brand favicon
  components/
    layout/                     # AppShell (with ToastProvider), Sidebar, NavigationItem,
                                # Header, NotificationMenu, ProfileMenu, Logo, SidebarFooter
    dashboard/                  # DashboardSections, StatCard, CollectionChart, UpcomingRent,
                                # RecentPayments, MonthSelector, DashboardSkeleton,
                                # DashboardErrorView, SectionError
    residents/                  # ResidentsView, ResidentsToolbar, ResidentsList, summary cards,
                                # ResidentFormDialog, ResidentConfirmDialog, ResidentDetail,
                                # ResidentDetailsActions, ResidentNotFound, badges, skeletons
    payments/                   # PaymentsView, summary cards, MonthlyCollectionSummary,
                                # PaymentActivityCard, OutstandingRentCard, ObligationsToolbar,
                                # ObligationsList, PaymentHistory, GenerateRentDialog,
                                # RecordPaymentDialog, PaymentsMonthSelector, demo notice, skeleton
    ui/                         # Button, Card, Badge, Input, Select, EmptyState, PageHeader,
                                # Modal, Toast
    ModulePlaceholder.tsx       # Honest "in development" preview for unbuilt modules
  hooks/
    useFocusTrap.ts             # Focus trap + Escape + scroll lock for modals and drawers
    useDismissable.ts           # Popover dismissal on outside click / Escape
  lib/
    dashboard-calculations.ts   # Pure KPI, chart, upcoming-rent and recent-payment calculations
    dashboard-service.ts        # Swappable dashboard data source + getDashboardData()
    demo-data.ts                # Clearly labelled DEMO DATA records (seed dataset)
    demo-store.ts               # In-memory demo store shared by residents + payments + dashboard
    money.ts                    # Exact whole-rupee parsing, validation and summation helpers
    rent-ledger.ts              # Shared settled-amount / outstanding / obligation-status rules
    rent-repository.ts          # Storage boundary for rent obligations + payments (swappable)
    payment-service.ts          # Payment overview, rent generation preview/commit, record payment
    payment-calculations.ts     # Pure overview, generation-preview and target calculations
    payment-validation.ts       # Shared client + server payment form validation
    payment-constants.ts        # Payment methods, payment + obligation statuses and labels
    payments-url.ts             # URL state helpers for month/search/status/sort/page
    resident-repository.ts      # Storage boundary for resident records (swappable for Supabase)
    resident-service.ts         # Resident reads/writes, business rules, snapshot builders
    resident-calculations.ts    # Pure list/detail/history view models derived from the dataset
    resident-validation.ts      # Shared client + server validation and normalisation
    residents-url.ts            # URL state helpers for search/filter/sort/page
    date.ts                     # Timezone-safe calendar date utilities
    navigation.ts               # Single source of truth for nav sections/items
    rent-status.ts              # Overdue / Due soon / Upcoming derived from dates
    search-params.ts            # First-value helper for awaited searchParams
    format.ts                   # INR currency, phone and initials formatting helpers
    utils.ts                    # cn() class name helper
  types/
    dashboard.ts                # Dashboard view-model types
    notifications.ts            # Notification view-model types
    payments.ts                 # Payments overview, generation preview, payment form/result types
    rent.ts                     # Domain records: Resident, RentObligation, Payment, RentDataset
    residents.ts                # Resident form, list, detail and mutation result types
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

Guidelines: white cards on the slate canvas, light-gray borders, emerald reserved for primary actions and active states, and subtle 150–220 ms transitions only where they aid understanding. Shared primitives in `src/components/ui` (including the focus-trapped `Modal` and auto-dismissing `Toast` notifications) keep dialogs, forms and feedback consistent across modules.

## Roadmap

- [x] **Task 1** — Project initialization, Git setup and responsive dashboard UI (demo data)
- [x] **Task 2** — Dashboard implementation (typed data layer, calculated stats and statuses, month selector, loading/empty/error states)
- [x] **Task 3** — Resident management (list, search/filter/sort, add/edit, details with rent history, deactivate/safe delete, shared demo store + validation)
- [x] **Task 4** — Rent and payment management (overview + collection summaries, obligations with search/filter/sort/pagination, monthly rent generation with review + duplicate protection, full/partial payment recording with integrity rules, exact whole-rupee ledger shared with dashboard and resident history)
- [ ] **Task 5** — Supabase database integration
- [ ] **Task 6** — WhatsApp payment reminders
- [ ] **Task 7** — Reports and settings
- [ ] **Task 8** — Testing, optimization and deployment preparation
