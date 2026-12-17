from sqlalchemy import Engine
from sqlalchemy.orm import Session

import app.models  # noqa: F401  (registrira tablice na Base.metadata)
from app.db.seed import seed
from app.db.session import Base


def init_db(engine: Engine) -> None:
    """Stvara tablice koje ne postoje i dodaje početne planete i levele."""
    Base.metadata.create_all(engine)
    with Session(engine) as session:
        seed(session)
