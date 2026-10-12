from fastapi import APIRouter, Depends, Response
from sqlalchemy.orm import Session

from .. import crud
from ..database import get_db
from ..schemas import FamilyMemberInput, FamilyMemberRead

router = APIRouter(prefix="/family-members", tags=["Члены семьи"])


@router.get("", response_model=list[FamilyMemberRead])
def list_members(db: Session = Depends(get_db)):
    return crud.list_members(db)


@router.get("/{member_id}", response_model=FamilyMemberRead)
def get_member(member_id: int, db: Session = Depends(get_db)):
    return crud.get_member(db, member_id)


@router.post("", response_model=FamilyMemberRead, status_code=201)
def create_member(data: FamilyMemberInput, db: Session = Depends(get_db)):
    return crud.create_member(db, data)


@router.put("/{member_id}", response_model=FamilyMemberRead)
def update_member(member_id: int, data: FamilyMemberInput, db: Session = Depends(get_db)):
    return crud.update_member(db, member_id, data)


@router.delete("/{member_id}", status_code=204)
def delete_member(member_id: int, db: Session = Depends(get_db)):
    crud.delete_member(db, member_id)
    return Response(status_code=204)
