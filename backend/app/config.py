import os
from pathlib import Path

from dotenv import load_dotenv
from sqlalchemy import URL

# Путь не зависит от папки, из которой запущен Python.
load_dotenv(Path(__file__).resolve().parents[1] / ".env")


def required_env(name: str) -> str:
    value = os.getenv(name)
    if not value:
        raise RuntimeError(f"Задайте {name} в backend/.env (образец: .env.example)")
    return value


# URL.create корректно обрабатывает даже специальные символы в пароле.
DATABASE_URL = URL.create(
    drivername="postgresql+psycopg",
    username=required_env("POSTGRES_USER"),
    password=required_env("POSTGRES_PASSWORD"),
    host=required_env("POSTGRES_HOST"),
    port=int(required_env("POSTGRES_PORT")),
    database=required_env("POSTGRES_DB"),
)
