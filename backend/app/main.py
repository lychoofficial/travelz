import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware

from .config import settings
from .database import Base, engine
from .routers import account, admin, ai, auth, catalog, enquiries

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("travelos")

if not settings.jwt_secret:
    if settings.is_production:
        raise RuntimeError("JWT_SECRET must be set when ENV=production.")
    logger.warning("JWT_SECRET is not set — using an insecure development secret. Set JWT_SECRET before deploying.")
    settings.jwt_secret = "dev-only-insecure-secret-do-not-use-in-production"

app = FastAPI(
    title="Travel OS API",
    version="1.0.0",
    description="Backend for the Travel OS public site, customer portal and admin console.",
)

class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "DENY")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        response.headers.setdefault(
            "Permissions-Policy", "camera=(), microphone=(), geolocation=()"
        )
        return response


app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(account.router)
app.include_router(catalog.router)
app.include_router(enquiries.router)
app.include_router(ai.router)
app.include_router(admin.router)


@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)
    from .seed import seed_if_empty

    seed_if_empty()


@app.get("/health")
def health():
    return {"status": "ok", "service": "travel-os-api"}
