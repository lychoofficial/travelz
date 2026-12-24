# System Design — Travel OS

## 1. Overview

Travel OS is a travel-agency platform with three user surfaces sharing one design
system and one backend API:

- **Public website** — discovery, package browsing, destinations, enquiries, legal pages
- **Customer portal** (`/account`) — personal enquiries, bookings, profile
- **Admin console** (`/admin`) — staff-only operations backend for the whole business

The defining constraint: the product must work locally with **zero external
services** (SQLite, no Docker, no third-party APIs) while remaining deployable to
PostgreSQL and production infrastructure unchanged.

## 2. Key design decisions

### 2.1 Monorepo, two runtimes

- `app/`, `components/`, `lib/` — Next.js 16 (App Router, React 19, TypeScript, Tailwind v4)
- `backend/` — FastAPI + SQLAlchemy 2 + PyJWT + bcrypt

Rationale: the frontend is a pure client of the API; keeping them in one repo makes
the contract (`lib/types.ts` ↔ `backend/app/schemas.py` + `serializers.py`) easy to
evolve and review together.

### 2.2 Demo fallback, not demo mode

Every public read (`/packages`, `/destinations`) and every mutation tries the live
API first and falls back to bundled data in `lib/demo/*` **only when the API is
unreachable or unconfigured**. The UI always labels which source rendered
("Live data" / "Demo data" badges via `PageHeader source`). This means:

- A fresh clone works immediately for development and demos.
- Production misconfiguration degrades visibly instead of silently serving stale data.
- Admin mutations never fake success — if the API is down the action returns an
  `unavailable` error and the UI says so.

### 2.3 Server-side data access only

Browser code never calls the FastAPI API directly for domain data:

- RSC pages fetch via `lib/api/*` on the server.
- Mutations go through Next.js **server actions** (`lib/auth/actions.ts`,
  `lib/auth/admin-actions.ts`), which attach the session token server-side.
- The only browser-facing API route is `/api/concierge`, a thin same-origin proxy
  to `POST /ai/chat` (keeps the upstream URL and any future keys off the client).

Consequences: tokens live in `httpOnly` cookies, never in `localStorage`; the API
only needs to accept server-to-server traffic plus CORS for the configured origin.

### 2.4 Two session systems, one backend

| Session | Cookie | Holder | Enforcement |
| --- | --- | --- | --- |
| Customer | `travelos_session` | Next.js server | httpOnly cookie → Bearer token on `/customers/*` |
| Staff | `travelos_admin_session` | Next.js server | httpOnly cookie → Bearer token on `/admin/*` |

Both cookies store `{ token, name, role }` JSON. The cookie is **not** trusted for
authorization — it only carries the JWT. The backend re-validates the JWT and role
on every request, so a forged cookie can at worst display a wrong name; it cannot
grant access. The admin layout additionally redirects unauthenticated users to
`/admin-login`.

### 2.5 SQLite-first persistence

`DATABASE_URL` defaults to `sqlite:///./travelos.db`. Models use portable column
types (JSON columns instead of Postgres `ARRAY`) so the same code runs on both.
Seeding is idempotent (`seed_if_empty` on startup) and ports the full demo dataset:
9 destinations, 9 packages (7 published / 1 draft / 1 archived), enquiries,
bookings, payments, refunds, departures, suppliers, staff, notifications, pricing
rules, conversations and 10 login accounts.

### 2.6 AI concierge as catalogue matcher, not LLM

`POST /ai/chat` is intentionally a deterministic matcher: keyword → destination /
style / budget filters over published packages, fixed reply templates, and
conversation persistence that escalates to `needs_human` on escalation keywords
(human, agent, refund, emergency…). Currently configured to reply
*"You're not accessible right now."* for every message — the plumbing (conversation
recording, escalation flags, recommendation cards) remains so an LLM or rule-based
matcher can be re-enabled by editing `app/routers/ai.py::_build_reply`.

## 3. Request flows

### 3.1 Public enquiry

```
EnquiryForm (client, RHF+Zod)
  → submitEnquiryAction (server action, Zod re-validate)
    → POST {API}/enquiries  (Bearer token if customer signed in)
      → rate_limit(20/5min/IP) → validate → link to User by id or email
      → Enquiry(id=ENQ-####, reference=id) → 201 { reference }
```

### 3.2 Admin mutation (e.g. enquiry triage)

```
EnquiriesManager (client)
  → adminUpdateEnquiryAction(id, { status })
    → getAdminSession() cookie → callAdmin PATCH /admin/enquiries/{id}
      → FastAPI: bearer → decode JWT → role ∈ {staff, admin} → update → commit
    → revalidatePath('/admin') → UI updates from returned entity
```

### 3.3 Concierge chat

```
Concierge widget → POST /api/concierge (same origin)
  → route handler → POST {API}/ai/chat { messages, conversation_id, visitor_name }
    → rate_limit(30/5min/IP) → _build_reply → record Conversation + messages
    → { reply, recommendations[], conversation_id, escalated }
```

Escalated conversations appear in Admin → Human Handover, where staff can assign,
reply (persisted onto the thread) and resolve.

## 4. Security model

| Layer | Mechanism |
| --- | --- |
| Passwords | bcrypt (cost default), never logged or serialized |
| Sessions | JWT HS256, 7-day expiry; `JWT_SECRET` mandatory when `ENV=production` |
| Admin API | Router-level `Depends(get_staff_user)` — every `/admin/*` route |
| Customer API | `get_current_user`; ownership filters on enquiries/bookings |
| Public writes | Per-IP fixed-window rate limits (login 10, register 10, enquiries/contact 20, AI 30 — per 5 min) |
| Input | Pydantic schemas whitelist fields; enum/Literal constraints on statuses |
| Output | Explicit serializers — no ORM objects, no credential fields |
| Transport | HTTPS in production; `secure` cookie flag outside development |
| Headers | API: nosniff, DENY framing, referrer + permissions policy. Web: headers in `next.config.mjs` |
| Secrets | `.env*` gitignored; no secrets in repo or client bundle (`NEXT_PUBLIC_*` only) |

Known accepted risks: in-memory rate limiter is per-process (single instance or
move to Redis/gateway); no email verification or password reset; seed credentials
must be changed before real exposure.

## 5. Data model (condensed)

```
User (customers + staff/admin, role column, bcrypt hash)
Package ──< Departure, Enquiry.package_slug, Booking.package_slug
Enquiry  ── customer_id? → User ; email fallback ownership
Booking  ──< Payment, Refund ; timeline JSON ; travellers JSON
Conversation ── messages JSON ; status ai_handling|needs_human|with_staff|resolved
Lead, Supplier, StaffMember, Notification, PricingRule, Setting(key→JSON), Destination
```

Ownership rule: an enquiry/booking belongs to a customer when `customer_id` matches
**or** `email`/`customer_email` matches — so enquiries submitted before signup still
appear after the customer registers with the same email.

## 6. Testing strategy

- `backend/tests/` — 27 pytest cases against a throwaway SQLite DB covering the
  security boundaries above (auth, 401/403 matrix, ownership isolation, published-only
  catalogue, validation, headers).
- Frontend verified by `tsc --noEmit` + `next build` (41 routes) and manual
  click-through of admin mutations against the live API.
