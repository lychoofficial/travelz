from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..database import get_db
from ..models import Destination, Package
from ..serializers import destination_public, package_public

router = APIRouter(tags=["catalogue"])


@router.get("/packages")
def list_packages(
    category: str | None = None,
    destination: str | None = None,
    q: str | None = None,
    db: Session = Depends(get_db),
):
    query = db.query(Package).filter(Package.status == "published")
    if category in ("domestic", "international"):
        query = query.filter(Package.category == category)
    if destination:
        query = query.filter(Package.destination_slug == destination)
    if q:
        like = f"%{q.strip()}%"
        query = query.filter(
            or_(Package.name.ilike(like), Package.destination.ilike(like), Package.region.ilike(like))
        )
    return [package_public(pkg) for pkg in query.order_by(Package.name).all()]


@router.get("/packages/{slug}")
def get_package(slug: str, db: Session = Depends(get_db)):
    pkg = db.query(Package).filter(Package.slug == slug, Package.status == "published").first()
    if not pkg:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Package not found.")
    return package_public(pkg)


@router.get("/destinations")
def list_destinations(db: Session = Depends(get_db)):
    return [destination_public(d) for d in db.query(Destination).order_by(Destination.name).all()]


@router.get("/destinations/{slug}")
def get_destination(slug: str, db: Session = Depends(get_db)):
    dest = db.get(Destination, slug)
    if not dest:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Destination not found.")
    return destination_public(dest)
