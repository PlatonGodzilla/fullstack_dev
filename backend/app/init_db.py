from . import models  # Регистрирует модели таблиц перед create_all.
from .database import Base, engine


def main():
    Base.metadata.create_all(engine)
    print("Таблицы созданы. Существующие данные сохранены.")


if __name__ == "__main__":
    main()
