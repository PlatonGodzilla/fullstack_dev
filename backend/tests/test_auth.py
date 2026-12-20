from datetime import UTC, datetime, timedelta

import jwt
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import AUTH_SECRET, REFRESH_COOKIE
from app.models import FamilyMember, RefreshSession, User


def signup(client, username):
    values = {"username": username, "password": "private-test-password"}
    assert client.post("/auth/register", json=values).status_code == 201
    return values


def bearer(response):
    assert response.status_code == 200
    return {"Authorization": "Bearer " + response.json()["access_token"]}


def test_login_hash_refresh_and_logout(anonymous_client, database):
    client = anonymous_client
    assert client.get("/health").status_code == 200
    for path in ("/auth/me", "/family-members", "/medicines"):
        assert client.get(path).status_code == 401

    values = signup(client, "Anna_Test")
    assert client.post("/auth/register", json={**values, "username": "anna_test"}).status_code == 409
    assert client.post("/auth/login", json={**values, "password": "wrong-password"}).status_code == 401

    response = client.post("/auth/login", json=values)
    headers = bearer(response)
    assert "httponly" in response.headers["set-cookie"].lower()
    assert "samesite=strict" in response.headers["set-cookie"].lower()
    assert response.json()["expires_in"] == 900
    cookie = client.cookies[REFRESH_COOKIE]
    assert client.get("/auth/me", headers=headers).json()["username"] == "anna_test"

    with Session(database) as db:
        user = db.scalar(select(User))
        assert user.password_hash.startswith("$argon2id$")
        assert values["password"] not in user.password_hash
        session = db.scalar(select(RefreshSession))
        assert session.token_hash != cookie
        assert timedelta(days=6) < session.expires_at - datetime.now(UTC) <= timedelta(days=7)

    refreshed = bearer(client.post("/auth/refresh"))
    assert client.get("/auth/me", headers=refreshed).status_code == 200
    assert client.post("/auth/logout").status_code == 204
    assert REFRESH_COOKIE not in client.cookies
    assert client.get("/auth/me", headers=refreshed).status_code == 401

    client.cookies.set(REFRESH_COOKIE, cookie)
    assert client.post("/auth/refresh").status_code == 401


def test_invalid_and_expired_tokens(anonymous_client, database):
    client = anonymous_client
    assert client.post("/auth/refresh").status_code == 401
    client.cookies.set(REFRESH_COOKIE, "unknown-token")
    assert client.post("/auth/refresh").status_code == 401
    assert client.get("/auth/me", headers={"Authorization": "Bearer invalid"}).status_code == 401
    values = signup(client, "lab_user")
    headers = bearer(client.post("/auth/login", json=values))
    with Session(database) as db:
        session = db.scalar(select(RefreshSession))
        expired = jwt.encode(
            {"sub": str(session.user_id), "sid": session.id, "exp": datetime.now(UTC) - timedelta(seconds=1)},
            AUTH_SECRET, algorithm="HS256",
        )
        assert client.get("/auth/me", headers={"Authorization": "Bearer " + expired}).status_code == 401
        session.expires_at = datetime.now(UTC) - timedelta(seconds=1)
        db.commit()
    assert client.post("/auth/refresh").status_code == 401
    assert client.get("/auth/me", headers=headers).status_code == 401


def test_ownership_on_lists_reads_writes_and_reassignment(anonymous_client, database):
    client = anonymous_client
    alice = bearer(client.post("/auth/login", json=signup(client, "alice")))
    member_id = client.post("/family-members", json={"name": "Первый"}, headers=alice).json()["id"]
    values = {"member_id": member_id, "name": "Запись", "dose": "Доза", "time": "09:00"}
    medicine_id = client.post("/medicines", json=values, headers=alice).json()["id"]

    # Другой браузер: его вход не закрывает сессию Алисы.
    client.cookies.clear()
    bob = bearer(client.post("/auth/login", json=signup(client, "bob")))
    bob_id = client.post("/family-members", json={"name": "Второй"}, headers=bob).json()["id"]

    with Session(database) as db:
        db.add(FamilyMember(name="Старая запись"))
        db.commit()

    assert [item["id"] for item in client.get("/family-members", headers=bob).json()] == [bob_id]
    assert client.get("/medicines", headers=bob).json() == []
    assert client.get("/medicines", params={"member_id": member_id}, headers=bob).status_code == 404
    assert client.post("/medicines", json=values, headers=bob).status_code == 404
    for path, body in [(f"/family-members/{member_id}", {"name": "Чужое"}), (f"/medicines/{medicine_id}", values)]:
        assert client.get(path, headers=bob).status_code == 404
        assert client.put(path, json=body, headers=bob).status_code == 404
        assert client.delete(path, headers=bob).status_code == 404
    assert client.put(f"/medicines/{medicine_id}", json={**values, "member_id": bob_id}, headers=alice).status_code == 404
    assert client.get(f"/medicines/{medicine_id}", headers=alice).json()["member_id"] == member_id

    taken_path = f"/medicines/{medicine_id}/taken"
    assert client.patch(taken_path, json={"taken": True}, headers=bob).status_code == 404
    assert client.patch(taken_path, json={"taken": "true"}, headers=alice).status_code == 422
    before = client.get(f"/medicines/{medicine_id}", headers=alice).json()
    response = client.patch(taken_path, json={"taken": True}, headers=alice)
    assert response.status_code == 200
    assert response.json() == {**before, "taken": True}
    assert client.get(f"/medicines/{medicine_id}", headers=alice).json() == response.json()

    assert client.post("/auth/logout").status_code == 204
    assert client.get("/auth/me", headers=bob).status_code == 401
    assert client.get("/auth/me", headers=alice).status_code == 200
