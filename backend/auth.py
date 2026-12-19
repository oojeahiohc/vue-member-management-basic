import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pwdlib import PasswordHash

load_dotenv()
router = APIRouter()
secret = os.environ["JWT_SECRET"]
admin_hash = os.environ["ADMIN_HASH"]
passwords = PasswordHash.recommended()
bearer = OAuth2PasswordBearer(tokenUrl="token")


def unauthorized():
    return HTTPException(401, "인증이 필요합니다.", headers={"WWW-Authenticate": "Bearer"})


# 1. 관리자 비밀번호를 검증하고 15분 동안 유효한 토큰을 발급한다.
@router.post("/token")
def login(form: OAuth2PasswordRequestForm = Depends()):
    if not passwords.verify(form.password, admin_hash) or form.username != "admin":
        raise unauthorized()
    expires = datetime.now(timezone.utc) + timedelta(minutes=15)
    token = jwt.encode({"sub": "admin", "exp": expires}, secret, algorithm="HS256")
    return {"access_token": token, "token_type": "bearer"}


# 2. 보호된 요청마다 서명, 만료 시간과 사용자를 확인한다.
def current_user(token: str = Depends(bearer)):
    try:
        data = jwt.decode(token, secret, algorithms=["HS256"], options={"require": ["sub", "exp"]})
    except jwt.InvalidTokenError:
        raise unauthorized()
    if data["sub"] != "admin":
        raise unauthorized()
    return data["sub"]