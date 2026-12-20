from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.database import Base, engine, get_db
from app.main import app


@pytest.fixture
def database():
    # Каждый тест получает отдельную схему; рабочие таблицы не затрагиваются.
    schema = "test_" + uuid4().hex
    with engine.begin() as connection:
        connection.execute(text(f'CREATE SCHEMA "{schema}"'))
    test_engine = engine.execution_options(schema_translate_map={None: schema})
    try:
        Base.metadata.create_all(test_engine)
        yield test_engine
    finally:
        with engine.begin() as connection:
            connection.execute(text(f'DROP SCHEMA "{schema}" CASCADE'))


@pytest.fixture
def anonymous_client(database):
    def test_db():
        with Session(database) as session:
            yield session

    app.dependency_overrides[get_db] = test_db
    try:
        with TestClient(app) as test_client:
            yield test_client
    finally:
        app.dependency_overrides.clear()


@pytest.fixture
def client(anonymous_client):
    credentials = {"username": "lab_user", "password": "test-password"}
    assert anonymous_client.post("/auth/register", json=credentials).status_code == 201
    response = anonymous_client.post("/auth/login", json=credentials)
    assert response.status_code == 200
    anonymous_client.headers["Authorization"] = "Bearer " + response.json()["access_token"]
    return anonymous_client
