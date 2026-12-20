from fastapi import HTTPException
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from .models import FamilyMember, Medicine
from .schemas import FamilyMemberInput, MedicineInput


def save_changes(db: Session):
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Изменение нарушает связи или ограничения базы данных.",
        ) from None


def get_member(db: Session, owner_id: int, member_id: int):
    member = db.scalar(select(FamilyMember).where(
        FamilyMember.id == member_id, FamilyMember.owner_id == owner_id
    ))
    if member is None:
        raise HTTPException(status_code=404, detail="Член семьи не найден.")
    return member


def list_members(db: Session, owner_id: int):
    query = select(FamilyMember).where(FamilyMember.owner_id == owner_id)
    return db.scalars(query.order_by(FamilyMember.id)).all()


def create_member(db: Session, owner_id: int, data: FamilyMemberInput):
    member = FamilyMember(owner_id=owner_id, **data.model_dump())
    db.add(member)
    save_changes(db)
    db.refresh(member)
    return member


def update_member(db: Session, owner_id: int, member_id: int, data: FamilyMemberInput):
    member = get_member(db, owner_id, member_id)
    member.name = data.name
    member.description = data.description
    save_changes(db)
    db.refresh(member)
    return member


def delete_member(db: Session, owner_id: int, member_id: int):
    member = get_member(db, owner_id, member_id)
    medicine_id = db.scalar(select(Medicine.id).where(Medicine.member_id == member_id).limit(1))
    if medicine_id is not None:
        raise HTTPException(
            status_code=409,
            detail="Сначала удалите или перенесите записи о приёме этого члена семьи.",
        )
    db.delete(member)
    save_changes(db)


def owned_medicines(owner_id: int):
    return select(Medicine).join(Medicine.member).where(FamilyMember.owner_id == owner_id)


def get_medicine(db: Session, owner_id: int, medicine_id: int):
    medicine = db.scalar(owned_medicines(owner_id).where(Medicine.id == medicine_id))
    if medicine is None:
        raise HTTPException(status_code=404, detail="Запись о приёме не найдена.")
    return medicine


def list_medicines(db: Session, owner_id: int, member_id: int | None):
    query = owned_medicines(owner_id).order_by(Medicine.time, Medicine.id)
    if member_id is not None:
        get_member(db, owner_id, member_id)
        query = query.where(Medicine.member_id == member_id)
    return db.scalars(query).all()


def create_medicine(db: Session, owner_id: int, data: MedicineInput):
    get_member(db, owner_id, data.member_id)
    medicine = Medicine(**data.model_dump())
    db.add(medicine)
    save_changes(db)
    db.refresh(medicine)
    return medicine


def update_medicine(db: Session, owner_id: int, medicine_id: int, data: MedicineInput):
    medicine = get_medicine(db, owner_id, medicine_id)
    get_member(db, owner_id, data.member_id)
    medicine.member_id = data.member_id
    medicine.name = data.name
    medicine.dose = data.dose
    medicine.time = data.time
    medicine.note = data.note
    medicine.taken = data.taken
    save_changes(db)
    db.refresh(medicine)
    return medicine


def update_medicine_taken(db: Session, owner_id: int, medicine_id: int, taken: bool):
    medicine = get_medicine(db, owner_id, medicine_id)
    medicine.taken = taken
    save_changes(db)
    db.refresh(medicine)
    return medicine


def delete_medicine(db: Session, owner_id: int, medicine_id: int):
    medicine = get_medicine(db, owner_id, medicine_id)
    db.delete(medicine)
    save_changes(db)
