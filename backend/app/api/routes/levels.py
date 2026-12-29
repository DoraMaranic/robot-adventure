from typing import Annotated

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app import schemas
from app.db.session import get_db
from app.services import levels as service

router = APIRouter(prefix="/levels", tags=["levels"])

Db = Annotated[Session, Depends(get_db)]


@router.get("/{level_id}", response_model=schemas.Level, summary="Level po ID-u")
def get_level(level_id: int, db: Db) -> schemas.Level:
    return service.level_to_schema(service.get_level(db, level_id))
