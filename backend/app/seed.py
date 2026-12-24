from .database import SessionLocal


def seed_if_empty() -> None:
    from .models import Package

    db = SessionLocal()
    try:
        if db.query(Package).count() > 0:
            return
        from . import seed_data

        seed_data.run(db)
    finally:
        db.close()
