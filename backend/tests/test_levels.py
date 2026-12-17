from collections import deque

import pytest
from sqlalchemy import func, select

from app.db.seed import LEVELS, seed
from app.models import Level, Planet
from app.schemas import LevelGrid

# Polja koja frontend (frontend/src/game/engine.ts, tip Level) očekuje.
FRONTEND_LEVEL_FIELDS = {
    "id",
    "name",
    "difficulty",
    "width",
    "height",
    "walls",
    "start",
    "start_direction",
    "goal",
}


def test_planet_levels_are_ordered_and_belong_to_planet(client):
    response = client.get("/api/planets/selo/levels")
    assert response.status_code == 200
    levels = response.json()
    assert [lvl["number"] for lvl in levels] == [1, 2, 3, 4, 5]
    assert all(lvl["planet"] == "selo" for lvl in levels)


def test_level_by_planet_and_number(client):
    response = client.get("/api/planets/selo/levels/2")
    assert response.status_code == 200
    level = response.json()
    assert FRONTEND_LEVEL_FIELDS <= level.keys()
    assert level["name"] == "Zavoj lijevo"
    assert level["start"] == {"x": 0, "y": 3}
    assert level["goal"] == {"x": 3, "y": 0}
    assert level["start_direction"] == "east"
    assert {"x": 1, "y": 1} in level["walls"]
    assert level["optimal_blocks"] == 7
    assert level["hint"]


def test_level_by_id_matches_level_by_number(client):
    by_number = client.get("/api/planets/selo/levels/3").json()
    by_id = client.get(f"/api/levels/{by_number['id']}").json()
    assert by_id == by_number


def test_missing_levels(client):
    assert client.get("/api/planets/selo/levels/99").status_code == 404
    assert client.get("/api/planets/vulkan/levels/1").status_code == 404
    assert client.get("/api/planets/selo/levels/0").status_code == 422
    assert client.get("/api/levels/9999").status_code == 404


def test_seed_is_idempotent(db):
    seed(db)
    seed(db)
    assert db.scalar(select(func.count(Planet.id))) == 5
    assert db.scalar(select(func.count(Level.id))) == sum(len(v) for v in LEVELS.values())


def _reachable(grid: LevelGrid) -> bool:
    walls = {(w.x, w.y) for w in grid.walls}
    start, goal = (grid.start.x, grid.start.y), (grid.goal.x, grid.goal.y)
    seen, queue = {start}, deque([start])
    while queue:
        x, y = queue.popleft()
        if (x, y) == goal:
            return True
        for nx, ny in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= nx < grid.width and 0 <= ny < grid.height and (nx, ny) not in walls:
                if (nx, ny) not in seen:
                    seen.add((nx, ny))
                    queue.append((nx, ny))
    return False


@pytest.mark.parametrize(
    ("planet", "number", "data"),
    [(p, i, d) for p, levels in LEVELS.items() for i, d in enumerate(levels, start=1)],
)
def test_every_seed_level_is_solvable(planet, number, data):
    assert _reachable(LevelGrid.model_validate(data)), f"{planet} level {number} nema rješenja"


@pytest.mark.parametrize(
    "bad",
    [
        {"start": {"x": 5, "y": 0}},  # izvan grida
        {"goal": {"x": 0, "y": 0}},  # cilj = start
        {"walls": [{"x": 4, "y": 0}]},  # zid na cilju
    ],
)
def test_invalid_grid_is_rejected(bad):
    data = {"width": 5, "height": 1, "start": {"x": 0, "y": 0}, "goal": {"x": 4, "y": 0}} | bad
    with pytest.raises(ValueError):
        LevelGrid.model_validate(data)
