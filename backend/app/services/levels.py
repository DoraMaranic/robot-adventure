"""Dohvat planeta i levela iz baze i pretvorba u API sheme."""

from fastapi import HTTPException
from sqlalchemy import func, select
from sqlalchemy.orm import Session, selectinload

from app import models, schemas


def level_to_schema(level: models.Level) -> schemas.Level:
    return schemas.Level(
        id=level.id,
        planet=level.planet.slug,
        number=level.number,
        name=level.name,
        difficulty=level.difficulty,
        width=level.width,
        height=level.height,
        walls=[schemas.Position(**w) for w in level.walls],
        start=schemas.Position(x=level.start_x, y=level.start_y),
        start_direction=schemas.Direction(level.start_direction),
        goal=schemas.Position(x=level.goal_x, y=level.goal_y),
        hint=level.hint,
        optimal_blocks=level.optimal_blocks,
    )


def level_to_summary(level: models.Level) -> schemas.LevelSummary:
    return schemas.LevelSummary(
        id=level.id, number=level.number, name=level.name, difficulty=level.difficulty
    )


def list_planets(db: Session) -> list[schemas.Planet]:
    level_count = (
        select(func.count(models.Level.id))
        .where(models.Level.planet_id == models.Planet.id)
        .scalar_subquery()
    )
    rows = db.execute(select(models.Planet, level_count).order_by(models.Planet.number))
    return [
        schemas.Planet(id=p.id, slug=p.slug, name=p.name, number=p.number, level_count=count)
        for p, count in rows
    ]


def get_planet(db: Session, slug: str) -> models.Planet:
    planet = db.scalar(
        select(models.Planet)
        .where(models.Planet.slug == slug)
        .options(selectinload(models.Planet.levels))
    )
    if planet is None:
        raise HTTPException(status_code=404, detail=f"Planet '{slug}' ne postoji")
    return planet


def planet_detail(planet: models.Planet) -> schemas.PlanetDetail:
    return schemas.PlanetDetail(
        id=planet.id,
        slug=planet.slug,
        name=planet.name,
        number=planet.number,
        level_count=len(planet.levels),
        levels=[level_to_summary(lvl) for lvl in planet.levels],
    )


def get_planet_level(db: Session, slug: str, number: int) -> models.Level:
    level = db.scalar(
        select(models.Level)
        .join(models.Planet)
        .where(models.Planet.slug == slug, models.Level.number == number)
        .options(selectinload(models.Level.planet))
    )
    if level is None:
        get_planet(db, slug)  # 404 s porukom o planetu ako planet ne postoji
        raise HTTPException(
            status_code=404, detail=f"Level {number} na planetu '{slug}' ne postoji"
        )
    return level


def get_level(db: Session, level_id: int) -> models.Level:
    level = db.get(models.Level, level_id, options=[selectinload(models.Level.planet)])
    if level is None:
        raise HTTPException(status_code=404, detail="Level nije pronađen")
    return level
