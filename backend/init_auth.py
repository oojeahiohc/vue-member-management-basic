from getpass import getpass
from secrets import token_urlsafe
from pwdlib import PasswordHash

password = getpass("관리자 비밀번호: ")
if len(password) < 15:
    raise SystemExit("15자 이상 입력하세요.")
digest = PasswordHash.recommended().hash(password)
# 기존 환경 파일을 덮어쓰지 않는다.
with open(".env", "x", encoding="utf-8") as env:
    env.write(f"JWT_SECRET={token_urlsafe(48)}\nADMIN_HASH={digest}\n")