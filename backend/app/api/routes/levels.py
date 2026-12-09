from fastapi import APIRouter, HTTPException

from app.schemas.level import Level, Position

router = APIRouter(prefix="/levels", tags=["levels"])

# Privremeni podaci dok se ne spoji Supabase baza.
_LEVELS: list[Level] = [
    Level(
        id=1,
        name="Prvi koraci",
        difficulty=1,
        width=5,
        height=1,
        start=Position(x=0, y=0),
        goal=Position(x=4, y=0),
    ),
]


@router.get("", response_model=list[Level])
def list_levels() -> list[Level]:
    return _LEVELS


@router.get("/{level_id}", response_model=Level)
def get_level(level_id: int) -> Level:
    for level in _LEVELS:
        if level.id == level_id:
            return level
    raise HTTPException(status_code=404, detail="Nivo nije pronađen")
