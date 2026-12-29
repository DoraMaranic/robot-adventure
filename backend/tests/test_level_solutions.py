"""Referentna rješenja za početne levele (issue #16).

Svako rješenje mora dovesti robota do cilja koristeći točno `optimal_blocks` blokova.
Pravila su ista kao u frontend/src/game/engine.ts: "move" ide jedno polje naprijed,
"left"/"right" okreću robota na mjestu, ("repeat", n, [...]) ponavlja tijelo n puta.
Program staje čim robot stigne na cilj; udarac u zid ili rub grida je pogreška.
"""

import pytest

from app.db.seed import LEVELS
from app.schemas import LevelGrid

STEP = {"north": (0, -1), "east": (1, 0), "south": (0, 1), "west": (-1, 0)}
RIGHT = {"north": "east", "east": "south", "south": "west", "west": "north"}
LEFT = {v: k for k, v in RIGHT.items()}

M, L, R = "move", "left", "right"


def repeat(times, *body):
    return ("repeat", times, list(body))


# Ključ: (planet, redni broj levela). Bez petlje dok je igra još ne uvede (od levela 3).
SOLUTIONS = {
    ("selo", 1): [M, M, M, M],
    ("selo", 2): [M, M, M, L, M, M, M],
    ("selo", 3): [repeat(6, M)],
    ("selo", 4): [repeat(3, M), R, repeat(3, M)],
    ("selo", 5): [repeat(4, M, L, M, R)],
}


def count_blocks(program) -> int:
    return sum(1 + (count_blocks(cmd[2]) if isinstance(cmd, tuple) else 0) for cmd in program)


def run(program, grid: LevelGrid) -> str:
    walls = {(w.x, w.y) for w in grid.walls}
    x, y, d = grid.start.x, grid.start.y, grid.start_direction.value

    def execute(commands):
        nonlocal x, y, d
        for cmd in commands:
            if isinstance(cmd, tuple):
                for _ in range(cmd[1]):
                    if (result := execute(cmd[2])) is not None:
                        return result
            elif cmd == M:
                nx, ny = x + STEP[d][0], y + STEP[d][1]
                inside = 0 <= nx < grid.width and 0 <= ny < grid.height
                if not inside or (nx, ny) in walls:
                    return "crash"
                x, y = nx, ny
                if (x, y) == (grid.goal.x, grid.goal.y):
                    return "success"
            else:
                d = (LEFT if cmd == L else RIGHT)[d]
        return None

    return execute(program) or "notAtGoal"


def test_every_seed_level_has_a_solution():
    seeded = {(p, i) for p, levels in LEVELS.items() for i in range(1, len(levels) + 1)}
    assert seeded == SOLUTIONS.keys()


@pytest.mark.parametrize(("planet", "number"), sorted(SOLUTIONS))
def test_solution_reaches_goal_with_optimal_blocks(planet, number):
    data = LEVELS[planet][number - 1]
    program = SOLUTIONS[(planet, number)]
    assert run(program, LevelGrid.model_validate(data)) == "success"
    assert count_blocks(program) == data["optimal_blocks"]


def test_runner_detects_crash():
    data = LEVELS["selo"][1]  # Zavoj lijevo: ravno 4 polja udara u rub
    assert run([M, M, M, M], LevelGrid.model_validate(data)) == "crash"
