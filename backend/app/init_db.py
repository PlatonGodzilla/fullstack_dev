from sqlalchemy import text

from . import models  # Регистрирует модели таблиц перед create_all.
from .database import Base, engine


def main():
    with engine.begin() as connection:
        Base.metadata.create_all(connection)
        # create_all не добавляет столбцы в уже существующие таблицы.
        connection.execute(text(
            "ALTER TABLE family_members ADD COLUMN IF NOT EXISTS owner_id INTEGER REFERENCES users(id)"
        ))
        connection.execute(text(
            "CREATE INDEX IF NOT EXISTS ix_family_members_owner_id ON family_members (owner_id)"
        ))
    print("Таблицы созданы. Существующие данные сохранены.")


if __name__ == "__main__":
    main()
