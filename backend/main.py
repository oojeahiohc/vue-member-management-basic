from fastapi import Depends, FastAPI, HTTPException  # FastAPI 클래스 불러오기
from pydantic import BaseModel
import sqlite3
from fastapi.middleware.cors import CORSMiddleware

from auth import current_user, router as auth_router

# 1. FastAPI Application 생성
app = FastAPI()  # FastAPI 애플리케이션 객체 생성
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