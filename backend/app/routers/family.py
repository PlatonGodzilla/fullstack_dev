from fastapi import APIRouter, Response

from .. import crud
from ..auth import CurrentUser, DbSession
from ..schemas import FamilyMemberInput, FamilyMemberRead

router = APIRouter(prefix="/family-members", tags=["Члены семьи"])


@router.get("", response_model=list[FamilyMemberRead])
def list_members(db: DbSession, user: CurrentUser):
    return crud.list_members(db, user.id)


@router.get("/{member_id}", response_model=FamilyMemberRead)
def get_member(member_id: int, db: DbSession, user: CurrentUser):
    return crud.get_member(db, user.id, member_id)


@router.post("", response_model=FamilyMemberRead, status_code=201)
def create_member(data: FamilyMemberInput, db: DbSession, user: CurrentUser):
    return crud.create_member(db, user.id, data)


@router.put("/{member_id}", response_model=FamilyMemberRead)
def update_member(member_id: int, data: FamilyMemberInput, db: DbSession, user: CurrentUser):
    return crud.update_member(db, user.id, member_id, data)


@router.delete("/{member_id}", status_code=204)
def delete_member(member_id: int, db: DbSession, user: CurrentUser):
    crud.delete_member(db, user.id, member_id)
    return Response(status_code=204)
