# Travel OS Backend

FastAPI + SQLAlchemy backend. SQLite by default (zero external services); set
`DATABASE_URL=postgresql+psycopg://user:pass@host:5432/travelos` for Postgres.

## Run

```bash
pip install -r requirements.txt
uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload
```

Copy `.env.example` to `.env` and set `JWT_SECRET` before any non-local deploy.
`ENV=production` refuses to boot without `JWT_SECRET`.

## Test

```bash
pip install -r requirements-dev.txt
python -m pytest tests/ -v
```

Tests run against a throwaway SQLite database (see `tests/conftest.py`) and
cover auth, role enforcement, catalogue visibility, enquiries, account data
isolation, the AI endpoint and security headers.

## Security notes

- Passwords are bcrypt-hashed; sessions are JWT (HS256) bearer tokens.
- Every `/admin/*` route requires a staff/admin JWT (`deps.get_staff_user`).
- Login is rate-limited (10 attempts / 5 min / IP); public write endpoints
  (enquiries, contact, register, AI chat) are rate-limited via `app/ratelimit.py`.
- Public catalogue endpoints only expose `status="published"` packages.
- Customer account endpoints only return rows owned by the authenticated user.
- Security headers (nosniff, DENY framing, referrer/permissions policy) are set
  globally in `app/main.py`.
- Serializers never include `password_hash` or other credential fields.
