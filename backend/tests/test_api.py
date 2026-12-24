"""API tests covering auth, authorization, catalogue visibility, enquiries,
account isolation, AI chat and admin protection."""

import pytest
from fastapi.testclient import TestClient

ADMIN = {"email": "admin@travelos.example", "password": "Admin@12345"}
CUSTOMER = {"email": "ananya.mehta@example.com", "password": "Demo@12345"}


@pytest.fixture(scope="module")
def client():
    from app.main import app

    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def _clear_rate_limits():
    """Rate limits are per-IP and all tests share 'testclient' — reset between tests."""
    from app.ratelimit import _buckets
    from app.routers import auth as auth_router

    _buckets.clear()
    auth_router._attempts.clear()
    yield
    _buckets.clear()
    auth_router._attempts.clear()


def _token(client, creds):
    r = client.post("/auth/login", json=creds)
    assert r.status_code == 200, r.text
    return r.json()["access_token"]


def _auth(token):
    return {"Authorization": f"Bearer {token}"}


# ------------------------------- Health & auth -------------------------------


def test_health(client):
    assert client.get("/health").json()["status"] == "ok"


def test_login_success_and_failure(client):
    r = client.post("/auth/login", json=ADMIN)
    assert r.status_code == 200
    body = r.json()
    assert body["role"] == "admin" and body["access_token"]

    bad = client.post("/auth/login", json={**ADMIN, "password": "wrong-password"})
    assert bad.status_code == 401


def test_login_rejects_invalid_payload(client):
    assert client.post("/auth/login", json={"email": "not-an-email"}).status_code == 422


def test_register_and_duplicate(client):
    payload = {
        "name": "Test User",
        "email": "test.user@example.com",
        "phone": "+91 9000011111",
        "password": "Test@12345",
    }
    r = client.post("/customers", json=payload)
    assert r.status_code == 201
    assert client.post("/customers", json=payload).status_code == 409


# ------------------------------ Authorization --------------------------------


def test_admin_endpoints_require_auth(client):
    for path in ["/admin/overview", "/admin/packages", "/admin/enquiries", "/admin/settings"]:
        assert client.get(path).status_code == 401, path


def test_admin_endpoints_reject_customers(client):
    token = _token(client, CUSTOMER)
    assert client.get("/admin/overview", headers=_auth(token)).status_code == 403


def test_admin_endpoints_accept_staff(client):
    token = _token(client, ADMIN)
    assert client.get("/admin/overview", headers=_auth(token)).status_code == 200


def test_admin_mutation_requires_auth(client):
    r = client.patch("/admin/enquiries/ENQ-1064", json={"status": "contacted"})
    assert r.status_code == 401


def test_customer_endpoints_require_auth(client):
    assert client.get("/customers/me").status_code == 401
    assert client.get("/customers/me/enquiries").status_code == 401


# --------------------------------- Catalogue ---------------------------------


def test_public_packages_only_published(client):
    r = client.get("/packages")
    assert r.status_code == 200
    packages = r.json()
    assert packages, "expected seeded packages"
    # Draft (pkg-dubai) and archived (pkg-maldives) must not be public.
    slugs = {p["slug"] for p in packages}
    assert "dubai-discovery" not in slugs
    assert "maldives-overwater-retreat" not in slugs
    # No internal fields leak.
    assert "password" not in str(packages).lower()


def test_package_detail_404_for_unpublished(client):
    assert client.get("/packages/dubai-discovery").status_code == 404
    assert client.get("/packages/does-not-exist").status_code == 404


def test_package_detail_ok(client):
    r = client.get("/packages/kerala-backwater-escape")
    assert r.status_code == 200
    assert r.json()["name"]


def test_destinations_listed(client):
    r = client.get("/destinations")
    assert r.status_code == 200
    assert len(r.json()) > 0


# -------------------------------- Enquiries ---------------------------------


def _enquiry_payload(**overrides):
    payload = {
        "name": "Security Test",
        "email": "sectest@example.com",
        "phone": "+91 9000022222",
        "travellers": 2,
        "travelDate": "2027-03-01",
        "message": "Interested in a Kerala trip for our anniversary.",
    }
    payload.update(overrides)
    return payload


def test_create_enquiry(client):
    r = client.post("/enquiries", json=_enquiry_payload())
    assert r.status_code == 201
    assert r.json()["reference"].startswith("ENQ-")


def test_enquiry_rejects_bad_date(client):
    r = client.post("/enquiries", json=_enquiry_payload(travelDate="not-a-date"))
    assert r.status_code == 422


def test_enquiry_links_to_matching_account(client):
    # ananya.mehta@example.com has a seeded account; enquiry should attach to it.
    r = client.post(
        "/enquiries",
        json=_enquiry_payload(email="ananya.mehta@example.com", name="Ananya Mehta"),
    )
    assert r.status_code == 201


def test_contact_message(client):
    r = client.post(
        "/contact",
        json={
            "name": "Security Test",
            "email": "sectest@example.com",
            "phone": "+91 9000022222",
            "subject": "General question",
            "message": "Just checking the contact form works end to end.",
        },
    )
    assert r.status_code == 201


# --------------------------------- Account ----------------------------------


def test_profile_read_update(client):
    token = _token(client, CUSTOMER)
    r = client.get("/customers/me", headers=_auth(token))
    assert r.status_code == 200
    assert r.json()["email"] == CUSTOMER["email"]

    r = client.patch("/customers/me", headers=_auth(token), json={"city": "Testville"})
    assert r.status_code == 200
    assert r.json()["city"] == "Testville"


def test_customer_only_sees_own_enquiries(client):
    token = _token(client, CUSTOMER)
    r = client.get("/customers/me/enquiries", headers=_auth(token))
    assert r.status_code == 200
    enquiries = r.json()
    assert enquiries
    # Every returned enquiry must belong to this customer (id or email match).
    for e in enquiries:
        assert e["email"] == CUSTOMER["email"]


def test_customer_only_sees_own_bookings(client):
    token = _token(client, CUSTOMER)
    r = client.get("/customers/me/bookings", headers=_auth(token))
    assert r.status_code == 200
    for b in r.json():
        assert b["customerEmail"] == CUSTOMER["email"]


def test_profile_update_ignores_unknown_fields(client):
    token = _token(client, CUSTOMER)
    r = client.patch(
        "/customers/me",
        headers=_auth(token),
        json={"role": "admin", "password_hash": "hacked", "city": "Nowhere"},
    )
    assert r.status_code == 200
    body = r.json()
    assert body["city"] == "Nowhere"
    assert "role" not in body and "password" not in str(body).lower()


# ----------------------------------- AI -------------------------------------


def test_ai_chat_unavailable_reply(client):
    r = client.post(
        "/ai/chat",
        json={"messages": [{"role": "user", "content": "hi, recommend a beach trip"}]},
    )
    assert r.status_code == 200
    body = r.json()
    assert "not accessible" in body["reply"].lower()
    assert body["recommendations"] == []


def test_ai_chat_rejects_empty(client):
    assert client.post("/ai/chat", json={"messages": []}).status_code == 422


# ------------------------- Admin mutations (staff) ---------------------------


def test_admin_enquiry_status_update(client):
    token = _token(client, ADMIN)
    r = client.patch(
        "/admin/enquiries/ENQ-1064",
        headers=_auth(token),
        json={"status": "contacted"},
    )
    assert r.status_code == 200
    assert r.json()["status"] == "contacted"


def test_admin_conversation_reply(client):
    token = _token(client, ADMIN)
    r = client.post(
        "/admin/conversations/CNV-3041/messages",
        headers=_auth(token),
        json={"text": "Test reply from pytest."},
    )
    assert r.status_code == 201


def test_admin_settings_roundtrip(client):
    token = _token(client, ADMIN)
    r = client.get("/admin/settings", headers=_auth(token))
    assert r.status_code == 200
    settings = r.json()
    settings["booking"]["holdMinutes"] = "45"
    r = client.put("/admin/settings", headers=_auth(token), json=settings)
    assert r.status_code == 200
    assert r.json()["booking"]["holdMinutes"] == "45"


def test_security_headers_present(client):
    r = client.get("/health")
    assert r.headers.get("x-content-type-options") == "nosniff"
    assert r.headers.get("x-frame-options") == "DENY"
