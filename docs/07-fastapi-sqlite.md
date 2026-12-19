# 07. FastAPI REST API와 SQLite CRUD

- FastAPI와 SQLite를 이용하여 Vue가 호출할 회원 CRUD REST API를 구현한다.
    - `FastAPI`: Python을 기반으로 REST API를 개발하기 위한 웹 프레임워크
    - `SQLite`: 별도의 Database Server 설치 없이 하나의 파일에 데이터를 저장하고 관리하는 경량 관계형 Database Management System(RDBMS)

### Backend 구조

- Frontend와 분리된 Backend를 만든다.

```text
backend/
├── .venv/
├── main.py
├── requirements.txt
└── member.db
```

- `.venv/`: Python 가상 환경
- `main.py`: FastAPI Application과 회원 CRUD API 구현
- `requirements.txt`: 프로젝트에서 사용하는 Python 패키지 관리
- `member.db`: SQLite Database 파일

```text
Vue → HTTP Request → FastAPI → sqlite3 → SQLite
```

- `sqlite3`: Python에서 SQLite Database를 사용할 수 있도록 제공하는 표준 라이브러리
- `SQLite`: 실제 데이터를 저장하고 관리하는 Database

### 가상 환경과 의존성

- 가상 환경(Virtual Environment)
    - 프로젝트별로 Python 라이브러리와 버전을 독립적으로 관리하여 다른 프로젝트와의 의존성 충돌을 방지하기 위한 환경
- 의존성(Dependency)
    - 프로젝트가 정상적으로 동작하기 위해 필요한 외부 라이브러리와 패키지

#### 사용 패키지

| 패키지 | 설명 |
|---|---|
| fastapi | Python으로 REST API를 개발하기 위한 웹 프레임워크 |
| uvicorn | FastAPI Application을 실행하고 HTTP Request를 처리하는 ASGI 웹 서버 |
| uvicorn[standard] | 성능 향상, 코드 변경 감지 등의 기능을 제공하는 추가 의존성을 함께 설치하는 옵션 |

### FastAPI Application

- `FastAPI()`를 호출하여 Application 객체를 생성한다.
- 생성한 Application 객체에 API와 Middleware 등을 등록한다.

```python
from fastapi import FastAPI

app = FastAPI()
```

#### 경로 연산 데코레이터(Path Operation Decorator)

- HTTP Method와 URL을 Python 함수에 연결하는 문법
- 해당 HTTP Request가 들어오면 연결된 함수가 실행된다.

```python
@app.get("/members")
def get_members():
    return []
```

- `@app.get()`: GET Request와 함수 연결
- `@app.post()`: POST Request와 함수 연결
- `@app.put()`: PUT Request와 함수 연결
- `@app.delete()`: DELETE Request와 함수 연결

### Pydantic Model

- Vue에서 전달한 JSON 데이터를 Python 객체로 변환하고 데이터 타입과 필수 항목을 검증하는 역할
    - Java Spring의 Request DTO와 유사한 역할
- `BaseModel`: Pydantic에서 데이터 변환과 검증 기능을 제공하는 기본 클래스

```python
from pydantic import BaseModel

class MemberRequest(BaseModel):
    name: str
    age: int
    gender: str
    region: str
```

- `name: str`, `age: int`는 Type Hint다.
    - Type Hint: 변수나 매개변수 등의 데이터 타입을 명시하는 문법
    - `str`: 문자열
    - `int`: 정수

#### Request Body

- HTTP Request의 본문에 포함하여 전달하는 데이터
- 회원 등록과 수정 시 JSON 형태로 회원 정보를 전달한다.

```json
{
    "name": "홍길동",
    "age": 28,
    "gender": "남성",
    "region": "대구"
}
```

- FastAPI에서는 MemberRequest로 변환된 값을 Property를 통해 사용할 수 있다.

```python
@app.post("/members")
def create_member(member: MemberRequest):
    print(member.name)
    print(member.age)
    print(member.gender)
    print(member.region)
```

- 필수 항목이 누락되거나 지정한 타입으로 변환할 수 없는 데이터가 전달되면 FastAPI는 기본적으로 422 Response를 반환한다.

#### Path Parameter

- URL 경로의 일부를 변수로 전달받는 방법

```python
@app.get("/members/{member_id}")
def get_member(member_id: int):
    return {"member_id": member_id}
```

- `GET /members/1` 요청 시 member_id에 정수 1이 전달된다.
- `member_id: int`로 선언했으므로 FastAPI가 정수 변환과 유효성 검사를 처리한다.

### SQLite 연결과 Table 생성

- Python 표준 라이브러리인 `sqlite3`를 사용하여 Database에 연결하고 회원 Table을 생성한다.

```python
import sqlite3

DB_NAME = "member.db"

def get_connection():
    conn = sqlite3.connect(DB_NAME)
    conn.row_factory = sqlite3.Row
    return conn
```

- `sqlite3.connect()`: Database에 연결하며 지정한 파일이 없으면 자동 생성한다.
- `conn.row_factory = sqlite3.Row`: 조회 결과를 Column Name으로 접근할 수 있도록 설정한다.
- `dict(row)`: 조회한 Row를 Dictionary로 변환한다.

#### SQLite 주요 메서드

| 메서드 및 속성 | 설명 |
|---|---|
| `conn.cursor()` | SQL을 실행할 Cursor 객체 생성 |
| `cursor.execute()` | SQL 실행 |
| `cursor.fetchall()` | 조회 결과 전체 가져오기 |
| `cursor.fetchone()` | 조회 결과 한 행 가져오기 |
| `cursor.lastrowid` | 마지막 INSERT로 생성된 Row ID |
| `cursor.rowcount` | SQL 실행으로 영향을 받은 행의 수 |
| `conn.commit()` | 변경 사항 저장 |
| `conn.rollback()` | 변경 사항 취소 |
| `conn.close()` | Database 연결 종료 |

#### 회원 Table 구조

```sql
CREATE TABLE IF NOT EXISTS member (
    member_id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER NOT NULL,
    gender TEXT NOT NULL,
    region TEXT NOT NULL
)
```

| Column | Type | 설명 |
|---|---|---|
| member_id | INTEGER | 회원 번호, 기본 키, 자동 증가 |
| name | TEXT | 회원 이름 |
| age | INTEGER | 나이 |
| gender | TEXT | 성별 |
| region | TEXT | 지역 |

- `IF NOT EXISTS`: Table이 존재하지 않는 경우에만 생성
- `PRIMARY KEY`: 각 Row를 구분하는 기본 키
- `AUTOINCREMENT`: 자동으로 회원 번호 증가
- `NOT NULL`: NULL 값 저장 방지

- 공통 회원 Table에는 여러 회원 관리 프로그램에서 공통으로 사용할 기본 정보만 저장한다.
- 추가 정보가 필요하면 별도의 Table을 만들고 member_id로 연결할 수 있다.

#### Placeholder

- SQL에 데이터를 전달할 위치를 `?`로 표시하고 실제 값은 별도로 전달한다.
- 사용자 입력값을 SQL 문자열에 직접 조합하는 것을 방지한다.

```python
cursor.execute("""
    SELECT member_id, name, age, gender, region
    FROM member
    WHERE member_id = ?
""", (member_id,))
```

- `?`: 실제 값이 전달될 위치
- `(member_id,)`: SQL에 전달할 값을 담은 Tuple
    - Python에서 값이 하나인 Tuple을 만들 때는 쉼표가 필요하다.

#### Transaction

- 여러 Database 작업을 하나의 작업 단위로 처리하는 개념
- INSERT, UPDATE, DELETE 실행 후 `commit()`으로 변경 사항을 저장한다.
- 문제가 발생하면 `rollback()`으로 아직 확정하지 않은 변경 사항을 취소할 수 있다.

### CORS

- CORS(Cross-Origin Resource Sharing)는 서로 다른 Origin 사이에서 Browser가 Response를 사용할 수 있도록 허용하는 정책이다.

#### Origin

- Protocol(통신 방식), Host(호스트), Port(포트 번호)의 조합
- 세 가지 중 하나라도 다르면 서로 다른 Origin으로 판단한다.

| 구분 | Vue | FastAPI |
|---|---|---|
| Protocol | http | http |
| Host | localhost | localhost |
| Port | 5173 | 8000 |
| Origin | http://localhost:5173 | http://localhost:8000 |

- 개발 환경에서 Vue와 FastAPI는 Port가 다르므로 서로 다른 Origin에서 실행된다.
- Vue의 요청에 대한 Response를 Browser에서 사용할 수 있도록 FastAPI에 CORS Middleware를 설정한다.

#### Middleware

- Client의 Request가 API에 도달하기 전이나 Response가 Client에 전달되기 전에 공통 작업을 수행하는 기능
- 대표적으로 CORS 설정, 인증 처리, 로그 기록 등에 사용한다.

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

| 설정 | 설명 |
|---|---|
| CORSMiddleware | CORS 처리를 담당하는 Middleware |
| allow_origins | 요청을 허용할 Origin |
| allow_credentials | 쿠키 등 인증 정보를 포함한 요청 허용 여부 |
| allow_methods | 허용할 HTTP Method |
| allow_headers | 허용할 Request Header |
| `*` | 모든 항목 허용 |

### HTTPException

- FastAPI에서 HTTP 오류 Response를 반환하기 위해 사용하는 예외 클래스

```python
from fastapi import HTTPException

if row is None:
    raise HTTPException(
        status_code=404,
        detail="회원을 찾을 수 없습니다."
    )
```

- `raise`: 예외 발생
- `status_code`: HTTP 상태 코드
- `detail`: 오류에 대한 설명

#### HTTP Status Code

| Status Code | 의미 | 사용 예시 |
|---|---|---|
| 200 OK | 요청 성공 | 조회, 수정, 삭제 성공 |
| 201 Created | 새로운 자원 생성 성공 | 회원 등록 성공 |
| 404 Not Found | 요청한 자원이 없음 | 존재하지 않는 회원 조회 |
| 422 Unprocessable Content | 요청 데이터 검증 실패 | 필수 항목 누락, 데이터 타입 오류 |
| 500 Internal Server Error | 서버 내부 오류 | 처리되지 않은 서버 예외 발생 |

### Swagger UI

- API의 URL, HTTP Method, 요청 및 응답 데이터 구조를 확인하고 직접 Request를 보내 테스트할 수 있는 웹 기반 API 문서 도구
- FastAPI는 작성한 API 코드를 기반으로 API 문서를 자동 생성하고 기본적으로 Swagger UI를 제공한다.

---
---
<br><br>

# 07. FastAPI와 SQLite를 이용한 회원 CRUD REST API 구현

### 1. Backend 디렉터리 생성

- 프로젝트 Root에 `backend` 디렉터리를 생성하고 이동한다.

```bash
cd backend
```

### 2. Python 가상 환경 생성 및 활성화

- Windows Git Bash 기준으로 실행한다.

```bash
python -m venv .venv
source .venv/Scripts/activate
```

- 터미널에 `(.venv)`가 표시되는지 확인한다.
- 새로운 터미널에서 Backend를 실행할 때는 가상 환경을 다시 활성화한다.

### 3. 의존성 설치

- [requirements.txt](../backend/requirements.txt) 작성

<details>
<summary>backend/requirements.txt 전체 코드</summary>

```text
fastapi
uvicorn[standard]
```

</details>

- 의존성 설치 및 확인

```bash
python -m pip install -r requirements.txt
python -m pip list
```

- 설치 목록에 fastapi와 uvicorn이 표시되는지 확인한다.

### 4. VS Code Python Interpreter 설정

- VS Code에서 가상 환경에 설치된 라이브러리를 인식할 수 있도록 설정한다.

1. `Ctrl + Shift + P`
2. `Python: Select Interpreter` 선택
3. `.venv`의 Python 선택

- 목록에 나타나지 않는 경우 `Enter interpreter path...` → `Find...` 클릭 후 직접 선택한다.

```text
C:\project\vue\backend\.venv\Scripts\python.exe
```

### 5. Git 관리 제외 파일 설정

- 프로젝트 Root의 [.gitignore](../.gitignore)에 다음 내용을 추가한다.

```gitignore
# Python
.venv/
__pycache__/
*.py[cod]

# SQLite
*.db
*.db-journal
*.db-shm
*.db-wal
```

- `.env`는 기존 제외 설정을 유지한다.

### 6. FastAPI Application과 회원 CRUD REST API 구현

- [main.py](../backend/main.py) 작성
- 하나의 main.py 파일에 다음 순서대로 구현한다.

| 순서 | 구현 내용 |
|---|---|
| 1 | FastAPI Application 생성 |
| 2 | Pydantic Model 정의 |
| 3 | SQLite Database 연결 |
| 4 | 회원 Table 생성 |
| 5 | Application 실행 시 Table 초기화 |
| 6 | CORS Middleware 등록 |
| 7 | 전체 조회 API |
| 8 | 상세 조회 API |
| 9 | 등록 API |
| 10 | 수정 API |
| 11 | 삭제 API |

#### 회원 CRUD API

| HTTP Method | URL | 수행 작업 |
|---|---|---|
| GET | /members | 회원 목록 조회 |
| GET | /members/{member_id} | 회원 상세 조회 |
| POST | /members | 회원 등록 |
| PUT | /members/{member_id} | 회원 수정 |
| DELETE | /members/{member_id} | 회원 삭제 |

<details>
<summary>backend/main.py 전체 코드</summary>

```python
from fastapi import FastAPI, HTTPException  # FastAPI 클래스와 HTTPException 불러오기
from pydantic import BaseModel
import sqlite3
from fastapi.middleware.cors import CORSMiddleware

# 1. FastAPI Application 생성
app = FastAPI()  # FastAPI 애플리케이션 객체 생성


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
@app.get("/members")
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
@app.get("/members/{member_id}")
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
@app.post("/members", status_code=201)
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
@app.put("/members/{member_id}")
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
@app.delete("/members/{member_id}")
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

### 7. Backend Server 실행

- 가상 환경이 활성화된 backend 디렉터리에서 실행한다.

```bash
uvicorn main:app --reload
```

- `uvicorn`: FastAPI Application을 실행하는 웹 서버
- `main`: main.py 파일
- `app`: main.py에서 생성한 FastAPI Application 객체
- `--reload`: Python 코드가 변경되면 서버를 자동으로 재시작하는 옵션

```text
http://localhost:8000
```

- Application이 실행되면 init_db()가 호출되어 member.db 파일과 member Table이 자동으로 생성된다.
- 이미 Table이 존재하면 기존 데이터를 유지한다.

### 8. Swagger UI를 이용한 API 테스트

- Browser에서 다음 주소로 접속한다.

```text
http://localhost:8000/docs
```

- Vue를 연결하기 전에 Backend API가 독립적으로 정상 동작하는지 확인한다.
- 테스트할 API 선택 → Try it out → 데이터 입력 → Execute 순서로 실행한다.
- 실제 요청 결과는 Server response의 Code와 Response body에서 확인한다.

#### 회원 등록

- `POST /members`

```json
{
    "name": "홍길동",
    "age": 28,
    "gender": "남성",
    "region": "대구"
}
```

- 등록 성공 시 201 Created와 등록된 회원 정보를 반환한다.

```json
{
    "member_id": 1,
    "name": "홍길동",
    "age": 28,
    "gender": "남성",
    "region": "대구"
}
```

- member_id는 Database에서 자동 생성하므로 실제 반환된 번호를 이후 테스트에 사용한다.

#### 회원 목록 조회

- `GET /members`
- 등록된 회원 목록을 배열 형태로 반환한다.

```json
[
    {
        "member_id": 1,
        "name": "홍길동",
        "age": 28,
        "gender": "남성",
        "region": "대구"
    }
]
```

#### 회원 상세 조회

- `GET /members/1`
- 회원 번호에 해당하는 회원 정보를 객체 형태로 반환한다.

```json
{
    "member_id": 1,
    "name": "홍길동",
    "age": 28,
    "gender": "남성",
    "region": "대구"
}
```

#### 회원 수정

- `PUT /members/1`
- 나이와 지역을 변경하여 Request Body를 전달한다.
- PUT Request이므로 변경하지 않는 공통 정보도 함께 전달한다.

```json
{
    "name": "홍길동",
    "age": 29,
    "gender": "남성",
    "region": "서울"
}
```

```json
{
    "message": "수정되었습니다."
}
```

- 상세 조회 API를 다시 실행하여 변경된 정보를 확인한다.

#### 회원 삭제

- `DELETE /members/1`

```json
{
    "message": "삭제되었습니다."
}
```

#### 존재하지 않는 회원 조회

- 삭제한 회원 번호로 `GET /members/1`을 실행한다.
- 404 Not Found를 반환한다.

```json
{
    "detail": "회원을 찾을 수 없습니다."
}
```

### 9. 실행 결과 확인

- 가상 환경에 fastapi와 uvicorn이 설치되어 있다.
- FastAPI Server가 정상적으로 실행된다.
- backend 디렉터리에 member.db 파일이 자동 생성된다.
- Swagger UI에서 회원 CRUD API 5개를 확인할 수 있다.
- 회원 등록 시 201 Response와 자동 생성된 회원 번호가 반환된다.
- 회원 목록 조회 시 배열 형태의 데이터가 반환된다.
- 회원 상세 조회 시 객체 형태의 데이터가 반환된다.
- 회원 수정 후 다시 조회하면 변경된 데이터가 표시된다.
- 회원 삭제 후 같은 회원 번호를 조회하면 404 Response가 반환된다.
- 필수 항목을 누락하거나 잘못된 데이터 타입을 전달하면 422 Response가 반환된다.
- 서버를 재시작해도 삭제하지 않은 회원 정보가 유지된다.