from typing import Annotated

from fastapi import APIRouter, Depends, Path
from sqlalchemy.orm import Session

from app import schemas
from app.db.session import get_db
from app.services import levels as service

router = APIRouter(prefix="/planets", tags=["planets"])

Db = Annotated[Session, Depends(get_db)]


@router.get("", response_model=list[schemas.Planet], summary="Svi planeti po redu")
def list_planets(db: Db) -> list[schemas.Planet]:
    return service.list_planets(db)


@router.get("/{slug}", response_model=schemas.PlanetDetail, summary="Planet s popisom levela")
def get_planet(slug: str, db: Db) -> schemas.PlanetDetail:
    return service.planet_detail(service.get_planet(db, slug))


@router.get(
    "/{slug}/levels", response_model=list[schemas.Level], summary="Svi leveli planeta po redu"
)
def list_planet_levels(slug: str, db: Db) -> list[schemas.Level]:
    planet = service.get_planet(db, slug)
    return [service.level_to_schema(lvl) for lvl in planet.levels]


@router.get(
    "/{slug}/levels/{number}",
    response_model=schemas.Level,
    summary="Level po planetu i rednom broju",
)
def get_planet_level(
    slug: str, number: Annotated[int, Path(ge=1, description="Redni broj levela")], db: Db
) -> schemas.Level:
    return service.level_to_schema(service.get_planet_level(db, slug, number))
