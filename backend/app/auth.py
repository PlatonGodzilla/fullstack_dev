import os
from datetime import UTC, datetime, timedelta
from hashlib import sha256
from secrets import token_urlsafe
from typing import Annotated
from uuid import uuid4

import jwt
from fastapi import Depends, HTTPException
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import required_env
from .database import get_db
from .models import RefreshSession, User
from .schemas import AccessToken

AUTH_SECRET = required_env("AUTH_SECRET")
if len(AUTH_SECRET.encode()) < 32:
    raise RuntimeError("AUTH_SECRET должен быть случайным ключом длиной не менее 32 байт.")

ACCESS_SECONDS = 15 * 60
REFRESH_SECONDS = 7 * 24 * 60 * 60
REFRESH_COOKIE = "blizkie_refresh"
COOKIE_SECURE = os.getenv("AUTH_COOKIE_SECURE", "false").lower() == "true"

password_hash = PasswordHash.recommended()
dummy_hash = password_hash.hash(token_urlsafe(32))
bearer = HTTPBearer(auto_error=False)
DbSession = Annotated[Session, Depends(get_db)]


def unauthorized(detail: str):
    return HTTPException(status_code=401, detail=detail, headers={"WWW-Authenticate": "Bearer"})


def hash_refresh(token: str) -> str:
    return sha256(token.encode()).hexdigest()


def create_session(db: Session, user: User):
    refresh = token_urlsafe(32)
    session = RefreshSession(
        id=uuid4().hex,
        user_id=user.id,
        token_hash=hash_refresh(refresh),
        expires_at=datetime.now(UTC) + timedelta(seconds=REFRESH_SECONDS),
    )
    db.add(session)
    db.commit()
    return session, refresh


def make_access_token(session: RefreshSession) -> AccessToken:
    now = datetime.now(UTC)
    expires_at = min(now + timedelta(seconds=ACCESS_SECONDS), session.expires_at)
    token = jwt.encode(
        {"sub": str(session.user_id), "sid": session.id, "exp": expires_at},
        AUTH_SECRET,
        algorithm="HS256",
    )
    return AccessToken(access_token=token, expires_in=max(0, int((expires_at - now).total_seconds())))


def find_refresh_session(db: Session, refresh: str | None):
    if refresh:
        return db.scalar(select(RefreshSession).where(RefreshSession.token_hash == hash_refresh(refresh)))
    return None


def get_current_user(
    db: DbSession,
    authorization: Annotated[HTTPAuthorizationCredentials | None, Depends(bearer)],
) -> User:
    failure = unauthorized("Войдите в аккаунт. Токен отсутствует, недействителен или истёк.")
    if authorization is None:
        raise failure
    try:
        claims = jwt.decode(
            authorization.credentials, AUTH_SECRET, algorithms=["HS256"],
            options={"require": ["sub", "sid", "exp"]},
        )
        user_id = int(claims["sub"])
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise failure from None

    session = db.get(RefreshSession, claims["sid"])
    if session is None or session.user_id != user_id or session.expires_at <= datetime.now(UTC):
        raise failure
    user = db.get(User, user_id)
    if user is None:
        raise failure
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]
