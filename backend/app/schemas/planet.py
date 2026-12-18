from pydantic import BaseModel

from app.schemas.level import LevelSummary


class Planet(BaseModel):
    id: int
    slug: str
    name: str
    number: int
    level_count: int


class PlanetDetail(Planet):
    levels: list[LevelSummary]
