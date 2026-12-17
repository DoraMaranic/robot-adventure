from sqlalchemy import JSON, ForeignKey, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.db.session import Base


class Planet(Base):
    __tablename__ = "planets"

    id: Mapped[int] = mapped_column(primary_key=True)
    slug: Mapped[str] = mapped_column(String(50), unique=True)
    name: Mapped[str] = mapped_column(String(100))
    # Redni broj planeta na putu (1 = prvi).
    number: Mapped[int] = mapped_column(unique=True)

    levels: Mapped[list["Level"]] = relationship(
        back_populates="planet", order_by="Level.number", cascade="all, delete-orphan"
    )


class Level(Base):
    __tablename__ = "levels"
    __table_args__ = (UniqueConstraint("planet_id", "number", name="uq_level_planet_number"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    planet_id: Mapped[int] = mapped_column(ForeignKey("planets.id", ondelete="CASCADE"))
    # Redni broj levela unutar planeta (1, 2, 3...).
    number: Mapped[int]
    name: Mapped[str] = mapped_column(String(100))
    difficulty: Mapped[int]

    # Grid: x ide udesno, y prema dolje, (0, 0) je gore lijevo.
    width: Mapped[int]
    height: Mapped[int]
    walls: Mapped[list[dict[str, int]]] = mapped_column(JSON, default=list)
    start_x: Mapped[int]
    start_y: Mapped[int]
    start_direction: Mapped[str] = mapped_column(String(10))
    goal_x: Mapped[int]
    goal_y: Mapped[int]

    # Što Robi kaže u oblačiću na početku levela.
    hint: Mapped[str] = mapped_column(Text, default="")
    # Najmanji broj blokova za rješenje (za 3 zvjezdice).
    optimal_blocks: Mapped[int]

    planet: Mapped[Planet] = relationship(back_populates="levels")
