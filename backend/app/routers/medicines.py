from fastapi import APIRouter, Query, Response

from .. import crud
from ..auth import CurrentUser, DbSession
from ..schemas import MedicineInput, MedicineRead, MedicineTaken

router = APIRouter(prefix="/medicines", tags=["Приём лекарств"])


@router.get("", response_model=list[MedicineRead])
def list_medicines(db: DbSession, user: CurrentUser, member_id: int | None = Query(default=None, gt=0)):
    return crud.list_medicines(db, user.id, member_id)


@router.get("/{medicine_id}", response_model=MedicineRead)
def get_medicine(medicine_id: int, db: DbSession, user: CurrentUser):
    return crud.get_medicine(db, user.id, medicine_id)


@router.post("", response_model=MedicineRead, status_code=201)
def create_medicine(data: MedicineInput, db: DbSession, user: CurrentUser):
    return crud.create_medicine(db, user.id, data)


@router.put("/{medicine_id}", response_model=MedicineRead)
def update_medicine(medicine_id: int, data: MedicineInput, db: DbSession, user: CurrentUser):
    return crud.update_medicine(db, user.id, medicine_id, data)


@router.patch("/{medicine_id}/taken", response_model=MedicineRead)
def update_medicine_taken(medicine_id: int, data: MedicineTaken, db: DbSession, user: CurrentUser):
    return crud.update_medicine_taken(db, user.id, medicine_id, data.taken)


@router.delete("/{medicine_id}", status_code=204)
def delete_medicine(medicine_id: int, db: DbSession, user: CurrentUser):
    crud.delete_medicine(db, user.id, medicine_id)
    return Response(status_code=204)
