# System Architecture — Travel OS

## 1. Component diagram

```
                        ┌────────────────────────────────────────────┐
                        │              Browser (client)               │
                        │  Public site · /account · /admin · widgets  │
                        └───────┬───────────────────────┬────────────┘
                                │ HTTPS (pages, RSC,     │ HTTPS
                                │ server actions)        │ (same-origin only)
                                ▼                       ▼
┌──────────────────────────────────────────┐   ┌───────────────────────────┐
│         Next.js 16 server (app/)          │   │   /api/concierge route    │
│                                          │   │   (thin proxy, no domain  │
│  RSC pages ──► lib/api/travel-os.ts       │   │    logic, no secrets)     │
│  mutations ─► lib/auth/actions.ts         │   └─────────────┬─────────────┘
│            └ lib/auth/admin-actions.ts   │                 │
│  session   ─► lib/auth/session.ts         │                 │ Bearer JWT
│            └ admin-session.ts            │                 │ (from cookie)
│  fallback  ─► lib/demo/*                  │                 ▼
└───────┬──────────────────────┬───────────┘   ┌───────────────────────────┐
        │ server-side fetch    │               │      FastAPI backend       │
        │ (Bearer JWT)         │               │   backend/app/main.py      │
        ▼                      ▼               │                           │
┌───────────────────┐  ┌───────────────────┐   │  routers:                 │
│  lib/api/client.ts│  │  SQLite/Postgres  │   │   auth · account ·        │
│  (typed fetch)    │  │  (via API only)   │   │   catalog · enquiries ·   │
└───────────────────┘  └───────────────────┘   │   ai · admin              │
                                               │  deps: JWT → role gates   │
                                               │  ratelimit: per-IP windows│
                                               │  seed: demo dataset       │
                                               └───────────┬───────────────┘
                                                           │
                                              ┌────────────▼────────────┐
                                              │  travelos.db (SQLite)   │
                                              │  or Postgres via        │
                                              │  DATABASE_URL           │
                                              └─────────────────────────┘
```

## 2. Runtime topology

```
Browser ──► Next.js dev/prod server (:3000)
              ├── RSC render → server-side fetch → FastAPI (:8000)
              ├── server actions → FastAPI (:8000)
              └── /api/concierge → FastAPI (:8000) /ai/chat

FastAPI (:8000)
  ├── public routers (no auth): /auth/*, /customers, /packages,
  │     /destinations, /enquiries, /contact, /ai/chat, /health
  ├── customer routers: /customers/me* (any valid JWT)
  └── admin router: /admin/* (staff|admin JWT — router-level guard)

Storage: SQLite file by default; swap DATABASE_URL for Postgres — no code change.
```

## 3. Layer responsibilities

### Frontend (`app/`, `components/`, `lib/`)

- **`app/`** — routes only. Public site under `(site)`, auth pages under
  `(auth)`, staff console under `admin/` (own layout = guard + shell).
- **`components/`** — presentational + interactive UI. Client components never
  fetch domain data directly; they call server actions or receive server-fetched
  props (`initial*` pattern with local optimistic state).
- **`lib/api/client.ts`** — single typed `apiRequest` wrapper: base URL from
  `NEXT_PUBLIC_API_URL`, JSON handling, `ApiError` normalization, Bearer injection.
- **`lib/api/travel-os.ts`, `account.ts`, `admin.ts`** — domain fetchers returning
  `{ data, source: 'live' | 'demo' }` so pages can badge the data origin.
- **`lib/auth/`** — session cookies + server actions. Zod validation happens twice
  (client UX + server enforcement).
- **`lib/demo/`** — bundled fallback dataset mirroring the API shapes.

### Backend (`backend/app/`)

- **`main.py`** — app factory surface: CORS (explicit origins), security-headers
  middleware, router registration, startup → `create_all` + `seed_if_empty`.
- **`config.py`** — `pydantic-settings`; `DATABASE_URL`, `JWT_SECRET` (mandatory
  in production), `CORS_ORIGINS`, token TTL.
- **`database.py`** — engine/session; SQLite `check_same_thread=False` handled.
- **`models.py`** — SQLAlchemy 2 declarative models; JSON columns for nested data
  (itinerary, messages, timeline, preferences) to stay portable across SQLite/Postgres.
- **`deps.py`** — `get_current_user` (Bearer → JWT → active user),
  `get_optional_user`, `get_staff_user` (role ∈ {staff, admin}).
- **`security.py`** — bcrypt hash/verify, JWT encode/decode (HS256).
- **`ratelimit.py`** — fixed-window per-IP limiter for public write endpoints.
- **`serializers.py`** — explicit model→dict mappers matching `lib/types.ts`;
  the only place API shapes are defined on the backend.
- **`schemas.py`** — Pydantic request models with validation (email format,
  ISO dates, enums, length caps).
- **`routers/`** — thin handlers: validate → query/mutate → serialize.
- **`seed.py` / `seed_data.py`** — idempotent demo dataset + login accounts.

## 4. Data flow examples

### Catalogue read (public)

```
/packages page (RSC)
  → getPackages() → GET /packages → only status='published'
  → package_public() serializer → TravelPackage[] → render
  → API down? → lib/demo/catalog.ts + source='demo' badge
```

### Staff login

```
/admin-login → adminSignInAction
  → Zod validate → POST /auth/login
  → role ∈ {staff, admin}? → set httpOnly cookie {t,n,r}
  → redirect /admin → layout checks cookie → AdminShell
```

### Handover reply

```
HandoverInbox → adminPostConversationMessageAction(convId, text)
  → POST /admin/conversations/{id}/messages { text }
  → append {from:'staff'} message → status needs_human→with_staff
  → return full conversation → replace in local state
```

## 5. Deployment shape

```
┌────────────┐   ┌──────────────┐   ┌─────────────────┐
│  CDN / LB  │──►│ Next.js app  │──►│  FastAPI service │
│            │   │  (Node)      │   │  (uvicorn/gunicorn)
└────────────┘   └──────────────┘   └────────┬────────┘
                                            ▼
                              ┌──────────────────────────┐
                              │ Postgres (DATABASE_URL)  │
                              └──────────────────────────┘
```

- Frontend env: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SITE_URL`, optional
  `NEXT_PUBLIC_WHATSAPP_NUMBER`.
- Backend env: `DATABASE_URL`, `JWT_SECRET` (required when `ENV=production`),
  `CORS_ORIGINS` (comma-separated, must include the frontend origin),
  `ACCESS_TOKEN_EXPIRE_MINUTES`.
- Scale-out note: the in-memory rate limiter and SQLite are single-instance
  choices; move to Redis + Postgres for multi-replica deploys.
