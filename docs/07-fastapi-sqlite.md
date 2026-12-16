# 07. FastAPI REST API와 SQLite CRUD
- `FastAPI`와 `SQLite`를 이용하여 Vue가 호출할 회원 CRUD REST API를 구현한다.
    - `FastAPI`: Python을 기반으로 REST API를 개발하기 위한 웹 프레임워크
    - `SQLite`: 별도의 Database Server 설치 없이 하나의 파일에 데이터를 저장하고 관리하는 경량 관계형 Database Management System(RDBMS)
- Backend 구조
    - Frontend와 분리된 Backend를 만든다.
        ```text
        backend/
        ├── main.py
        ├── requirements.txt
        └── member.db
        ```
    - `Vue → HTTP Request → FastAPI → sqlite3 → SQLite`
- 가상 환경과 의존성
    - 프로젝트 Root에 backend 디렉터리를 만들고 이동
    ```bash
    cd backend
    ```
    - 파이썬 가상환경 생성 및 활성화
        - 프로젝트별로 Python 라이브러리와 버전을 독립적으로 관리하여 다른 프로젝트와의 의존성 충돌을 방지하기 위해 사용
    ```bash
    python -m venv .venv
    source .venv/Scripts/activate
    ```
    - [requirements.txt](../backend/requirements.txt) 작성
        - fastapi: Python으로 REST API를 개발하기 위한 웹 프레임워크
        - uvicorn: FastAPI 애플리케이션을 실행하고 HTTP 요청을 처리하는 웹 서버
        - [standard]: 성능 향상, 코드 변경 감지 등의 기능을 제공하는 추가 의존성을 함께 설치하는 옵션
    ```text
    fastapi
    uvicorn[standard]
    ```
    - Dependency 설치 및 확인
    ```bash
    pip install -r requirements.txt
    python -m pip list
    ```
    - VS Code Python Interpreter 설정
        - VS Code에서 가상환경에 설치된 라이브러리를 인식할 수 있도록 설정한다.
        1. `Ctrl + Shift + P`
        2. `Python: Select Interpreter` 선택
        3. `.venv`의 Python 선택
            - 목록에 나타나지 않는 경우 `Enter interpreter path...` → `Find...` 클릭 후 직접 선택
            ```text
            C:\project\vue\backend\.venv\Scripts\python.exe
            ```

- FastAPI Application
    - [main.py](../backend/main.py)
    ```python
    from fastapi import FastAPI  # FastAPI 클래스 불러오기
    
    # 1. FastAPI 애플리케이션 객체 생성
    app = FastAPI()
    ```

- Pydantic Model
    - Vue에서 전달한 JSON 데이터를 Python 객체로 변환하고 데이터 타입과 필수 항목을 검증하는 역할(Java Spring의 Request DTO와 유사한 역할)
        - `BaseModel`: Pydantic에서 데이터 변환과 검증 기능을 제공하는 기본 클래스
        - `name: str`, `age: int`는 Type Hint
            - Type Hint: 변수나 매개변수 등의 데이터 타입을 명시하는 문법
    ```python
    # main.py에 추가
    from pydantic import BaseModel

    # 2. Pydantic Model 정의
    # 회원 등록 및 수정 요청으로 받을 데이터 구조 정의
    class MemberRequest(BaseModel):
        name: str    # 문자열
        age: int     # 정수
        gender: str  # 문자열
        region: str  # 문자열
    ```
    - 예를 들어 Vue가 다음 JSON을 전송하면 FastAPI에서는 MemberRequest로 변환된 값을 member.name, member.age처럼 사용할 수 있다.
    ```json
    {
        "name": "홍길동",
        "age": 28,
        "gender": "남성",
        "region": "대구"
    }
    ```

- SQLite 연결과 Table 생성
    - Python 표준 라이브러리인 sqlite3를 사용하여 Database에 연결하고 회원 Table을 생성한다.
    ```python
    # main.py에 추가
    import sqlite3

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
    ```

- CORS
    - `Origin`
        - Protocol(통신 방식), Host(호스트), Port(포트 번호)의 조합으로 구성
        - 세 가지 중 하나라도 다르면 서로 다른 Origin으로 판단
            | 구분 | Protocol | Host | Port |
            |---|---|---|---|
            | Vue | http | localhost | 5173 |
            | FastAPI | http | localhost | 8000 |
        - 개발 환경에서 Vue와 FastAPI는 서로 다른 Origin에서 실행된다.
    - Vue의 Request를 허용하도록 FastAPI에 CORS Middleware를 설정한다.
        - Middleware(미들웨어)
            - Client의 Request가 API에 도달하기 전이나 Response가 Client에 전달되기 전에 공통 작업을 수행하는 기능
            - 대표적으로 CORS 설정, 인증 처리, 로그 기록 등에 사용한다.

        ```python
        # main.py에 추가
        from fastapi.middleware.cors import CORSMiddleware

        # 6. FastAPI 애플리케이션에 CORS 미들웨어 등록
        app.add_middleware(
            CORSMiddleware,
            allow_origins=["http://localhost:5173"],  # 요청을 허용할 Origin
            allow_credentials=True,  # 쿠키 등 인증 정보를 포함한 요청 허용
            allow_methods=["*"],     # 모든 HTTP Method 허용
            allow_headers=["*"],     # 모든 요청 Header 허용
        )
        ```

- 회원 CRUD REST API 구현 [main.py](../backend/main.py) 전체 코드
    - 전체 조회 API (GET)
    - 상세 조회 API (GET)
    - 등록 API (POST)
    - 수정 API (PUT)
    - 삭제 API (DELETE)
    ```python
    from fastapi import FastAPI, HTTPException  # FastAPI 클래스 불러오기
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

- Server 실행과 API 문서
    - backend 디렉터리에서 실행
    ```bash
    uvicorn main:app --reload
    ```
    - Swagger UI 확인
        - API의 URL, HTTP Method, 요청 및 응답 데이터 구조를 확인하고 직접 요청을 보내 테스트할 수 있는 웹 기반 API 문서 도구
        - FastAPI는 작성한 API 코드를 기반으로 문서를 자동 생성한다.
    ```text
    http://localhost:8000/docs
    ```
    - Vue를 연결하기 전에 Backend API만 독립적으로 정상 동작하는지 먼저 확인한다.
        1. `POST /members`로 회원을 등록한다.
        2. `GET /members`에서 등록된 회원이 조회되는지 확인한다.
        3. `GET /members/{member_id}`로 한 명을 조회한다.
        4. `PUT /members/{member_id}`로 회원 이름, 나이, 성별, 지역을 수정한다.
        5. `DELETE /members/{member_id}`로 삭제한다.
        6. 존재하지 않는 번호를 조회하여 `404` Response를 확인한다.
