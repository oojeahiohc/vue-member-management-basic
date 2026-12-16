# 08. FastAPI와 SQLite를 연결한 CRUD 완성
- `Browser → Vue View → memberApi.js → Axios → FastAPI → sqlite3 → SQLite`
    - Response는 반대 방향으로 돌아와 Vue의 반응형 상태에 저장되고 화면이 갱신된다.

### 최종 구조
```text
vue/
├── backend/
│   ├── .venv/
│   ├── member.db
│   ├── main.py
│   └── requirements.txt
├── frontend/
│   ├── node_modules/
│   ├── public/
│   ├── src/
│   ├── .env
│   ├── index.html
│   ├── jsconfig.json
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── docs/
├── .git/
├── .gitignore
└── README.md
```
- Backend의 Router, Service, Repository 분리와 ORM 적용은 이후에 다룬다.
```bash
mkdir frontend
mv public src .env index.html jsconfig.json package.json package-lock.json vite.config.js frontend/
```
- node_modules는 기존 위치에서 삭제 후 다시 설치
```bash
rm -rf node_modules
cd frontend
npm install
```
- 상대 경로를 설정한 부분이 있다면 Ctrl + Shift + H 로 바꾼다.

### Backend 실행
1. 가상 환경 활성화
```bash
cd backend
source .venv/Scripts/activate
```
2. 서버 활성화
```bash
uvicorn main:app --reload
```

### 회원 API Module
- [memberApi.js](../frontend/src/api/memberApi.js)
    - CRUD Request(목록, 상세, 등록, 수정, 삭제 요청)을 한 모듈에서 관리한다.

### 공통 Form Component
- [MemberForm.vue](../frontend/src/components/MemberForm.vue)
    - 등록과 수정 화면은 회원 이름, 나이, 성별, 지역이라는 같은 공통 입력 구조를 사용하므로 `MemberForm.vue`를 두 View에서 재사용한다.
    - Form Component는 HTTP Request를 직접 보내지 않고 입력값을 `submit` Event로 부모 View에 전달하고 등록, 수정 API 호출은 각 View가 담당한다.

### 목록 조회와 검색
- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
    - 검색은 이미 받아 온 목록에서 `computed()`로 처리한다.
    - 삭제가 성공하면 목록 API를 다시 호출하여 Server의 현재 상태와 화면을 맞춘다.

### 회원 등록
- [MemberCreateView.vue](../frontend/src/views/MemberCreateView.vue)
    - Form의 submit Event를 받아 POST Request를 보낸다.
    - 등록이 성공하면 `router.push('/members')`로 목록 화면으로 이동한다.

### 회원 상세 조회
- [MemberDetailView.vue](../frontend/src/views/MemberDetailView.vue)
    - URL의 id를 이용하여 한 명의 회원을 조회한다.

### 회원 수정
- [MemberEditView.vue](../frontend/src/views/MemberEditView.vue)
    - 수정 화면은 먼저 기존 Data를 조회한 뒤 Form에 전달한다.
    - 수정 화면에서는 회원 이름, 나이, 성별, 지역을 조회하여 Form에 표시하고 수정 후 PUT Request로 전송한다.

### Router 최종 확인
- [index.js](../frontend/src/router/index.js)

### Frontend 실행
- 새 터미널에서 실행
    ```bash
    npm run dev
    ```
- 두 Server가 동시에 실행되어 있어야 한다.
    ```text
    Terminal 1
    FastAPI : http://localhost:8000

    Terminal 2
    Vue     : Vite가 출력한 Local URL
    ```

### CRUD 처리 흐름
- 목록 조회
    - `MemberListView → getMembers() → Axios GET /members → FastAPI → SELECT → SQLite → JSON Response → members.value → filteredMembers → v-for → Table`
- 상세 조회
    - `MemberDetailView → getMember(id) → Axios GET /members/{id} → FastAPI → SELECT → SQLite → JSON Response → member.value → 화면 출력`
- 등록
    - `MemberForm → submit Event → saveMember() → createMember() → Axios POST /members → FastAPI → INSERT → SQLite → JSON Response → 목록 화면 이동`
- 수정
    - `MemberForm → submit Event → saveMember() → updateMember() → Axios PUT /members/{id} → FastAPI → UPDATE → SQLite → JSON Response → 상세 화면 이동`
- 삭제
    - `MemberListView → removeMember(id) → deleteMember(id) → Axios DELETE /members/{id} → FastAPI → DELETE → SQLite → JSON Response → loadMembers() → 목록 갱신`