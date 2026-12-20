from datetime import UTC, datetime
from typing import Annotated

from fastapi import APIRouter, Cookie, HTTPException, Response
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from ..auth import (
    COOKIE_SECURE, REFRESH_COOKIE, REFRESH_SECONDS, CurrentUser, DbSession,
    create_session, dummy_hash, find_refresh_session, make_access_token, password_hash, unauthorized,
)
from ..models import User
from ..schemas import AccessToken, Credentials, UserRead

router = APIRouter(prefix="/auth", tags=["Аккаунт"])
RefreshCookie = Annotated[str | None, Cookie(alias=REFRESH_COOKIE)]


@router.post("/register", response_model=UserRead, status_code=201)
def register(data: Credentials, db: DbSession):
    user = User(username=data.username.lower(), password_hash=password_hash.hash(data.password))
    db.add(user)
    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(status_code=409, detail="Этот логин уже занят.") from None
    db.refresh(user)
    return user


@router.post("/login", response_model=AccessToken)
def login(data: Credentials, db: DbSession, response: Response, refresh: RefreshCookie = None):
    user = db.scalar(select(User).where(User.username == data.username.lower()))
    valid = password_hash.verify(data.password, user.password_hash if user else dummy_hash)
    if user is None or not valid:
        raise unauthorized("Неверный логин или пароль.")

    # Повторный вход в этом браузере закрывает предыдущую сессию.
    old_session = find_refresh_session(db, refresh)
    if old_session is not None:
        db.delete(old_session)

    session, refresh_token = create_session(db, user)
    response.set_cookie(
        REFRESH_COOKIE, refresh_token, max_age=REFRESH_SECONDS,
        httponly=True, secure=COOKIE_SECURE, samesite="strict",
    )
    response.headers["Cache-Control"] = "no-store"
    return make_access_token(session)


@router.post("/refresh", response_model=AccessToken)
def refresh_access(db: DbSession, response: Response, refresh: RefreshCookie = None):
    session = find_refresh_session(db, refresh)
    if session is None or session.expires_at <= datetime.now(UTC):
        raise unauthorized("Сессия истекла или закрыта. Войдите снова.")
    response.headers["Cache-Control"] = "no-store"
    return make_access_token(session)


@router.get("/me", response_model=UserRead)
def me(user: CurrentUser, response: Response):
    response.headers["Cache-Control"] = "no-store"
    return user


@router.post("/logout", status_code=204)
def logout(db: DbSession, refresh: RefreshCookie = None):
    session = find_refresh_session(db, refresh)
    if session is not None:
        db.delete(session)
        db.commit()
    response = Response(status_code=204)
    response.delete_cookie(REFRESH_COOKIE, httponly=True, secure=COOKIE_SECURE, samesite="strict")
    return response
