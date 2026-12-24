# Travel OS — Your World. One Intelligent Journey.

A full-stack travel agency platform by **Lycho Solutions**: a Next.js public website,
customer portal and admin console, backed by a FastAPI + SQLAlchemy API with JWT
authentication, role-based access control and a seeded SQLite database (PostgreSQL
supported via `DATABASE_URL`).

> **Docs:** [System design](docs/system-design.md) · [System architecture](docs/system-architecture.md) · [Backend notes](backend/README.md)

| Surface | Route | Purpose |
| --- | --- | --- |
| Public travel website | `/` | Discovery, packages, destinations, enquiries, legal pages |
| Customer portal | `/account` | Enquiries, bookings, profile, support |
| Admin sign-in | `/admin-login` | Staff authentication (JWT session cookie) |
| Admin console | `/admin` | Enquiries, bookings, handover inbox, catalogue, pricing, reports, settings |

---

## 1. Quick start (everything local, no Docker)

**Backend** (terminal 1):

```bash
cd backend
python -m venv .venv          # optional but recommended
.venv\Scripts\activate        # Windows (source .venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

The API creates `backend/travelos.db` and seeds demo data on first boot.
Optional: copy `backend/.env.example` → `backend/.env` and set `JWT_SECRET`.

**Frontend** (terminal 2):

```bash
pnpm install        # or: npm install / yarn install
pnpm dev            # http://localhost:3000
```

`.env.local` already points at `http://localhost:8000`. If the API is unreachable the
site falls back to clearly-labelled demo data — it never silently pretends to be live.

## 2. Demo credentials (seed data only — change before deploying)

| Role | Email | Password | Used at |
| --- | --- | --- | --- |
| Admin | `admin@travelos.example` | `Admin@12345` | `/admin-login` |
| Staff | `aarav@travelos.example` | `Staff@12345` | `/admin-login` |
| Customer | `ananya.mehta@example.com` | `Demo@12345` | `/login` (has seeded enquiry + booking) |
| Customer | `priya.nair@example.com`, `suresh.iyer@example.com`, `vikram.singh@example.com`, `fatima.sheikh@example.com`, `arjun.rao@example.com`, `meera.k@example.com`, `daniel.f@example.com` | `Demo@12345` | `/login` |

New customer accounts can also be registered at `/login`.

## 3. Tests

```bash
cd backend
pip install -r requirements-dev.txt
python -m pytest tests/ -v
```

27 tests cover auth, role enforcement (401/403), catalogue visibility, enquiry and
contact validation, account data isolation, the AI endpoint and security headers.
Tests run against a throwaway SQLite database — they never touch `travelos.db`.

TypeScript check for the frontend:

```bash
pnpm exec tsc --noEmit    # or: node node_modules/typescript/bin/tsc --noEmit
```

## 4. Architecture

Deep dives: **[docs/system-design.md](docs/system-design.md)** (decisions, flows,
security model, data model) and **[docs/system-architecture.md](docs/system-architecture.md)**
(component diagram, layer responsibilities, deployment shape).

```
app/                        Next.js 16 App Router (React 19, Tailwind v4)
  (site)/                   Public pages + customer portal
  admin/                    Staff console (guarded by /admin/layout.tsx)
  admin-login/              Staff sign-in
  api/concierge/route.ts    Same-origin proxy → FastAPI POST /ai/chat
components/                 home, packages, site, account, auth, admin, ui
lib/
  api/                      Typed API client + admin fetchers (server-side only)
  auth/                     Customer + staff session actions (httpOnly cookies)
  demo/                     Bundled fallback data used when API is unreachable
backend/
  app/
    main.py                 FastAPI app, CORS, security-headers middleware
    config.py               Settings (DATABASE_URL, JWT_SECRET, CORS origins)
    models.py               SQLAlchemy models
    routers/                auth, account, catalog, enquiries, ai, admin
    ratelimit.py            In-memory per-IP rate limiter for public writes
    seed.py, seed_data.py   Demo dataset ported from lib/demo
  tests/                    pytest API suite
  travelos.db               SQLite database (gitignored, auto-created)
```

### API surface (selected)

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/login` | — | Customer/staff login → JWT (rate-limited) |
| `POST` | `/customers` | — | Register (rate-limited) |
| `GET/PATCH` | `/customers/me` | customer | Profile |
| `GET` | `/customers/me/enquiries` `/bookings` | customer | Own data only |
| `GET` | `/packages`, `/destinations` | — | Published catalogue only |
| `POST` | `/enquiries`, `/contact` | — | Lead capture (rate-limited, validated) |
| `POST` | `/ai/chat` | — | Concierge (rate-limited) |
| `GET/PATCH/POST` | `/admin/*` | staff/admin JWT | Full console backend |

## 5. Security model

- **Passwords** bcrypt-hashed; **sessions** are HS256 JWTs (7-day expiry).
- **`/admin/*` is protected at the router level** — every endpoint requires a
  staff/admin JWT; the frontend cookie alone grants nothing.
- **Rate limits**: login 10/5min, register 10/5min, enquiries/contact 20/5min,
  AI chat 30/5min per IP (in-memory; use Redis/gateway limits if you scale out).
- **Public catalogue** exposes only `status="published"` packages.
- **Account endpoints** return only rows owned by the authenticated user.
- **Security headers** on API responses: `nosniff`, `DENY` framing, referrer and
  permissions policy. The Next.js app sets its own headers in `next.config.mjs`.
- **Secrets**: `.env*` files are gitignored; `ENV=production` refuses to boot
  without `JWT_SECRET`.

## 6. Configuration

Frontend (`.env.local`):

```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WHATSAPP_NUMBER=919000012345   # optional
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Backend (`backend/.env`, see `.env.example`):

```bash
DATABASE_URL=sqlite:///./travelos.db        # or postgresql+psycopg://...
JWT_SECRET=change-me-to-a-long-random-string
ENV=development                             # production requires JWT_SECRET
CORS_ORIGINS=http://localhost:3000
```

## 7. Known limitations

- Rate limiting is per-process — run a single API instance or move limits to Redis.
- No email verification or password-reset flow yet.
- Package management covers core catalogue fields; image upload and itinerary
  editing are API-driven but have no dedicated UI yet.
- Destination photography and testimonials are sample content.
- The CSP header is report-only; tighten once the final API origin is known.
