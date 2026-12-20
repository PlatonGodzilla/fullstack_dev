from fastapi import Depends, FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .database import get_db
from .routers import auth, family, medicines

app = FastAPI(title="Близкие — API", version="0.4.0")
app.include_router(auth.router)
app.include_router(family.router)
app.include_router(medicines.router)


@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, error: RequestValidationError):
    # Не возвращаем введённые значения: только поля и описание ошибок.
    return JSONResponse(status_code=422, content={
        "detail": "Проверьте поля запроса.",
        "errors": [
            {"field": ".".join(str(part) for part in item["loc"]), "message": item["msg"]}
            for item in error.errors()
        ],
    })


@app.exception_handler(SQLAlchemyError)
async def database_error(request: Request, error: SQLAlchemyError):
    return JSONResponse(status_code=503, content={
        "detail": "База данных недоступна или не подготовлена. Проверьте запуск PostgreSQL и создание таблиц.",
    })


@app.get("/health", tags=["Проверка"])
def health(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))
    return {"status": "ok"}
