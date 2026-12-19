# 11. 인증과 Router 제어

### 인증과 인가

- 인증(Authentication): 사용자가 누구인지 확인하는 과정
- 인가(Authorization): 인증된 사용자에게 어떤 작업을 허용할지 판단하는 과정

| 구분 | 인증(Authentication) | 인가(Authorization) |
|---|---|---|
| 목적 | 사용자 신원 확인 | 사용자 접근 권한 확인 |
| 확인 대상 | 아이디, 비밀번호, Token 등 | 사용자 역할, 접근 권한 등 |
| 예시 | 로그인 | 관리자만 회원 삭제 가능 |

- 이번 실습에서는 관리자만 모든 회원 관리 기능을 사용할 수 있도록 구현한다.
- Vue Router는 화면 이동을 제어하고 FastAPI는 실제 API 접근을 검사한다.

### Session과 JWT

#### Session

- 서버가 사용자의 로그인 상태를 저장하고 관리하는 인증 방식
- 로그인에 성공하면 서버는 Session을 생성하고 Client에 Session ID를 전달한다.
- 이후 Client는 요청마다 Session ID를 전달하고 서버는 저장된 Session을 조회하여 인증한다.

```text
로그인
→ 서버에 Session 저장
→ Session ID 발급
→ Client에 Session ID 저장
→ 이후 요청마다 Session ID 전달
→ 서버에서 Session 조회
→ 인증 확인
```

#### Token

- 서버가 사용자의 인증을 확인한 후 발급하는 증표
- Client는 이후 요청에 Token을 포함하여 자신이 인증된 사용자임을 증명한다.

#### JWT

- JWT(JSON Web Token)는 사용자 정보와 만료 시간 등을 JSON 기반으로 담을 수 있는 표준 Token 형식
- 일반적으로 서버는 서명을 통해 Token의 위변조 여부를 검증한다.

```text
로그인
→ JWT 발급
→ Client에 JWT 저장
→ 이후 요청마다 JWT 전달
→ 서버에서 JWT 서명과 만료 시간 검증
→ 인증 확인
```

#### Stateful과 Stateless

| 구분 | Stateful(상태 유지) | Stateless(무상태) |
|---|---|---|
| 의미 | 서버가 이전 요청의 상태를 저장하고 관리 | 각 요청에 포함된 정보로 독립적으로 처리 |
| 대표적인 인증 방식 | Session 기반 인증 | JWT 기반 인증 |
| 로그인 시 | 서버에 Session 저장 후 Session ID 발급 | JWT 발급 |
| 이후 요청 시 | Client가 Session ID 전달 | Client가 JWT 전달 |
| 인증 확인 | 서버에 저장된 Session 조회 | JWT의 서명과 만료 시간 등 검증 |
| 서버의 로그인 상태 저장 | 필요 | 일반적으로 불필요 |

- Stateful은 서버가 로그인 상태를 기억하는 방식이다.
- Stateless는 요청마다 전달받은 인증 정보를 검증하는 방식이다.

#### 인증 방식 선택

| 구분 | 적합한 상황 | 사용 예시 |
|---|---|---|
| Session | 서버에서 로그인 상태를 직접 관리하고 즉시 로그아웃이나 접근 차단이 필요한 경우 | 관리자 페이지, 사내 업무 시스템 |
| JWT | 여러 서버에서 인증 정보를 검증하거나 다양한 Client에 API를 제공하는 경우 | 모바일 Application, 외부 API 서비스, 마이크로서비스 |

- Frontend와 Backend가 분리되어 있어도 Session 방식을 사용할 수 있다.

#### 여러 서버에서의 인증 처리

```text
A 서버: 로그인 및 인증 담당
B 서버: 회원 관리 담당
C 서버: 주문 관리 담당
```

- A 서버에서 로그인한 사용자가 B 서버와 C 서버의 기능을 사용하는 경우

| 방식 | 인증 방법 |
|---|---|
| Session | Redis나 Database 등의 공통 저장소에서 Session ID로 로그인 정보 조회 |
| JWT | 각 서버가 사전에 설정된 검증 키를 이용하여 JWT의 유효성 검증 |

### JWT 구조

- 일반적인 서명 방식의 JWT는 세 부분으로 구성된다.

```text
Header.Payload.Signature
```

| 구성 요소 | 설명 |
|---|---|
| Header | 서명 알고리즘, Token 타입 등의 정보 |
| Payload | 사용자 ID, 권한, 만료 시간 등의 정보 |
| Signature | Token의 위변조 여부를 검증하기 위한 서명 |

#### Header

```json
{
    "alg": "HS256",
    "typ": "JWT"
}
```

- `alg`: 서명에 사용하는 알고리즘
- `typ`: Token 타입

#### Payload

```json
{
    "sub": "admin",
    "exp": 1893456000
}
```

- `sub`: Token의 대상이 되는 사용자 식별자
- `exp`: Token 만료 시각을 나타내는 Unix Timestamp
- `Claim`: Payload에 포함되는 개별 정보

- 일반적인 서명 방식의 JWT는 내용을 읽을 수 있으므로 비밀번호나 비밀 키 등의 민감한 정보를 저장하지 않는다.

#### Signature

- Header와 Payload를 기반으로 비밀 키를 이용하여 생성한 서명
- 서버는 서명을 검증하여 Token의 위변조 여부를 확인한다.

### JWT_SECRET과 JWT

- 이번 실습에서는 HS256 알고리즘을 사용한다.
- 서버는 JWT_SECRET을 이용하여 JWT의 서명을 생성하고 검증한다.

| 구분 | JWT_SECRET | JWT |
|---|---|---|
| 생성 시점 | 서버의 인증 환경 초기 설정 시 | 사용자 로그인 시 |
| 저장 위치 | 서버의 `.env` | Browser의 `sessionStorage` |
| 사용자별 구분 | 서버에서 공통 사용 | 로그인 시 발급 |
| 역할 | JWT 서명 생성 및 검증 | 사용자 인증 증표 |
| 로그아웃 시 | 유지 | Client에서 삭제 |

- JWT_SECRET은 사용자마다 생성하지 않는다.
- 서버를 재시작해도 기존 JWT_SECRET을 불러와 사용한다.
- JWT_SECRET을 변경하면 기존 키로 발급한 JWT는 새로운 키로 검증할 수 없다.

#### JWT 인증 처리 과정

1. 사용자가 아이디와 비밀번호를 입력한다.
2. 서버가 아이디와 비밀번호를 검증한다.
3. 사용자 정보와 만료 시간을 Payload에 포함한다.
4. JWT_SECRET을 이용하여 서명을 생성하고 JWT를 발급한다.
5. Browser가 JWT를 저장한다.
6. 이후 HTTP Request마다 JWT를 서버에 전달한다.
7. 서버는 JWT_SECRET을 이용하여 서명과 만료 시간 등을 검증한다.
8. 인증에 성공하면 요청한 API를 실행한다.

### Password Hashing

- Hashing은 데이터를 일정한 규칙에 따라 해시값으로 변환하는 단방향 처리 방식이다.
- 비밀번호는 원본 그대로 저장하지 않고 해시값으로 변환하여 저장한다.
- 로그인 시 사용자가 입력한 비밀번호가 저장된 해시값과 일치하는지 검증한다.

```python
from pwdlib import PasswordHash

passwords = PasswordHash.recommended()

# 비밀번호 해시 생성
digest = passwords.hash(password)

# 입력한 비밀번호 검증
passwords.verify(password, digest)
```

- `PasswordHash.recommended()`: 권장 비밀번호 해시 설정 사용
- `hash()`: 비밀번호 해시 생성
- `verify()`: 입력한 비밀번호와 저장된 비밀번호 해시의 일치 여부 검증
- `Argon2`: 비밀번호 저장에 사용하는 해시 알고리즘

### Backend Environment Variable

- 서버에서 사용하는 비밀 키와 설정 정보를 `.env` 파일에 저장한다.
- Frontend의 `.env`와 Backend의 `.env`는 각각 별도로 관리한다.

```text
vue/
├── backend/
│   └── .env
└── frontend/
    └── .env
```

| 파일 | 환경 변수 | 역할 |
|---|---|---|
| frontend/.env | VITE_API_BASE_URL | Backend API 주소 |
| backend/.env | JWT_SECRET | JWT 서명 생성 및 검증에 사용할 비밀 키 |
| backend/.env | ADMIN_HASH | 관리자 비밀번호를 해시 처리한 값 |

- 이번 실습에서는 관리자 아이디를 `admin`으로 고정한다.
- 관리자 비밀번호 해시는 backend/.env에 저장한다.
- 일반적인 서비스에서는 사용자 아이디와 비밀번호 해시를 Database에서 관리할 수 있다.
- Frontend의 VITE_ 환경 변수는 Browser에 노출될 수 있으므로 서버 비밀 키를 저장하지 않는다.

#### 환경 변수 불러오기

```python
import os
from dotenv import load_dotenv

load_dotenv()

secret = os.environ["JWT_SECRET"]
admin_hash = os.environ["ADMIN_HASH"]
```

- `load_dotenv()`: .env 파일의 값을 환경 변수로 불러온다.
- `os.environ`: Python에서 환경 변수에 접근할 때 사용한다.

### Authorization Header

- Client가 서버에 인증 정보를 전달할 때 사용하는 HTTP Request Header
- 이번 실습에서는 Bearer 인증 방식을 사용한다.

```text
Authorization: Bearer 발급받은JWT
```

- `Authorization`: 인증 정보를 전달하는 Header
- `Bearer`: 전달한 Token을 인증 증표로 사용한다는 의미

```javascript
config.headers.Authorization = 'Bearer ' + token
```

- 로그인 요청을 제외한 회원 API 요청에 JWT를 포함한다.

### FastAPI Dependency Injection

- Dependency Injection(의존성 주입)은 함수가 실행되기 위해 필요한 객체나 처리 결과를 외부에서 제공하는 방식이다.
- FastAPI에서는 `Depends()`를 이용하여 의존성을 지정할 수 있다.
- 여러 API에서 반복되는 인증 확인이나 Database 연결 등의 공통 처리에 사용할 수 있다.

```python
from fastapi import Depends

@app.get("/members", dependencies=[Depends(current_user)])
def get_members():
    return []
```

- `Depends()`: FastAPI에서 의존성을 지정하는 함수
- `current_user`: JWT를 검증하고 현재 사용자를 확인하는 함수
- `dependencies`: API 함수 실행 전에 처리할 의존성을 지정하는 옵션

```text
GET /members 요청
→ current_user() 실행
→ JWT 검증
→ 인증 성공 시 get_members() 실행
→ 인증 실패 시 401 반환
```

#### 공개 API와 인증이 필요한 API

- 공개 API는 기존 로그인 인증 없이 요청할 수 있는 API를 의미한다.
- 로그인 API는 아직 JWT가 없는 사용자도 요청할 수 있어야 한다.
- 로그인 API에서도 아이디와 비밀번호 검증은 수행한다.

| HTTP Method | URL | 기존 JWT 필요 여부 |
|---|---|---|
| POST | /token | X |
| GET | /members | O |
| GET | /members/{member_id} | O |
| POST | /members | O |
| PUT | /members/{member_id} | O |
| DELETE | /members/{member_id} | O |

### APIRouter

- 관련된 API를 별도의 Router 객체로 묶어 관리하는 기능
- 인증 API를 auth.py에 작성하고 main.py에서 등록할 수 있다.

```python
# auth.py
from fastapi import APIRouter

router = APIRouter()
```

```python
# main.py
from auth import router as auth_router

app.include_router(auth_router)
```

- `APIRouter()`: Router 객체 생성
- `include_router()`: 별도로 작성한 Router를 FastAPI Application에 등록
- `as auth_router`: import한 router를 auth_router라는 이름으로 사용

### OAuth2PasswordRequestForm과 OAuth2PasswordBearer

#### OAuth2PasswordRequestForm

- 로그인 요청에서 Form Data로 전달된 아이디와 비밀번호를 받는 기능

```python
from fastapi.security import OAuth2PasswordRequestForm

@router.post("/token")
def login(form: OAuth2PasswordRequestForm = Depends()):
    print(form.username)
```

- `form.username`: 전달받은 아이디
- `form.password`: 전달받은 비밀번호

#### OAuth2PasswordBearer

- HTTP Request의 Authorization Header에서 Bearer Token을 추출하는 기능

```python
from fastapi.security import OAuth2PasswordBearer

bearer = OAuth2PasswordBearer(tokenUrl="token")
```

- `tokenUrl`: Token을 발급하는 API 경로를 지정한다.
- OAuth2PasswordBearer는 Token을 추출하고 실제 JWT 검증은 current_user()에서 처리한다.

### sessionStorage

- Browser에서 현재 탭의 데이터를 저장할 수 있는 Web Storage
- 같은 탭에서 새로고침하더라도 저장된 데이터가 유지된다.
- 일반적으로 해당 탭을 닫으면 저장된 데이터가 삭제된다.

```javascript
// 데이터 저장
sessionStorage.setItem('accessToken', token)

// 데이터 조회
sessionStorage.getItem('accessToken')

// 데이터 삭제
sessionStorage.removeItem('accessToken')
```

| 메서드 | 역할 |
|---|---|
| setItem() | 데이터 저장 |
| getItem() | 데이터 조회 |
| removeItem() | 특정 데이터 삭제 |
| clear() | 해당 Storage의 전체 데이터 삭제 |

#### Pinia와 sessionStorage

- Pinia Store는 Application에서 로그인 상태를 반응형으로 관리한다.
- sessionStorage는 Browser를 새로고침했을 때 Token을 다시 가져오기 위해 사용한다.

```javascript
const accessToken = ref(sessionStorage.getItem('accessToken') ?? '')
```

- 저장된 Token이 있으면 해당 값으로 초기화한다.
- 저장된 Token이 없으면 빈 문자열로 초기화한다.

| 구분 | Pinia Store | sessionStorage |
|---|---|---|
| 저장 위치 | JavaScript 메모리 | Browser Web Storage |
| 반응형 상태 관리 | O | X |
| 화면 이동 시 유지 | O | O |
| 새로고침 시 유지 | X | O |
| 일반적인 탭 종료 시 유지 | X | X |

- sessionStorage는 JavaScript에서 접근할 수 있으므로 XSS에 의해 Token이 노출될 위험이 있다.
- Token 보유 여부만으로 실제 인증의 유효성을 보장할 수 없으므로 서버에서 반드시 검증한다.

### Axios Interceptor

- HTTP Request가 서버에 전달되기 전이나 Response가 호출한 코드에 전달되기 전에 공통 작업을 처리하는 기능

| 구분 | 실행 시점 | 사용 예시 |
|---|---|---|
| Request Interceptor | HTTP Request 전송 전 | JWT 첨부 |
| Response Interceptor | HTTP Response 수신 후 | 인증 오류 처리 |

#### Request Interceptor

```javascript
http.interceptors.request.use(config => {
    const token = useAuthStore().accessToken

    if (token && config.url !== '/token') {
        config.headers.Authorization = 'Bearer ' + token
    }

    return config
})
```

- `config`: HTTP Request에 필요한 URL, Method, Header 등의 설정 정보
- `config.url`: 요청할 API 경로
- `config.headers`: Request Header
- `return config`: 변경한 설정 정보를 반환하여 요청을 계속 진행한다.

- Pinia가 등록되기 전에 Store에 접근하는 문제를 방지하기 위해 HTTP Request가 발생하는 시점에 Store를 가져온다.
- 요청마다 현재 Store에 저장된 최신 Token을 가져온다.

#### Response Interceptor

```javascript
http.interceptors.response.use(
    response => response,
    error => {
        return Promise.reject(error)
    }
)
```

- 첫 번째 함수는 정상 Response를 처리한다.
- 두 번째 함수는 오류 Response 등을 처리한다.
- `Promise.reject(error)`를 반환하면 API를 호출한 곳의 catch에서도 오류를 처리할 수 있다.

### Router Meta와 Navigation Guard

#### Route Meta

- 각 Route에 추가적인 설정 정보를 저장하는 기능

```javascript
{
    path: '/members',
    meta: { requiresAuth: true },
    component: MemberListView
}
```

- `meta`: Route에 추가 정보를 정의하는 속성
- `requiresAuth`: 해당 화면에 인증이 필요한지를 표시하기 위해 개발자가 지정한 속성

#### Navigation Guard

- 화면 이동 전후에 특정 Logic을 실행하거나 화면 이동을 제어하는 기능

```javascript
router.beforeEach(to => {
    if (to.meta.requiresAuth && !useAuthStore().isAuthenticated) {
        return {
            path: '/login',
            query: { redirect: to.fullPath }
        }
    }
})
```

- `beforeEach()`: 각 화면으로 이동하기 전에 실행되는 전역 Navigation Guard
- `to`: 이동하려는 Route 정보
- `to.meta.requiresAuth`: 이동하려는 화면의 인증 필요 여부
- `to.fullPath`: 이동하려는 전체 경로
- `query`: URL의 Query String에 전달할 데이터

#### 로그인 후 기존 화면 복귀

- 로그인 성공 후 기존에 접근하려던 회원 화면으로 이동한다.
- 허용된 회원 경로가 아니면 회원 목록으로 이동한다.

```text
/members/1/edit 접근
→ 로그인 상태 확인
→ /login?redirect=/members/1/edit 이동
→ 로그인 성공
→ /members/1/edit 복귀
```

#### router.push()와 router.replace()

| 구분 | 설명 |
|---|---|
| router.push() | 기존 방문 기록을 유지하고 새로운 화면으로 이동 |
| router.replace() | 현재 방문 기록을 새로운 화면으로 교체 |

- 로그인 성공 후 router.replace()를 사용하면 현재 로그인 화면의 방문 기록을 이동할 화면으로 교체할 수 있다.

### 인증 오류와 로그아웃

| HTTP Status Code | 의미 | 사용 예시 |
|---|---|---|
| 401 Unauthorized | 인증 실패 | Token 누락, 만료, 위변조, 로그인 실패 |
| 403 Forbidden | 접근 권한 부족 | 일반 사용자가 관리자 기능에 접근 |

- 로그아웃하면 Pinia Store와 sessionStorage에 저장된 JWT를 삭제한다.
- Backend의 `.env`와 JWT_SECRET, ADMIN_HASH는 삭제되지 않는다.
- 이미 발급된 JWT는 로그아웃하더라도 만료 전까지 유효할 수 있다.
    - 로그아웃 시 Token을 즉시 무효화하려면 서버에서 폐기된 Token 목록(Blacklist)을 관리하는 등의 추가 처리가 필요하다.

---
---
<br><br>

# 11. JWT를 이용한 관리자 인증과 Router 접근 제어

- 관리자 로그인과 로그아웃 기능을 구현한다.
- 로그인에 성공하면 FastAPI에서 JWT를 발급한다.
- Pinia Store와 sessionStorage를 이용하여 로그인 상태를 관리한다.
- Axios Interceptor를 이용하여 HTTP Request에 JWT를 첨부한다.
- Navigation Guard를 이용하여 로그인하지 않은 사용자의 회원 화면 접근을 제한한다.
- FastAPI에서 JWT를 검증하여 회원 API를 보호한다.

### 1. 프로젝트 구조 확인

```text
vue/
├── backend/
│   ├── .venv/
│   ├── .env
│   ├── auth.py
│   ├── init_auth.py
│   ├── main.py
│   ├── member.db
│   └── requirements.txt
├── frontend/
│   ├── .env
│   └── src/
│       ├── api/
│       │   ├── authApi.js
│       │   ├── http.js
│       │   └── memberApi.js
│       ├── components/
│       ├── stores/
│       │   ├── authStore.js
│       │   └── memberStore.js
│       ├── views/
│       │   ├── LoginView.vue
│       │   ├── MemberCreateView.vue
│       │   ├── MemberDetailView.vue
│       │   ├── MemberEditView.vue
│       │   ├── MemberListView.vue
│       │   └── NotFoundView.vue
│       ├── router/
│       │   └── index.js
│       ├── App.vue
│       └── main.js
├── docs/
├── .gitignore
└── README.md
```

#### 변경 파일

| 파일 | 변경 내용 |
|---|---|
| backend/requirements.txt | 인증 관련 의존성 추가 |
| backend/init_auth.py | JWT 비밀 키 및 관리자 비밀번호 해시 생성 |
| backend/.env | 인증 환경 변수 저장 |
| backend/auth.py | 로그인 및 JWT 발급·검증 |
| backend/main.py | 인증 Router 등록 및 회원 API 보호 |
| frontend/src/stores/authStore.js | 로그인 상태 및 Token 관리 |
| frontend/src/api/authApi.js | 로그인 API 요청 |
| frontend/src/api/http.js | Axios Interceptor 설정 |
| frontend/src/views/LoginView.vue | 로그인 화면 구현 |
| frontend/src/router/index.js | 로그인 Route와 Navigation Guard 설정 |
| frontend/src/App.vue | 로그인 상태에 따른 메뉴 표시 및 로그아웃 구현 |

### 2. Backend 인증 의존성 설치

- [requirements.txt](../backend/requirements.txt)
- 기존 FastAPI 관련 패키지에 인증 관련 패키지를 추가한다.

| 패키지 | 설명 |
|---|---|
| PyJWT | JWT를 생성하고 서명과 만료 시간 등을 검증하는 라이브러리 |
| pwdlib[argon2] | Argon2 알고리즘을 이용하여 비밀번호를 해시 처리하고 검증하는 라이브러리 |
| python-multipart | Form Data로 전달된 로그인 정보나 업로드 파일 등을 처리하기 위한 라이브러리 |
| python-dotenv | `.env` 파일에 저장된 환경 변수를 불러오는 라이브러리 |

<details>
<summary>backend/requirements.txt 전체 코드</summary>

```text
fastapi
uvicorn[standard]
PyJWT
pwdlib[argon2]
python-multipart
python-dotenv
```

</details>

- 프로젝트 Root에서 Backend 가상 환경 활성화 및 의존성 설치

```bash
cd backend
source .venv/Scripts/activate
python -m pip install -r requirements.txt
python -m pip list
```

### 3. JWT 비밀 키와 관리자 비밀번호 초기 설정

- [init_auth.py](../backend/init_auth.py)
- 관리자 비밀번호를 입력받는다.
- 입력한 비밀번호를 Argon2 알고리즘으로 해시 처리한다.
- JWT 서명 생성과 검증에 사용할 비밀 키를 무작위로 생성한다.
- backend/.env 파일을 자동 생성하여 저장한다.

<details>
<summary>backend/init_auth.py 전체 코드</summary>

```python
from getpass import getpass
from secrets import token_urlsafe
from pwdlib import PasswordHash

# 1. 관리자 비밀번호 입력
password = getpass("관리자 비밀번호: ")

# 2. 비밀번호 최소 길이 확인
if len(password) < 15:
    raise SystemExit("15자 이상 입력하세요.")

# 3. 관리자 비밀번호 해시 생성
digest = PasswordHash.recommended().hash(password)

# 4. JWT 비밀 키와 관리자 비밀번호 해시를 환경 파일에 저장한다.
# 기존 환경 파일을 덮어쓰지 않는다.
with open(".env", "x", encoding="utf-8") as env:
    env.write(f"JWT_SECRET={token_urlsafe(48)}\nADMIN_HASH={digest}\n")
```

</details>

#### 초기 설정 실행

- 가상 환경이 활성화된 backend 디렉터리에서 실행한다.

```bash
python init_auth.py
```

- 관리자 비밀번호를 15자 이상 입력한다.
- getpass()를 사용하므로 비밀번호 입력 시 화면에 입력한 문자가 표시되지 않는다.

| 코드 | 설명 |
|---|---|
| `getpass()` | 입력한 비밀번호를 화면에 표시하지 않고 입력받는다. |
| `len(password)` | 비밀번호 길이 확인 |
| `PasswordHash.recommended().hash()` | 비밀번호 해시 생성 |
| `token_urlsafe(48)` | 48바이트의 무작위 데이터를 기반으로 비밀 키 생성 |
| `open(".env", "x")` | 파일이 존재하지 않는 경우에만 새로 생성 |
| `env.write()` | 생성한 값을 파일에 작성 |
| `\n` | 줄바꿈 |

#### 자동 생성되는 환경 변수

```text
JWT_SECRET=자동으로 생성된 JWT 비밀 키
ADMIN_HASH=입력한 관리자 비밀번호의 해시값
```

- JWT_SECRET은 init_auth.py를 최초 실행하여 환경 파일을 생성할 때 만들어진다.
- 이후 서버를 재시작하거나 로그인할 때는 기존 값을 사용한다.
- 이미 .env 파일이 존재하면 FileExistsError가 발생하며 기존 파일은 그대로 유지된다.
- 인증 정보가 이미 설정되어 있다면 다시 실행할 필요가 없다.
- backend/.env가 Git 관리 대상에서 제외되어 있는지 확인한다.

### 4. JWT 발급 및 검증 API 구현

- [auth.py](../backend/auth.py)
- 환경 변수에서 JWT_SECRET과 ADMIN_HASH를 가져온다.
- 관리자 아이디는 `admin`으로 고정한다.
- 로그인 성공 시 15분 동안 유효한 JWT를 발급한다.
- 회원 API 요청 시 JWT의 서명, 만료 시간, 사용자 정보를 검증한다.

<details>
<summary>backend/auth.py 전체 코드</summary>

```python
import os
from datetime import datetime, timedelta, timezone

import jwt
from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from pwdlib import PasswordHash

# 1. .env 파일의 환경 변수 불러오기
load_dotenv()

# 2. 인증 관련 API를 관리할 Router 생성
router = APIRouter()

# 3. JWT 비밀 키와 관리자 비밀번호 해시 가져오기
secret = os.environ["JWT_SECRET"]
admin_hash = os.environ["ADMIN_HASH"]

# 4. 비밀번호 검증 객체와 Bearer Token 추출 객체 생성
passwords = PasswordHash.recommended()
bearer = OAuth2PasswordBearer(tokenUrl="token")


# 5. 인증 실패 시 사용할 HTTPException 생성
def unauthorized():
    return HTTPException(
        status_code=401,
        detail="인증이 필요합니다.",
        headers={"WWW-Authenticate": "Bearer"}
    )


# 6. 관리자 비밀번호를 검증하고 15분 동안 유효한 토큰을 발급한다.
@router.post("/token")
def login(form: OAuth2PasswordRequestForm = Depends()):
    # 입력한 비밀번호와 관리자 아이디 확인
    if not passwords.verify(form.password, admin_hash) or form.username != "admin":
        raise unauthorized()

    # 현재 UTC 시간으로부터 15분 후 만료
    expires = datetime.now(timezone.utc) + timedelta(minutes=15)

    # 사용자 정보와 만료 시간을 포함한 JWT 생성
    token = jwt.encode(
        {"sub": "admin", "exp": expires},
        secret,
        algorithm="HS256"
    )

    # 로그인 성공 시 Access Token 반환
    return {
        "access_token": token,
        "token_type": "bearer"
    }


# 7. 보호된 요청마다 서명, 만료 시간과 사용자를 확인한다.
def current_user(token: str = Depends(bearer)):
    try:
        # JWT 서명과 만료 시간 검증 및 Payload 가져오기
        data = jwt.decode(
            token,
            secret,
            algorithms=["HS256"],
            options={"require": ["sub", "exp"]}
        )
    except jwt.InvalidTokenError:
        raise unauthorized()

    # 관리자 계정인지 확인
    if data["sub"] != "admin":
        raise unauthorized()

    return data["sub"]
```

</details>

#### JWT 생성 및 검증 메서드

| 코드 | 역할 |
|---|---|
| `jwt.encode()` | Payload와 비밀 키를 이용하여 JWT 생성 |
| `jwt.decode()` | JWT의 서명과 만료 시간 등을 검증하고 Payload 반환 |
| `datetime.now(timezone.utc)` | 현재 UTC 시간 가져오기 |
| `timedelta(minutes=15)` | 15분의 시간 간격 생성 |
| `jwt.InvalidTokenError` | 유효하지 않은 JWT와 관련된 예외 |
| `options={"require": ["sub", "exp"]}` | sub와 exp 항목을 필수로 지정 |

#### 관리자 계정 정보

| 구분 | 설정 |
|---|---|
| 아이디 | admin |
| 비밀번호 | init_auth.py 실행 시 입력한 비밀번호 |
| 비밀번호 해시 저장 위치 | backend/.env의 ADMIN_HASH |
| JWT 비밀 키 저장 위치 | backend/.env의 JWT_SECRET |
| JWT 유효 시간 | 15분 |
| JWT 서명 알고리즘 | HS256 |

### 5. 회원 CRUD API에 인증 의존성 적용

- [main.py](../backend/main.py)
- 기존 회원 CRUD API와 SQLite 처리 Logic은 유지한다.
- Depends를 추가로 import한다.
- auth.py의 인증 Router와 current_user 함수를 가져온다.
- app.include_router()로 인증 Router를 등록한다.
- 회원 CRUD API 5개에 `dependencies=[Depends(current_user)]`를 추가한다.

#### 변경 전

```python
@app.get("/members")
def get_members():
```

#### 변경 후

```python
@app.get("/members", dependencies=[Depends(current_user)])
def get_members():
```

- 회원 목록 조회 함수가 실행되기 전에 current_user()가 실행되어 JWT를 검증한다.
- 인증에 실패하면 회원 목록 조회 함수가 실행되지 않는다.

<details>
<summary>backend/main.py 전체 코드</summary>

```python
from fastapi import Depends, FastAPI, HTTPException
from pydantic import BaseModel
import sqlite3
from fastapi.middleware.cors import CORSMiddleware

# 인증 함수와 인증 Router 불러오기
from auth import current_user, router as auth_router

# 1. FastAPI Application 생성
app = FastAPI()  # FastAPI 애플리케이션 객체 생성

# 인증 Router 등록
app.include_router(auth_router)


# 2. Pydantic Model 정의
# 회원 등록 및 수정 요청으로 받을 데이터 구조 정의
class MemberRequest(BaseModel):
    name: str    # 문자열
    age: int     # 정수
    gender: str  # 문자열
    region: str  # 문자열


DB_NAME = "member.db"  # Database 파일 이름


# 3. SQLite Database 연결
def get_connection():
    conn = sqlite3.connect(DB_NAME)  # 파일이 없으면 자동 생성
    conn.row_factory = sqlite3.Row   # Column Name으로 조회 결과 접근 가능
    return conn


# 4. 회원 Table 생성
def init_db():
    conn = get_connection()  # Database 연결
    cursor = conn.cursor()   # SQL을 실행할 Cursor 객체 생성

    # SQL 실행
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS member (
            member_id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            age INTEGER NOT NULL,
            gender TEXT NOT NULL,
            region TEXT NOT NULL
        )
    """)

    conn.commit()  # 변경 사항 저장
    conn.close()   # Database 연결 종료


# 5. 애플리케이션 실행 시 Table 초기화
init_db()


# 6. FastAPI 애플리케이션에 CORS 미들웨어 등록
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # 요청을 허용할 Origin
    allow_credentials=True,  # 쿠키 등 인증 정보를 포함한 요청 허용
    allow_methods=["*"],     # 모든 HTTP Method 허용
    allow_headers=["*"],     # 모든 요청 Header 허용
)


# 7. 전체 조회 API
# GET /members 요청을 받으면 전체 회원 조회
@app.get("/members", dependencies=[Depends(current_user)])
def get_members():
    conn = get_connection()
    cursor = conn.cursor()

    # 회원 번호 기준 오름차순 조회
    cursor.execute("""
        SELECT member_id, name, age, gender, region
        FROM member
        ORDER BY member_id
    """)

    rows = cursor.fetchall()  # 조회된 모든 Row 가져오기
    conn.close()

    # 각 Row를 Dict로 변환하여 List 형태로 반환
    return [dict(row) for row in rows]


# 8. 상세 조회 API
# GET /members/{member_id} 요청을 받으면 특정 회원 조회
@app.get("/members/{member_id}", dependencies=[Depends(current_user)])
def get_member(member_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    # URL에서 전달받은 회원 번호로 조회
    cursor.execute("""
        SELECT member_id, name, age, gender, region
        FROM member
        WHERE member_id = ?
    """, (member_id,))

    row = cursor.fetchone()  # 조회된 Row 한 개 가져오기
    conn.close()

    # 해당 회원이 존재하지 않으면 404 오류 반환
    if row is None:
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")

    # 조회 결과를 Dict로 변환하여 반환
    return dict(row)


# 9. 등록 API
# POST /members 요청을 받으면 새로운 회원 등록
# 등록 성공 시 HTTP Status Code 201 반환
@app.post("/members", status_code=201, dependencies=[Depends(current_user)])
def create_member(member: MemberRequest):
    conn = get_connection()
    cursor = conn.cursor()

    # Request Body로 전달받은 회원 정보 저장
    cursor.execute("""
        INSERT INTO member (name, age, gender, region)
        VALUES (?, ?, ?, ?)
    """, (member.name, member.age, member.gender, member.region))

    conn.commit()  # 변경 사항 저장
    member_id = cursor.lastrowid  # 자동 생성된 회원 번호 가져오기
    conn.close()

    # 등록된 회원 정보 반환
    return {
        "member_id": member_id,
        "name": member.name,
        "age": member.age,
        "gender": member.gender,
        "region": member.region
    }


# 10. 수정 API
# PUT /members/{member_id} 요청을 받으면 기존 회원 정보 수정
@app.put("/members/{member_id}", dependencies=[Depends(current_user)])
def update_member(member_id: int, member: MemberRequest):
    conn = get_connection()
    cursor = conn.cursor()

    # URL에서 전달받은 회원 번호에 해당하는 정보를 Request Body의 값으로 수정
    cursor.execute("""
        UPDATE member
        SET name = ?, age = ?, gender = ?, region = ?
        WHERE member_id = ?
    """, (member.name, member.age, member.gender, member.region, member_id))

    conn.commit()

    # 수정된 Row가 없으면 404 오류 반환
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")

    conn.close()

    return {"message": "수정되었습니다."}


# 11. 삭제 API
# DELETE /members/{member_id} 요청을 받으면 해당 회원 삭제
@app.delete("/members/{member_id}", dependencies=[Depends(current_user)])
def delete_member(member_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    # URL에서 전달받은 회원 번호에 해당하는 회원 삭제
    cursor.execute("""
        DELETE FROM member
        WHERE member_id = ?
    """, (member_id,))

    conn.commit()

    # 삭제된 Row가 없으면 404 오류 반환
    if cursor.rowcount == 0:
        conn.close()
        raise HTTPException(status_code=404, detail="회원을 찾을 수 없습니다.")

    conn.close()

    return {"message": "삭제되었습니다."}
```

</details>

### 6. Backend 실행 및 인증 API 확인

- 가상 환경이 활성화된 backend 디렉터리에서 실행한다.

```bash
python -m uvicorn main:app --reload
```

- Swagger UI 접속

```text
http://localhost:8000/docs
```

#### 인증 전 회원 API 확인

- 로그인하지 않은 상태에서 `GET /members`를 실행한다.
- 401 Unauthorized가 반환되는지 확인한다.

#### 로그인 API 확인

1. `POST /token` 선택
2. `Try it out` 클릭
3. username에 admin 입력
4. password에 init_auth.py 실행 시 설정한 비밀번호 입력
5. `Execute` 클릭

- 로그인 성공 시 200 OK와 Access Token이 반환된다.

```json
{
    "access_token": "발급된JWT",
    "token_type": "bearer"
}
```

#### Swagger UI 인증 적용

1. Swagger UI의 `Authorize` 클릭
2. 관리자 아이디와 비밀번호 입력
3. `Authorize` 클릭
4. `Close` 클릭
5. `GET /members` 다시 실행

- 인증 성공 후 회원 목록이 정상적으로 반환되는지 확인한다.

### 7. 인증 상태를 관리할 Pinia Store 작성

- [authStore.js](../frontend/src/stores/authStore.js)
- 로그인 시 발급받은 JWT를 Pinia Store와 sessionStorage에 저장한다.
- Browser를 새로고침하면 sessionStorage에서 기존 JWT를 가져온다.
- 로그아웃하면 Store와 sessionStorage의 JWT를 삭제한다.

#### Auth Store 구성

| 구분 | 이름 | 역할 |
|---|---|---|
| State | accessToken | 로그인 시 발급받은 JWT |
| Getter | isAuthenticated | Token 보유 여부 확인 |
| Action | setToken() | JWT 저장 |
| Action | logout() | JWT 삭제 |

<details>
<summary>frontend/src/stores/authStore.js 전체 코드</summary>

```javascript
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// 1. 로그인 상태와 토큰 저장·삭제를 한곳에서 관리한다.
export const useAuthStore = defineStore('auth', () => {
    // 2. Browser를 새로고침하면 기존 Token을 가져온다.
    const accessToken = ref(sessionStorage.getItem('accessToken') ?? '')

    // 3. Token 보유 여부를 이용하여 로그인 상태 계산
    const isAuthenticated = computed(() => {
        return accessToken.value !== ''
    })

    // 4. 로그인 성공 시 Store와 sessionStorage에 Token 저장
    function setToken(token) {
        accessToken.value = token
        sessionStorage.setItem('accessToken', token)
    }

    // 5. 로그아웃 시 Store와 sessionStorage에서 Token 삭제
    function logout() {
        accessToken.value = ''
        sessionStorage.removeItem('accessToken')
    }

    // 6. 다른 Component에서 사용할 State, Getter, Action 반환
    return {
        accessToken,
        isAuthenticated,
        setToken,
        logout
    }
})
```

</details>

- isAuthenticated는 Token이 존재하는지 확인하는 Getter다.
- JWT의 실제 유효성은 Backend에서 검증한다.
- 로그아웃하더라도 Backend의 관리자 인증 정보는 유지된다.

### 8. 로그인 API Module 작성

- [authApi.js](../frontend/src/api/authApi.js)
- 기존 Axios 인스턴스를 이용하여 로그인 Request를 전송한다.
- FastAPI의 OAuth2PasswordRequestForm에 맞춰 Form Data 형식으로 전달한다.

<details>
<summary>frontend/src/api/authApi.js 전체 코드</summary>

```javascript
import http from './http'

// 로그인 폼을 서버가 받는 형식으로 전송한다.
export function login(formData) {
    return http.post('/token', formData, {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
        }
    })
}
```

</details>

#### Request Body 형식 비교

| 구분 | 회원 등록 및 수정 | 로그인 |
|---|---|---|
| Content-Type | application/json | application/x-www-form-urlencoded |
| Frontend | JavaScript Object | URLSearchParams |
| Backend | MemberRequest | OAuth2PasswordRequestForm |

### 9. Axios Interceptor 적용

- [http.js](../frontend/src/api/http.js)
- 기존 Axios 인스턴스의 baseURL 설정을 유지한다.
- Request Interceptor에서 JWT를 Authorization Header에 추가한다.
- Response Interceptor에서 인증 실패를 공통으로 처리한다.
- Pinia가 등록되기 전에 Store에 접근하는 문제를 방지하기 위해 HTTP Request가 발생하는 시점에 Store를 가져온다.

<details>
<summary>frontend/src/api/http.js 전체 코드</summary>

```javascript
// 공통 API 주소로 Axios 인스턴스를 만든다.
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

// 1. axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스 생성
const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
})

// 2. 로그인 요청을 제외한 회원 요청에 Token을 첨부한다.
http.interceptors.request.use(config => {
    // 요청 시점에 Store에서 현재 Token 가져오기
    const token = useAuthStore().accessToken

    if (token && config.url !== '/token') {
        config.headers.Authorization = 'Bearer ' + token
    }

    return config
})

// 3. 현재 Token으로 보낸 요청에서 인증에 실패하면 로그아웃 처리한다.
http.interceptors.response.use(
    response => response,
    error => {
        const auth = useAuthStore()

        if (
            error.response?.status === 401 &&
            auth.accessToken &&
            error.config?.headers?.Authorization === 'Bearer ' + auth.accessToken
        ) {
            // 기존 인증 정보 삭제
            auth.logout()

            // 현재 화면의 경로를 저장하고 로그인 화면으로 이동
            location.replace('/login?redirect=' + encodeURIComponent(location.pathname))
        }

        // 요청한 곳에서도 오류를 처리할 수 있도록 전달
        return Promise.reject(error)
    }
)

export default http
```

</details>

#### Response Interceptor 조건

| 조건 | 설명 |
|---|---|
| `error.response?.status === 401` | 인증 실패 Response인지 확인 |
| `auth.accessToken` | 현재 Store에 Token이 존재하는지 확인 |
| `error.config?.headers?.Authorization === 'Bearer ' + auth.accessToken` | 요청에 사용한 Token이 현재 Store의 Token과 동일한지 확인 |

- 이전 Token으로 보낸 요청이 늦게 실패하더라도 새롭게 로그인한 사용자의 Token까지 삭제되는 것을 방지한다.
- 로그인 요청에는 JWT를 첨부하지 않으므로 아이디나 비밀번호가 잘못된 경우 LoginView에서 오류를 처리한다.

#### 로그인 화면 이동

```javascript
location.replace('/login?redirect=' + encodeURIComponent(location.pathname))
```

- `location.pathname`: 현재 Browser URL의 경로
- `encodeURIComponent()`: URL에 전달할 값을 인코딩
- `location.replace()`: 현재 방문 기록을 교체하면서 새로운 URL로 이동하고 페이지를 다시 불러온다.

### 10. 로그인 화면 구현

- [LoginView.vue](../frontend/src/views/LoginView.vue)
- 아이디와 비밀번호를 입력받는다.
- URLSearchParams를 이용하여 Form Data를 생성한다.
- 로그인 API를 호출한다.
- 로그인 성공 시 발급받은 JWT를 Auth Store에 저장한다.
- 기존에 접근하려던 회원 화면으로 이동하며 허용된 회원 경로가 아니면 회원 목록으로 이동한다.

<details>
<summary>frontend/src/views/LoginView.vue 전체 코드</summary>

```html
<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// 1. 로그인 API 함수와 인증 Store 불러오기
import { login } from '../api/authApi'
import { useAuthStore } from '../stores/authStore'

// 2. 현재 Route 정보와 Router 객체, 인증 Store 가져오기
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

// 3. 로그인 입력값을 관리할 반응형 상태 선언
const form = reactive({
    username: '',
    password: ''
})

const errorMessage = ref('')

// 4. 로그인에 성공하면 원래 요청한 화면이나 회원 목록으로 이동한다.
async function submitLogin() {
    errorMessage.value = ''

    // 5. 서버에서 요구하는 Form Data 형식으로 변환
    const body = new URLSearchParams()

    body.set('username', form.username)
    body.set('password', form.password)

    try {
        // 6. 로그인 API 호출
        const response = await login(body)

        // 7. 발급받은 JWT를 인증 Store에 저장
        authStore.setToken(response.data.access_token)

        // 8. 로그인 전에 접근하려던 경로 가져오기
        const path = route.query.redirect

        // 9. 허용된 회원 관련 경로인지 확인
        const valid = typeof path === 'string' && /^\/members(?:\/new|\/\d+(?:\/edit)?)?$/.test(path)

        // 10. 허용된 경로가 없으면 회원 목록으로 이동
        await router.replace(valid ? path : '/members')
    } catch {
        errorMessage.value = '로그인하지 못했습니다.'
    }
}
</script>

<template>
    <!-- 11. 제출 시 입력값을 로그인 함수에 전달한다. -->
    <form @submit.prevent="submitLogin">
        <p>
            <label for="username">아이디</label>
            <input id="username" v-model="form.username" autocomplete="username" required>
        </p>

        <p>
            <label for="password">비밀번호</label>
            <input
                id="password"
                v-model="form.password"
                type="password"
                autocomplete="current-password"
                required
            >
        </p>

        <button type="submit">로그인</button>

        <!-- 12. 로그인 실패 시 오류 메시지 출력 -->
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </form>
</template>
```

</details>

#### URLSearchParams

- 데이터를 Key와 Value 형태로 구성하고 URL 인코딩 형식으로 변환할 수 있는 JavaScript 객체

```javascript
const body = new URLSearchParams()

body.set('username', form.username)
body.set('password', form.password)
```

```text
username=admin&password=입력한비밀번호
```

#### 로그인 성공 후 이동 경로 검증

```javascript
const path = route.query.redirect

const valid = typeof path === 'string' && /^\/members(?:\/new|\/\d+(?:\/edit)?)?$/.test(path)
```

- `typeof path === 'string'`: 전달받은 경로가 문자열인지 확인한다.
- `test()`: 문자열이 정규 표현식의 조건에 일치하는지 확인한다.
- 임의의 URL로 이동하는 것을 방지하기 위해 허용된 회원 경로만 사용한다.

| 접근하려던 경로 | 로그인 성공 후 이동 경로 |
|---|---|
| /members | /members |
| /members/new | /members/new |
| /members/1 | /members/1 |
| /members/1/edit | /members/1/edit |
| /unknown | /members |
| redirect 없음 | /members |

### 11. Router에 인증 접근 제어 적용

- [index.js](../frontend/src/router/index.js)
- 로그인 화면의 Route를 추가한다.
- 회원 관련 Route에 `meta: { requiresAuth: true }`를 지정한다.
- router.beforeEach()를 이용하여 화면 이동 전에 로그인 상태를 확인한다.
- 로그인하지 않은 사용자가 회원 화면에 접근하면 기존 경로를 저장하고 로그인 화면으로 이동한다.

<details>
<summary>frontend/src/router/index.js 전체 코드</summary>

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import MemberListView from '../views/MemberListView.vue'
import MemberCreateView from '../views/MemberCreateView.vue'
import MemberDetailView from '../views/MemberDetailView.vue'
import MemberEditView from '../views/MemberEditView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// 1. 로그인 화면과 인증 Store 불러오기
import LoginView from '../views/LoginView.vue'
import { useAuthStore } from '../stores/authStore'

// createRouter(): Router 객체 생성
const router = createRouter({
    // createWebHistory(): 브라우저의 방문 기록을 이용하여 URL을 관리한다.
    history: createWebHistory(),

    // routes: URL과 표시할 컴포넌트를 정의한다.
    routes: [
        {
            // 2. 로그인 화면은 인증 없이 접근 가능
            path: '/login',
            component: LoginView
        },
        {
            path: '/',
            redirect: '/members'
        },
        {
            // 3. 회원 관련 화면에 인증 필요 여부 설정
            path: '/members',
            meta: { requiresAuth: true },
            component: MemberListView
        },
        {
            path: '/members/new',
            meta: { requiresAuth: true },
            component: MemberCreateView
        },
        {
            path: '/members/:id',
            meta: { requiresAuth: true },
            component: MemberDetailView
        },
        {
            path: '/members/:id/edit',
            meta: { requiresAuth: true },
            component: MemberEditView
        },
        {
            path: '/:pathMatch(.*)*',
            component: NotFoundView
        }
    ]
})

// 4. 화면 이동 전에 로그인 상태를 확인한다.
router.beforeEach(to => {
    // 인증이 필요한 화면에 로그인하지 않은 사용자가 접근한 경우
    if (to.meta.requiresAuth && !useAuthStore().isAuthenticated) {
        // 로그인 전 요청한 경로를 저장하고 로그인 화면으로 이동
        return {
            path: '/login',
            query: { redirect: to.fullPath }
        }
    }
})

export default router
```

</details>

#### Route별 인증 필요 여부

| URL | Component | 인증 필요 여부 |
|---|---|---|
| /login | LoginView.vue | X |
| /members | MemberListView.vue | O |
| /members/new | MemberCreateView.vue | O |
| /members/:id | MemberDetailView.vue | O |
| /members/:id/edit | MemberEditView.vue | O |
| /:pathMatch(.*)* | NotFoundView.vue | X |

### 12. 로그인 상태에 따른 메뉴 표시와 로그아웃 구현

- [App.vue](../frontend/src/App.vue)
- Auth Store에서 로그인 상태를 가져온다.
- 로그인한 사용자에게만 회원 목록, 회원 등록, 로그아웃 메뉴를 표시한다.
- 로그아웃 시 Store와 sessionStorage의 Token을 삭제하고 로그인 화면으로 이동한다.

<details>
<summary>frontend/src/App.vue 전체 코드</summary>

```html
<script setup>
import { useAuthStore } from './stores/authStore'

// 1. 인증 Store 가져오기
const auth = useAuthStore()

// 2. 인증 정보를 삭제하고 로그인 화면으로 이동
function logout() {
    auth.logout()
    location.replace('/login')
}
</script>

<template>
    <header>
        <h1>회원 관리 프로그램</h1>

        <!-- 3. 로그인한 사용자에게만 주요 메뉴 표시 -->
        <nav v-if="auth.isAuthenticated" aria-label="주요 메뉴">
            <ul>
                <li>
                    <RouterLink to="/members">회원 목록</RouterLink>
                </li>
                <li>
                    <RouterLink to="/members/new">회원 등록</RouterLink>
                </li>
                <li>
                    <button type="button" @click="logout">로그아웃</button>
                </li>
            </ul>
        </nav>
    </header>

    <main>
        <!-- 4. 현재 URL에 연결된 View 표시 -->
        <RouterView />
    </main>
</template>
```

</details>

- auth.isAuthenticated는 Store의 Getter에 직접 접근하므로 `.value`를 사용하지 않는다.
- 기존 main.js의 Pinia와 Router 등록은 유지한다.

```javascript
createApp(App).use(createPinia()).use(router).mount('#app')
```

### 13. 인증 처리 흐름

#### 관리자 초기 설정

```text
python init_auth.py 실행
→ 관리자 비밀번호 입력
→ 비밀번호 길이 확인
→ Argon2 비밀번호 해시 생성
→ JWT_SECRET 생성
→ backend/.env 저장
```

#### 로그인 처리

```text
LoginView.vue
→ 아이디와 비밀번호 입력
→ submitLogin()
→ URLSearchParams 생성
→ authApi.js
→ login(body)
→ Axios POST /token
→ FastAPI
→ 관리자 비밀번호 해시 검증
→ 관리자 아이디 확인
→ JWT 생성
→ Access Token 반환
→ authStore.setToken()
→ Pinia Store와 sessionStorage에 저장
→ 기존 접근 경로 또는 회원 목록 화면 이동
```

#### 인증이 필요한 화면 접근

```text
회원 화면 접근
→ router.beforeEach()
→ to.meta.requiresAuth 확인
→ authStore.isAuthenticated 확인
→ Token이 있으면 화면 이동 허용
→ Token이 없으면 기존 경로를 저장하고 로그인 화면 이동
```

#### 인증이 필요한 회원 API 요청

```text
MemberListView.vue
→ memberStore.loadMembers()
→ memberApi.js
→ getMembers()
→ Axios Request Interceptor
→ Auth Store에서 JWT 가져오기
→ Authorization Header에 JWT 첨부
→ GET /members
→ FastAPI
→ Depends(current_user)
→ Bearer Token 추출
→ JWT 서명 및 만료 시간 검증
→ 관리자 확인
→ 회원 목록 조회
→ SQLite
→ JSON Response
→ Pinia Member Store 갱신
→ 회원 목록 화면 갱신
```

#### Token 만료

```text
회원 API 요청
→ 만료된 JWT 전달
→ FastAPI의 JWT 검증 실패
→ 401 Unauthorized 반환
→ Axios Response Interceptor
→ 현재 Token과 요청에 사용한 Token 확인
→ auth.logout()
→ Pinia Store와 sessionStorage의 JWT 삭제
→ 현재 접근 경로 저장
→ 로그인 화면 이동
```

#### 로그아웃

```text
로그아웃 Button 클릭
→ App.vue의 logout()
→ authStore.logout()
→ accessToken 초기화
→ sessionStorage의 accessToken 삭제
→ 로그인 화면 이동
```

### 14. Backend와 Frontend 실행

- 프로젝트 Root에서 각각 새로운 터미널을 열어 실행한다.

#### Terminal 1 - Backend

```bash
cd backend
source .venv/Scripts/activate
python -m uvicorn main:app --reload
```

#### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

```text
FastAPI    : http://localhost:8000
Swagger UI : http://localhost:8000/docs
Vue        : http://localhost:5173
```

### 15. 실행 결과 확인

#### 관리자 초기 설정

- backend/.env 파일이 생성된다.
- JWT_SECRET과 ADMIN_HASH가 저장된다.
- 관리자 비밀번호 원본이 저장되지 않는다.
- backend/.env 파일이 Git 관리 대상에서 제외된다.
- 서버를 재시작해도 기존 관리자 비밀번호로 로그인할 수 있다.

#### 로그인

- 로그인하지 않은 상태에서 회원 화면에 접근하면 로그인 화면으로 이동한다.
- 로그인 화면에서는 회원 목록, 회원 등록, 로그아웃 메뉴가 표시되지 않는다.
- 잘못된 아이디나 비밀번호를 입력하면 401 Response가 반환된다.
- 로그인 실패 시 오류 메시지가 표시된다.
- 올바른 관리자 계정으로 로그인하면 JWT가 발급된다.
- 로그인 성공 후 회원 관리 메뉴가 표시된다.

#### 인증 상태 관리

- Browser 개발자 도구의 Application → Session Storage에서 accessToken을 확인할 수 있다.
- 로그인 후 Browser를 새로고침해도 로그인 상태가 유지된다.
- 로그인 전에 접근하려던 회원 화면이 있으면 해당 화면으로 복귀한다.
- 허용되지 않은 redirect 경로는 회원 목록으로 처리된다.

#### 회원 API 인증

- Browser 개발자 도구의 Network 탭에서 회원 API의 Request Headers를 확인한다.
- Authorization Header에 Bearer Token이 포함되어 있다.
- 로그인 API에는 기존 JWT가 첨부되지 않는다.
- Swagger UI에서 인증 없이 회원 API를 실행하면 401 Response가 반환된다.
- Swagger UI에서 Authorize를 이용하여 로그인하면 회원 API를 정상적으로 사용할 수 있다.

#### Token 만료

- 발급 후 15분이 지난 JWT로 회원 API를 호출하면 401 Response가 반환된다.
- 만료된 Token으로 요청한 경우 기존 인증 정보가 삭제된다.
- 로그인 화면으로 이동한다.
- 다시 로그인하면 기존에 접근하려던 회원 화면으로 복귀한다.

#### 로그아웃

- 로그아웃 Button을 클릭하면 로그인 화면으로 이동한다.
- sessionStorage에서 accessToken이 삭제된다.
- 회원 관리 메뉴가 화면에서 사라진다.
- 로그아웃 후 회원 화면에 다시 접근하면 로그인 화면으로 이동한다.
- backend/.env의 JWT_SECRET과 ADMIN_HASH는 유지된다.

#### 기존 CRUD 기능

- 로그인한 상태에서 회원 등록, 목록 조회, 검색, 상세 조회, 수정, 삭제 기능이 정상적으로 동작한다.
- 기존 Pinia Member Store와 Auth Store가 각각 정상적으로 동작한다.
- 기존 BasePanel, ConfirmModal, v-focus 기능이 유지된다.
- Browser의 Console에 예상하지 않은 오류가 발생하지 않는다.