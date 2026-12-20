from datetime import datetime

from sqlalchemy import Boolean, CheckConstraint, DateTime, ForeignKey, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .database import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(primary_key=True)
    username: Mapped[str] = mapped_column(String(32), unique=True)
    password_hash: Mapped[str] = mapped_column(String(255))


class RefreshSession(Base):
    __tablename__ = "refresh_sessions"

    id: Mapped[str] = mapped_column(String(32), primary_key=True)
    user_id: Mapped[int] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"))
    token_hash: Mapped[str] = mapped_column(String(64), unique=True)
    expires_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))


class FamilyMember(Base):
    __tablename__ = "family_members"
    __table_args__ = (CheckConstraint("length(trim(name)) > 0", name="member_name_not_empty"),)

    id: Mapped[int] = mapped_column(primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    description: Mapped[str] = mapped_column(String(200), default="")
    # NULL сохраняет старые записи ЛР №2, не выдавая их новым аккаунтам.
    owner_id: Mapped[int | None] = mapped_column(ForeignKey("users.id"), index=True)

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
