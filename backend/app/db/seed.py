"""Početni planeti i leveli.

Seed samo dodaje ono što u bazi nedostaje (po slugu planeta i rednom broju levela),
postojeće retke ne mijenja. Za potpuno resetiranje lokalne baze obriši robopathfinder.db.
"""

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Level, Planet
from app.schemas.level import LevelGrid


def _walls(*cells: tuple[int, int]) -> list[dict[str, int]]:
    return [{"x": x, "y": y} for x, y in cells]


PLANETS: list[dict] = [
    {"slug": "selo", "name": "Selo", "number": 1},
    {"slug": "vulkan", "name": "Vulkan", "number": 2},
    {"slug": "dzungla", "name": "Džungla", "number": 3},
    {"slug": "led", "name": "Led", "number": 4},
    {"slug": "dvorac", "name": "Dvorac", "number": 5},
]

# Ključ je slug planeta, redoslijed u listi je redni broj levela (1, 2, 3...).
LEVELS: dict[str, list[dict]] = {
    "selo": [
        {
            "name": "Prvi koraci",
            "difficulty": 1,
            "width": 5,
            "height": 1,
            "walls": [],
            "start": {"x": 0, "y": 0},
            "start_direction": "east",
            "goal": {"x": 4, "y": 0},
            "hint": "Bok, ja sam Robi! Dovedi me do zastavice blokom „idi naprijed”.",
            "optimal_blocks": 4,
        },
        {
            "name": "Zavoj lijevo",
            "difficulty": 1,
            "width": 4,
            "height": 4,
            "walls": _walls((0, 0), (1, 0), (1, 1), (2, 1), (1, 2), (2, 2)),
            "start": {"x": 0, "y": 3},
            "start_direction": "east",
            "goal": {"x": 3, "y": 0},
            "hint": "Na kraju puta moram skrenuti. Okrećem se na mjestu!",
            "optimal_blocks": 7,
        },
        {
            "name": "Dugi put",
            "difficulty": 2,
            "width": 7,
            "height": 3,
            "walls": _walls((1, 0), (3, 0), (5, 0), (0, 2), (2, 2), (4, 2), (6, 2)),
            "start": {"x": 0, "y": 1},
            "start_direction": "east",
            "goal": {"x": 6, "y": 1},
            "hint": "Dugačak put! Sjeti se kako sam se umorio… Probaj blok „ponovi”.",
            "optimal_blocks": 2,
        },
        {
            "name": "Zavoj desno",
            "difficulty": 1,
            "width": 4,
            "height": 4,
            "walls": _walls((1, 1), (2, 1), (1, 2), (2, 2), (0, 3), (1, 3)),
            "start": {"x": 0, "y": 0},
            "start_direction": "east",
            "goal": {"x": 3, "y": 3},
            "hint": "Sad skrećem na drugu stranu. Možeš li ravne dijelove puta složiti s „ponovi”?",
            "optimal_blocks": 5,
        },
        {
            "name": "Stepenice",
            "difficulty": 2,
            "width": 5,
            "height": 5,
            "walls": _walls((0, 0), (1, 0), (0, 1), (4, 3), (2, 4), (3, 4), (4, 4)),
            "start": {"x": 0, "y": 4},
            "start_direction": "east",
            "goal": {"x": 4, "y": 0},
            "hint": "Stepenice se ponavljaju… vidiš li uzorak?",
            "optimal_blocks": 5,
        },
    ],
}


def seed(session: Session) -> None:
    planets = {p.slug: p for p in session.scalars(select(Planet))}
    for data in PLANETS:
        if data["slug"] not in planets:
            planet = Planet(**data)
            session.add(planet)
            planets[planet.slug] = planet
    session.flush()

    for slug, levels in LEVELS.items():
        planet = planets[slug]
        existing = {lvl.number for lvl in planet.levels}
        for number, data in enumerate(levels, start=1):
            if number in existing:
                continue
            grid = LevelGrid.model_validate(data)  # baca grešku ako level nije ispravan
            session.add(
                Level(
                    planet=planet,
                    number=number,
                    name=data["name"],
                    difficulty=data["difficulty"],
                    width=grid.width,
                    height=grid.height,
                    walls=[w.model_dump() for w in grid.walls],
                    start_x=grid.start.x,
                    start_y=grid.start.y,
                    start_direction=grid.start_direction.value,
                    goal_x=grid.goal.x,
                    goal_y=grid.goal.y,
                    hint=data["hint"],
                    optimal_blocks=data["optimal_blocks"],
                )
            )
    session.commit()
