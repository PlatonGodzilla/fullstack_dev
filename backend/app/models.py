from sqlalchemy import Boolean, CheckConstraint, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class FamilyMember(Base):
    __tablename__ = "family_members"
    __table_args__ = (CheckConstraint("length(trim(name)) > 0", name="member_name_not_empty"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(String(200), default="")

    medicines: Mapped[list["Medicine"]] = relationship(
        back_populates="member", passive_deletes="all"
    )


class Medicine(Base):
    __tablename__ = "medicines"
    __table_args__ = (
        CheckConstraint("length(trim(name)) > 0", name="medicine_name_not_empty"),
        CheckConstraint("length(trim(dose)) > 0", name="medicine_dose_not_empty"),
        CheckConstraint("time ~ '^([01][0-9]|2[0-3]):[0-5][0-9]$'", name="medicine_time_valid"),
    )

    id: Mapped[int] = mapped_column(primary_key=True)
    member_id: Mapped[int] = mapped_column(
        ForeignKey("family_members.id", ondelete="RESTRICT"), index=True
    )
    name: Mapped[str] = mapped_column(String(100))
    dose: Mapped[str] = mapped_column(String(100))
    time: Mapped[str] = mapped_column(String(5))
    note: Mapped[str] = mapped_column(String(500), default="")
    taken: Mapped[bool] = mapped_column(Boolean, default=False)

    member: Mapped[FamilyMember] = relationship(back_populates="medicines")
