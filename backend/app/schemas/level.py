from enum import StrEnum

from pydantic import BaseModel, Field, model_validator


class Direction(StrEnum):
    NORTH = "north"
    EAST = "east"
    SOUTH = "south"
    WEST = "west"


class Position(BaseModel):
    x: int
    y: int


class LevelGrid(BaseModel):
    """Izgled levela. Koordinate: x udesno, y prema dolje, (0, 0) gore lijevo."""

    width: int = Field(ge=1, le=20)
    height: int = Field(ge=1, le=20)
    walls: list[Position] = []
    start: Position
    start_direction: Direction = Direction.EAST
    goal: Position

    @model_validator(mode="after")
    def check_grid(self) -> "LevelGrid":
        def inside(p: Position) -> bool:
            return 0 <= p.x < self.width and 0 <= p.y < self.height

        points = [("start", self.start), ("goal", self.goal), *(("zid", w) for w in self.walls)]
        for name, p in points:
            if not inside(p):
                raise ValueError(f"{name} ({p.x}, {p.y}) je izvan grida {self.width}x{self.height}")
        walls = {(w.x, w.y) for w in self.walls}
        if (self.start.x, self.start.y) in walls:
            raise ValueError("start je na zidu")
        if (self.goal.x, self.goal.y) in walls:
            raise ValueError("cilj je na zidu")
        if self.start == self.goal:
            raise ValueError("start i cilj su isto polje")
        return self


class LevelSummary(BaseModel):
    id: int
    number: int
    name: str
    difficulty: int


class Level(LevelGrid):
    """Cijeli level. Oblik odgovara tipu Level u frontend/src/game/engine.ts."""

    id: int
    planet: str = Field(description="Slug planeta kojem level pripada")
    number: int = Field(description="Redni broj levela unutar planeta")
    name: str
    difficulty: int = Field(ge=1, le=10)
    hint: str = ""
    optimal_blocks: int = Field(ge=1)
