import pytest
from sqlalchemy import insert
from sqlalchemy.exc import IntegrityError, OperationalError
from sqlalchemy.orm import Session

from app.database import get_db
from app.main import app
from app.models import FamilyMember, Medicine


def member_data(name="Анна"):
    return {"name": name, "description": "Мама"}


def medicine_data(member_id):
    return {
        "member_id": member_id,
        "name": "Препарат А",
        "dose": "1 таблетка",
        "time": "08:00",
        "note": "После завтрака",
        "taken": False,
    }


def test_full_crud_and_persistence(client, database):
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/family-members").json() == []
    assert client.get("/medicines").json() == []

    response = client.post("/family-members", json=member_data())
    assert response.status_code == 201
    member_id = response.json()["id"]
    assert client.get(f"/family-members/{member_id}").json()["name"] == "Анна"
    assert len(client.get("/family-members").json()) == 1
    response = client.put(f"/family-members/{member_id}", json=member_data("Анна Ивановна"))
    assert response.status_code == 200

    data = medicine_data(member_id)
    response = client.post("/medicines", json=data)
    assert response.status_code == 201
    medicine_id = response.json()["id"]
    assert client.get(f"/medicines/{medicine_id}").json()["taken"] is False
    assert len(client.get("/medicines").json()) == 1

    data.update(taken=True, dose="2 таблетки", time="10:30", note="Новая заметка")
    response = client.put(f"/medicines/{medicine_id}", json=data)
    assert response.status_code == 200
    assert response.json()["taken"] is True

    # Читаем через новую сессию прямо из PostgreSQL, минуя API.
    with Session(database) as session:
        assert session.get(FamilyMember, member_id).name == "Анна Ивановна"
        stored = session.get(Medicine, medicine_id)
        assert stored.taken is True
        assert stored.dose == "2 таблетки"
        assert stored.time == "10:30"
        assert stored.note == "Новая заметка"

    assert client.delete(f"/family-members/{member_id}").status_code == 409
    assert client.get(f"/family-members/{member_id}").status_code == 200
    assert client.get(f"/medicines/{medicine_id}").status_code == 200
    response = client.delete(f"/medicines/{medicine_id}")
    assert response.status_code == 204
    assert response.content == b""
    assert client.get(f"/medicines/{medicine_id}").status_code == 404
    assert client.delete(f"/family-members/{member_id}").status_code == 204
    with Session(database) as session:
        assert session.get(FamilyMember, member_id) is None
        assert session.get(Medicine, medicine_id) is None


def test_filter_order_and_reassign(client):
    first = client.post("/family-members", json=member_data()).json()["id"]
    second = client.post("/family-members", json=member_data("Елена")).json()["id"]
    data = medicine_data(first)
    data["time"] = "20:00"
    late_id = client.post("/medicines", json=data).json()["id"]
    early_id = client.post("/medicines", json=medicine_data(second)).json()["id"]
    assert [row["id"] for row in client.get("/medicines").json()] == [early_id, late_id]
    filtered = client.get("/medicines", params={"member_id": first}).json()
    assert [row["id"] for row in filtered] == [late_id]
    data["member_id"] = second
    assert client.put(f"/medicines/{late_id}", json=data).status_code == 200
    assert client.get("/medicines", params={"member_id": first}).json() == []
    assert client.delete(f"/family-members/{first}").status_code == 204
    assert len(client.get("/medicines", params={"member_id": second}).json()) == 2


@pytest.mark.parametrize("name", ["", "   ", "a" * 101, None])
def test_invalid_member_name(client, name):
    response = client.post("/family-members", json=member_data(name))
    assert response.status_code == 422
    assert response.json()["errors"][0]["field"] == "body.name"
    assert client.get("/family-members").json() == []


@pytest.mark.parametrize("field,value", [
    ("name", " "), ("dose", ""), ("time", "24:00"), ("time", "09:60"),
    ("time", "8:00"), ("time", "08:00:30"), ("member_id", 0),
    ("member_id", -1), ("member_id", True), ("taken", "yes"),
    ("note", "a" * 501), ("name", None), ("unexpected", "value"),
])
def test_invalid_medicine(client, field, value):
    member_id = client.post("/family-members", json=member_data()).json()["id"]
    data = medicine_data(member_id)
    data[field] = value
    response = client.post("/medicines", json=data)
    assert response.status_code == 422
    assert response.json()["detail"] == "Проверьте поля запроса."
    assert client.get("/medicines").json() == []


def test_missing_records_and_invalid_update(client):
    for path in ["/family-members/999", "/medicines/999"]:
        assert client.get(path).status_code == 404
        assert client.delete(path).status_code == 404
    assert client.put("/family-members/999", json=member_data()).status_code == 404
    assert client.put("/medicines/999", json=medicine_data(999)).status_code == 404
    assert client.post("/medicines", json=medicine_data(999)).status_code == 404
    assert client.get("/medicines?member_id=999").status_code == 404
    assert client.get("/medicines?member_id=0").status_code == 422
    assert client.get("/family-members/not-a-number").status_code == 422

    member_id = client.post("/family-members", json=member_data()).json()["id"]
    data = medicine_data(member_id)
    medicine_id = client.post("/medicines", json=data).json()["id"]
    data.update(member_id=999, taken=True)
    assert client.put(f"/medicines/{medicine_id}", json=data).status_code == 404
    stored = client.get(f"/medicines/{medicine_id}").json()
    assert stored["taken"] is False
    assert stored["member_id"] == member_id
    data.update(member_id=member_id, time="25:00")
    assert client.put(f"/medicines/{medicine_id}", json=data).status_code == 422
    assert client.get(f"/medicines/{medicine_id}").json()["time"] == "08:00"


def test_database_itself_protects_relationships(client, database):
    member_id = client.post("/family-members", json=member_data()).json()["id"]
    client.post("/medicines", json=medicine_data(member_id))
    with Session(database) as session:
        with pytest.raises(IntegrityError):
            session.execute(insert(Medicine).values(**medicine_data(999)))
            session.commit()
        session.rollback()
        with pytest.raises(IntegrityError):
            session.delete(session.get(FamilyMember, member_id))
            session.commit()
        session.rollback()
    assert client.get(f"/family-members/{member_id}").status_code == 200


def test_database_error_does_not_expose_credentials(client):
    def broken_db():
        raise OperationalError("SELECT 1", {}, Exception("private password"))
        yield  # Делает функцию генератором, как get_db.

    app.dependency_overrides[get_db] = broken_db
    response = client.get("/health")
    assert response.status_code == 503
    assert "private password" not in response.text
