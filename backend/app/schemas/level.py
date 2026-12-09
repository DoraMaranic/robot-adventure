from enum import StrEnum

from pydantic import BaseModel, Field


class Direction(StrEnum):
    NORTH = "north"
    EAST = "east"
    SOUTH = "south"
    WEST = "west"


class Position(BaseModel):
    x: int
    y: int


class Level(BaseModel):
    id: int
    name: str
    difficulty: int = Field(ge=1, le=10)
    width: int
    height: int
    walls: list[Position] = []
    start: Position
    start_direction: Direction = Direction.EAST
    goal: Position
