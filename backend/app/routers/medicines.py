from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.orm import Session

from .. import crud
from ..database import get_db
from ..schemas import MedicineInput, MedicineRead

router = APIRouter(prefix="/medicines", tags=["Приём лекарств"])


@router.get("", response_model=list[MedicineRead])
def list_medicines(member_id: int | None = Query(default=None, gt=0), db: Session = Depends(get_db)):
    return crud.list_medicines(db, member_id)


@router.get("/{medicine_id}", response_model=MedicineRead)
def get_medicine(medicine_id: int, db: Session = Depends(get_db)):
    return crud.get_medicine(db, medicine_id)


@router.post("", response_model=MedicineRead, status_code=201)
def create_medicine(data: MedicineInput, db: Session = Depends(get_db)):
    return crud.create_medicine(db, data)


@router.put("/{medicine_id}", response_model=MedicineRead)
def update_medicine(medicine_id: int, data: MedicineInput, db: Session = Depends(get_db)):
    return crud.update_medicine(db, medicine_id, data)


@router.delete("/{medicine_id}", status_code=204)
def delete_medicine(medicine_id: int, db: Session = Depends(get_db)):
    crud.delete_medicine(db, medicine_id)
    return Response(status_code=204)
