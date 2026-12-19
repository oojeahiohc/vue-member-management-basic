# 06. REST API와 비동기 통신

```text
Frontend와 Backend가 분리되면 Vue가 Database를 직접 조회하지 않는다.
Vue는 HTTP Request를 보내고 Backend가 처리한 결과를 Response로 받는다.
```

### REST API
- REST 아키텍처 원칙을 따르는 API
- URL로 자원(Resource)을 식별하고 HTTP Method로 해당 자원에 수행할 작업을 표현한다.
    - Resource: 회원, 게시글, 상품 등 관리 대상이 되는 데이터

#### HTTP Method와 URL
- 같은 URL이라도 HTTP Method에 따라 수행하는 작업이 달라진다.

| HTTP Method | URL | 수행 작업 |
|---|---|---|
| GET | `/members` | 회원 목록 조회 |
| GET | `/members/1` | 1번 회원 상세 조회 |
| POST | `/members` | 회원 등록 |
| PUT | `/members/1` | 1번 회원 정보 전체 수정 |
| PATCH | `/members/1` | 1번 회원 정보 일부 수정 |
| DELETE | `/members/1` | 1번 회원 삭제 |

- 현재 회원 관리 프로그램에서는 수정 요청에 `PUT`을 사용한다.

### JSON
- JavaScript Object Notation의 약자로 데이터를 표현하고 교환하기 위한 텍스트 기반의 데이터 형식
- Frontend와 Backend 사이에서 데이터를 주고받을 때 주로 사용한다.
- 객체는 Key와 Value의 쌍으로 구성되며 Key와 문자열 값은 반드시 큰따옴표로 감싸야 한다.

    ```json
    {
        "member_id": 1,
        "name": "홍길동",
        "age": 28,
        "gender": "남성",
        "region": "대구"
    }
    ```

### 비동기 처리와 async/await
- HTTP 통신은 Server의 Response를 기다려야 하므로 비동기 처리로 작성한다.
    - 비동기 처리: 특정 작업이 완료될 때까지 기다리는 동안 다른 작업을 수행할 수 있도록 하는 처리 방식
        - 예를 들어 서버에 데이터를 요청한 후 응답을 기다리는 동안에도 사용자는 메뉴를 클릭하거나 화면을 조작할 수 있다.

    ```javascript
    // async를 함수 앞에 작성하면 해당 함수는 Promise를 반환한다.
    async function loadMembers() {
        // await는 Promise가 처리될 때까지 해당 async 함수 내부의 다음 코드 실행을 기다린다.
        const response = await getMembers()

        console.log(response.data)
    }
    ```

- `await`는 현재 `async` 함수의 다음 코드 실행만 잠시 멈추고 그동안 JavaScript 스레드는 다른 작업을 처리할 수 있도록 한다.
    - `Thread(스레드)`: 프로그램에서 코드를 실행하는 작업 단위
    - 일반적으로 Browser의 JavaScript는 메인 스레드 하나에서 실행된다.
- `Promise`: 비동기 작업의 진행 상태와 완료 결과를 나타내는 JavaScript 객체

    ```text
    Pending     처리 중
    Fulfilled   처리 성공
    Rejected    처리 실패
    ```

### try / catch / finally
- Network Error나 Server Error가 발생할 수 있으므로 비동기 통신은 `try / catch`를 이용하여 예외를 처리한다.

    ```text
    try      오류가 발생할 수 있는 코드를 실행하는 영역
    catch    try에서 발생한 오류를 처리하는 영역
    finally  오류 발생 여부와 관계없이 마지막에 실행되는 영역
    ```

    ```javascript
    async function loadMembers() {
        loading.value = true

        try {
            const response = await getMembers()

            members.value = response.data
        } catch (error) {
            console.error(error)
        } finally {
            // 요청 성공 여부와 관계없이 Loading 상태를 종료한다.
            loading.value = false
        }
    }
    ```

### Axios
- Browser에서 HTTP Request를 보내기 위한 JavaScript 라이브러리
- Promise를 기반으로 동작하므로 `async/await`를 사용할 수 있다.
- HTTP Method에 따라 `get()`, `post()`, `put()`, `delete()` 등의 메서드를 제공한다.

#### 설치
- 프로젝트 Root에서 Axios를 설치한다.

```bash
npm install axios
```

#### Axios Response
- Axios로 HTTP Request를 보내면 Server의 응답 정보가 담긴 Response 객체를 받을 수 있다.

    ```javascript
    const response = await getMembers()

    console.log(response)
    console.log(response.data)
    ```

| Property | 역할 |
|---|---|
| `response.data` | Server가 응답한 실제 데이터 |
| `response.status` | HTTP 상태 코드 |
| `response.headers` | HTTP 응답 Header |

- Server가 JSON 형식으로 회원 목록을 반환하면 Axios는 일반적으로 이를 JavaScript Array 또는 Object로 변환하여 `response.data`에 담는다.

---
---
<br><br>

# 06. REST API

- 05단계에서 작성한 Router 구조에 HTTP 통신 기능을 추가한다.
- 기존 회원 목록과 상세 화면의 임시 데이터 및 화면 출력 방식을 API 요청 방식으로 변경한다.
- Axios를 이용하여 회원 CRUD에 필요한 API 함수를 작성한다.
- 회원 목록 조회, 상세 조회, 삭제 API 호출을 View에 연결한다.
- 아직 Backend가 구현되지 않았으므로 HTTP Request와 오류 처리 동작을 확인한다.

### 1. API 디렉터리 구조 만들기

- 프로젝트 Root에 `.env` 파일을 생성한다.
- `src/api` 디렉터리를 생성한다.
- `http.js`, `memberApi.js` 파일을 생성한다.
- 기존 `MemberListView.vue`, `MemberDetailView.vue`를 수정한다.
- 기존 Router 설정과 공통 Component는 유지한다.

```text
vue/
├── src/
│   ├── api/
│   │   ├── http.js
│   │   └── memberApi.js
│   ├── components/
│   │   ├── MemberForm.vue
│   │   └── MemberTable.vue
│   ├── views/
│   │   ├── MemberCreateView.vue
│   │   ├── MemberDetailView.vue
│   │   ├── MemberEditView.vue
│   │   ├── MemberListView.vue
│   │   └── NotFoundView.vue
│   ├── router/
│   │   └── index.js
│   ├── App.vue
│   └── main.js
├── .env
├── .gitignore
├── package.json
└── package-lock.json
```

#### 파일별 역할

| 파일 | 역할 | 작업 |
|---|---|---|
| .env | Backend Server 주소 관리 | 생성 |
| .gitignore | 환경 변수 파일 Git 관리 제외 | 수정 |
| http.js | 공통 Axios 인스턴스 생성 | 생성 |
| memberApi.js | 회원 CRUD API 함수 관리 | 생성 |
| MemberListView.vue | 회원 목록 조회 및 삭제 API 호출 | 수정 |
| MemberDetailView.vue | 회원 상세 조회 API 호출 | 수정 |
| package.json | Axios 의존성 추가 | 자동 변경 |
| package-lock.json | 설치된 의존성 정보 기록 | 자동 변경 |

### 2. Vite Environment Variable 설정

- Environment Variable(환경 변수)은 실행 환경에 따라 달라질 수 있는 설정값을 관리하는 변수이다.
- 프로젝트 Root의 `.env` 파일에 Backend Server 주소를 작성한다.
- 모든 API 함수에서 Server 주소를 반복하여 작성하지 않도록 한다.

<details>
<summary>.env 전체 코드</summary>

```text
VITE_API_BASE_URL=http://localhost:8000
```

</details>

- Vite에서는 Client Source Code에서 사용할 환경 변수에 `VITE_` 접두사를 사용한다.
- JavaScript에서는 `import.meta.env`를 이용하여 환경 변수에 접근한다.

    ```javascript
    console.log(import.meta.env.VITE_API_BASE_URL)
    ```

- `.env` 파일을 생성하거나 수정한 경우 개발 서버를 재시작한다.
- `VITE_`로 시작하는 환경 변수는 Browser에 노출될 수 있으므로 비밀번호나 비밀 API Key 등을 저장하지 않는다.

#### .gitignore 설정
- 개발 환경별 설정 파일인 `.env`를 Git 관리에서 제외한다.
- 기존 `.gitignore`에 다음 내용을 추가한다.

<details>
<summary>.gitignore 추가 코드</summary>

```gitignore
# Environment Variables
.env
```

</details>

### 3. 공통 Axios 인스턴스 생성

- `src/api/http.js`
    - 모든 API 함수에서 Server 주소를 반복하지 않도록 Axios 인스턴스를 만든다.
    - `axios.create()`를 이용하여 공통 설정이 적용된 Axios 인스턴스를 생성한다.
    - `baseURL`에 `.env`에서 설정한 Backend Server 주소를 지정한다.
    - 다른 JavaScript 파일에서 사용할 수 있도록 `export default`로 내보낸다.

<details>
<summary>src/api/http.js 전체 코드</summary>

```javascript
// 1. 공통 API 주소로 Axios 인스턴스를 만든다.
import axios from 'axios'

// 2. axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스를 만들 수 있다.
const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
})

// 3. 다른 API Module에서 사용할 수 있도록 내보내기
export default http
```

</details>

#### baseURL이 적용되는 과정

```javascript
http.get('/members')
```

```text
baseURL      http://localhost:8000
Endpoint     /members
Request URL  http://localhost:8000/members
```

- Endpoint는 API에서 특정 자원이나 기능에 접근하기 위한 경로이다.

### 4. API Module 분리

- `src/api/memberApi.js`
    - 회원과 관련된 HTTP Request를 하나의 Module에 모은다.
    - `http.js`에서 생성한 Axios 인스턴스를 import한다.
    - 회원 목록 조회, 상세 조회, 등록, 수정, 삭제에 필요한 함수를 작성한다.
    - 각 함수는 Axios가 반환한 Promise를 그대로 반환한다.

<details>
<summary>src/api/memberApi.js 전체 코드</summary>

```javascript
// 1. 공통 Axios 인스턴스 불러오기
import http from './http'

// 2. 회원 목록 조회
export function getMembers() {
    return http.get('/members')
}

// 3. 회원 상세 조회
export function getMember(id) {
    return http.get('/members/' + id)
}

// 4. 회원 등록
export function createMember(member) {
    return http.post('/members', member)
}

// 5. 회원 수정
export function updateMember(id, member) {
    return http.put('/members/' + id, member)
}

// 6. 회원 삭제
export function deleteMember(id) {
    return http.delete('/members/' + id)
}
```

</details>

#### 회원 API 함수

| 함수 | HTTP Method | Endpoint | 역할 |
|---|---|---|---|
| `getMembers()` | GET | `/members` | 회원 목록 조회 |
| `getMember(id)` | GET | `/members/{id}` | 회원 상세 조회 |
| `createMember(member)` | POST | `/members` | 회원 등록 |
| `updateMember(id, member)` | PUT | `/members/{id}` | 회원 수정 |
| `deleteMember(id)` | DELETE | `/members/{id}` | 회원 삭제 |

- View에서는 Axios를 직접 호출하지 않고 회원 기능 이름으로 정의한 API 함수를 사용한다.

    ```javascript
    // 회원 목록 조회
    const response = await getMembers()

    // 1번 회원 상세 조회
    const response = await getMember(1)
    ```

    - 위 두 코드는 각각의 조회 함수에서 사용하는 예시이다.

#### 회원 번호 Property 변경

- 05단계에서는 임시 회원 데이터의 회원 번호를 `id`로 관리했다.
- Backend가 반환하는 회원 데이터에서는 회원 번호를 `member_id`로 사용하도록 정의한다.

```json
{
    "member_id": 1,
    "name": "홍길동",
    "age": 28,
    "gender": "남성",
    "region": "대구"
}
```

| 구분 | 사용 방법 |
|---|---|
| 기존 임시 회원 데이터 | `member.id` |
| Server에서 응답받은 회원 데이터 | `member.member_id` |
| Vue Router의 Route Parameter | `route.params.id` |
| API 함수의 매개변수 | `getMember(id)` |

- Router의 `:id`와 Server의 `member_id`는 같은 회원 번호를 나타내지만 각각 사용하는 이름은 다를 수 있다.
- 기존 Router의 `/members/:id` 경로 설정은 변경하지 않는다.

### 5. Loading, Error, Empty 상태

- HTTP Request의 진행 상태와 처리 결과에 따라 화면 상태를 구분한다.

| 상태 | 의미 | 화면 표시 |
|---|---|---|
| Loading | Request 처리 중 | 회원 목록을 불러오는 중입니다. |
| Error | Request 실패 | 회원 목록을 불러오지 못했습니다. |
| Empty | Request 성공, Data 없음 | 등록된 회원이 없습니다. |
| Success | Request 성공, Data 존재 | 회원 목록 Table |

- `v-if`, `v-else-if`, `v-else`를 이용하여 상태에 따라 화면을 구분한다.

```html
<p v-if="loading">회원 목록을 불러오는 중입니다.</p>
<p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
<p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>
<table v-else>
    <!-- 회원 목록 출력 -->
</table>
```

- Request 실패와 회원 데이터가 없는 경우는 구분해야 한다.

### 6. 회원 목록 조회 및 삭제 API 연결

- `src/views/MemberListView.vue`
    - 05단계에서 사용한 임시 회원 목록을 제거한다.
    - `getMembers()`를 이용하여 Server에서 회원 목록을 조회한다.
    - 응답받은 회원 목록을 반응형 상태에 저장한다.
    - `onMounted()`를 이용하여 Component가 Mount되면 회원 목록을 조회한다.
    - `deleteMember()`를 이용하여 회원을 삭제한다.
    - 삭제가 완료되면 회원 목록을 다시 조회하여 Server의 현재 상태와 화면을 일치시킨다.

#### 반응형 상태 선언

| 상태 | 초기값 | 역할 |
|---|---|---|
| members | `[]` | Server에서 응답받은 회원 목록 |
| loading | `false` | 회원 목록 조회 진행 여부 |
| errorMessage | `''` | 회원 목록 조회 오류 메시지 |
| deleteErrorMessage | `''` | 회원 삭제 오류 메시지 |

- 회원 목록 조회 오류와 삭제 오류를 별도로 관리한다.
- 삭제 요청에 실패해도 기존 회원 목록이 화면에 유지되도록 한다.

#### 회원 목록 조회

- `loadMembers()`
    - `loading.value`를 `true`로 변경한다.
    - 기존 조회 오류 메시지를 초기화한다.
    - `await getMembers()`로 회원 목록 조회 API를 호출한다.
    - `response.data`를 `members.value`에 저장한다.
    - 요청 실패 시 오류 메시지를 설정한다.
    - `finally`에서 요청 성공 여부와 관계없이 로딩을 종료한다.

#### 회원 삭제

- `removeMember(id)`
    - `confirm()`을 이용하여 삭제 여부를 확인한다.
    - `await deleteMember(id)`를 이용하여 회원 삭제 API를 호출한다.
    - 삭제 완료 후 `await loadMembers()`를 실행하여 최신 회원 목록을 조회한다.
    - 삭제 요청 실패 시 삭제 오류 메시지를 출력한다.

<details>
<summary>src/views/MemberListView.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, ref } from 'vue'

// 1. 회원 목록 조회 및 삭제 API 함수 불러오기
import { deleteMember, getMembers } from '../api/memberApi'

// 2. 회원 목록, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
const members = ref([])
const loading = ref(false)
const errorMessage = ref('')
const deleteErrorMessage = ref('')

// 3. 회원 목록 조회 함수 작성
async function loadMembers() {
    loading.value = true    // 로딩 시작
    errorMessage.value = '' // 기존 오류 메시지 초기화

    try {
        // 회원 목록 조회 API 호출 및 응답 대기
        const response = await getMembers()

        // 서버에서 응답받은 회원 목록을 상태에 저장
        members.value = response.data
    } catch (error) {
        // 요청 실패 시 오류 출력 및 안내 메시지 설정
        console.error(error)
        errorMessage.value = '회원 목록을 불러오지 못했습니다.'
    } finally {
        // 요청 성공 여부와 관계없이 로딩 종료
        loading.value = false
    }
}

// 4. Component가 Mount되면 회원 목록 조회 함수 실행
onMounted(loadMembers)

// 6. 회원 삭제 함수 작성
async function removeMember(id) {
    // 삭제 확인창에서 취소를 선택하면 함수 종료
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    deleteErrorMessage.value = '' // 기존 삭제 오류 메시지 초기화

    try {
        await deleteMember(id) // 회원 삭제 API 호출
        await loadMembers()    // 삭제 완료 후 최신 회원 목록 조회
    } catch (error) {
        console.error(error)
        deleteErrorMessage.value = '회원을 삭제하지 못했습니다.'
    }
}
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <!-- 삭제 실패 시 기존 회원 목록을 유지하면서 오류 메시지 출력 -->
        <p v-if="deleteErrorMessage" role="alert">{{ deleteErrorMessage }}</p>

        <!-- 5. 로딩, 오류, 빈 목록, 조회 결과 순으로 조건부 렌더링 -->
        <p v-if="loading">회원 목록을 불러오는 중입니다.</p>
        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>

        <table v-else>
            <caption>회원 목록</caption>

            <thead>
                <tr>
                    <th scope="col">번호</th>
                    <th scope="col">회원 이름</th>
                    <th scope="col">나이</th>
                    <th scope="col">성별</th>
                    <th scope="col">지역</th>
                    <th scope="col">관리</th>
                </tr>
            </thead>
            <tbody>
                <!-- 서버에서 응답받은 회원 목록 반복 출력 -->
                <tr v-for="member in members" :key="member.member_id">
                    <td>{{ member.member_id }}</td>
                    <td>
                        <!-- 회원 번호를 이용하여 상세 화면 이동 -->
                        <RouterLink :to="'/members/' + member.member_id">{{ member.name }}</RouterLink>
                    </td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.gender }}</td>
                    <td>{{ member.region }}</td>
                    <td>
                        <!-- 회원 번호를 이용하여 수정 화면 이동 -->
                        <RouterLink :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>

                        <!-- 7. 삭제 버튼과 회원 삭제 함수 연결 -->
                        <button type="button" @click="removeMember(member.member_id)">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>
```

</details>

### 7. 회원 상세 조회 API 연결

- `src/views/MemberDetailView.vue`
    - 05단계에서는 URL의 회원 번호만 화면에 출력했다.
    - `useRoute()`를 이용하여 현재 URL의 Route Parameter를 가져온다.
    - `getMember(route.params.id)`를 이용하여 한 명의 회원 정보를 조회한다.
    - 응답받은 회원 정보를 반응형 상태에 저장하고 화면에 출력한다.

#### 반응형 상태 선언

| 상태 | 초기값 | 역할 |
|---|---|---|
| member | `null` | Server에서 응답받은 회원 객체 |
| loading | `false` | 회원 상세 조회 진행 여부 |
| errorMessage | `''` | 회원 상세 조회 오류 메시지 |

#### 회원 상세 조회

- `loadMember()`
    - 현재 URL의 `route.params.id`를 이용하여 회원 번호를 가져온다.
    - 회원 상세 조회 API를 호출한다.
    - `response.data`를 `member.value`에 저장한다.
    - 요청 실패 시 오류 메시지를 설정한다.
    - `finally`에서 요청 성공 여부와 관계없이 로딩을 종료한다.

<details>
<summary>src/views/MemberDetailView.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, ref } from 'vue'

// 1. 현재 Route 정보와 회원 상세 조회 API 함수 불러오기
import { useRoute } from 'vue-router'
import { getMember } from '../api/memberApi'

// 2. 현재 Route 정보 가져오기
const route = useRoute()

// 3. 회원 정보, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
const member = ref(null)
const loading = ref(false)
const errorMessage = ref('')

// 4. 회원 상세 조회 함수 작성
async function loadMember() {
    loading.value = true
    errorMessage.value = ''

    try {
        // URL에서 회원 번호를 가져와 상세 조회 API 호출
        const response = await getMember(route.params.id)

        // 서버에서 응답받은 회원 정보를 상태에 저장
        member.value = response.data
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 불러오지 못했습니다.'
    } finally {
        loading.value = false
    }
}

// 5. Component가 Mount되면 회원 상세 조회 함수 실행
onMounted(loadMember)
</script>

<template>
    <article>
        <h2>회원 상세</h2>

        <!-- 6. 로딩, 오류, 조회 결과 순으로 조건부 렌더링 -->
        <p v-if="loading">회원 정보를 불러오는 중입니다.</p>
        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

        <dl v-else-if="member">
            <dt>번호</dt>
            <dd>{{ member.member_id }}</dd>

            <dt>회원 이름</dt>
            <dd>{{ member.name }}</dd>

            <dt>나이</dt>
            <dd>{{ member.age }}</dd>

            <dt>성별</dt>
            <dd>{{ member.gender }}</dd>

            <dt>지역</dt>
            <dd>{{ member.region }}</dd>
        </dl>

        <!-- 7. 현재 회원 번호를 이용하여 수정 화면으로 이동 -->
        <RouterLink v-if="member" :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>

        <!-- 회원 목록 화면으로 이동 -->
        <RouterLink to="/members">목록</RouterLink>
    </article>
</template>
```

</details>

### 8. HTTP Request 처리 흐름

#### 회원 목록 조회

```text
MemberListView.vue Mount
    ↓
onMounted(loadMembers)
    ↓
getMembers()
    ↓
http.get('/members')
    ↓
GET http://localhost:8000/members
    ↓
Server Response
    ↓
members.value = response.data
    ↓
v-for를 이용하여 회원 목록 출력
```

#### 회원 상세 조회

```text
/members/1 접속
    ↓
MemberDetailView.vue Mount
    ↓
route.params.id = '1'
    ↓
getMember(route.params.id)
    ↓
http.get('/members/1')
    ↓
GET http://localhost:8000/members/1
    ↓
Server Response
    ↓
member.value = response.data
    ↓
회원 상세 정보 출력
```

#### 회원 삭제

```text
삭제 Button 클릭
    ↓
removeMember(member.member_id)
    ↓
삭제 여부 확인
    ↓
deleteMember(id)
    ↓
DELETE http://localhost:8000/members/1
    ↓
삭제 성공
    ↓
loadMembers()
    ↓
최신 회원 목록 조회 및 화면 갱신
```

- 위 흐름은 Backend가 정상적으로 응답하는 경우의 처리 과정이다.

### 9. 코드에서 사용한 문법 확인

| 문법 | 역할 |
|---|---|
| `async` | Promise를 반환하는 비동기 함수 선언 |
| `await` | Promise의 처리 결과 대기 |
| `try` | HTTP Request 등 오류가 발생할 수 있는 코드 실행 |
| `catch` | 요청 실패 시 오류 처리 |
| `finally` | 요청 성공 여부와 관계없이 로딩 종료 |
| `axios.create()` | 공통 Axios 인스턴스 생성 |
| `baseURL` | 공통 Server 주소 설정 |
| `import.meta.env` | Vite 환경 변수 접근 |
| `response.data` | Server에서 응답받은 실제 데이터 접근 |
| `onMounted()` | Component가 Mount된 후 API 호출 |
| `route.params.id` | URL에서 회원 번호 가져오기 |
| `v-if` | 로딩, 오류, 조회 결과에 따른 조건부 렌더링 |
| `v-for` | 응답받은 회원 목록 반복 출력 |

### 10. 실행 결과 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- 현재 단계에서는 Backend Server가 실행되고 있지 않으므로 API Request가 실패하는 것이 정상이다.

#### Browser DevTools 확인

1. Browser에서 `F12`를 눌러 개발자 도구를 실행한다.
2. Network Tab을 선택한다.
3. Fetch/XHR 항목을 선택한다.
4. 회원 목록 화면에 접속하거나 새로고침한다.
5. `members` 요청을 선택하여 Request URL과 Request Method를 확인한다.

```text
Request URL     http://localhost:8000/members
Request Method  GET
```

#### 실행 결과

- Vue 개발 서버가 정상적으로 실행된다.
- `/members`에 접속하면 회원 목록 조회 Request가 발생한다.
- `.env`에 설정한 `VITE_API_BASE_URL`이 Request URL에 적용된다.
- 회원 목록 조회에 실패하면 회원 목록을 불러오지 못했습니다. 메시지가 표시된다.
- `/members/1`에 직접 접속하면 회원 상세 조회 Request가 발생한다.
- 회원 상세 조회에 실패하면 회원 정보를 불러오지 못했습니다. 메시지가 표시된다.
- Request 실패 후에도 로딩 상태가 정상적으로 종료된다.
- Browser 개발자 도구의 Console에서 Network Error를 확인할 수 있다.
- 기존 Router의 회원 등록 화면과 공통 메뉴가 정상적으로 동작한다.

#### 현재 단계의 API 연결 상태

| 기능 | API 함수 작성 | View 연결 | 실제 Server 처리 |
|---|---|---|---|
| 회원 목록 조회 | 완료 | 완료 | 미구현 |
| 회원 상세 조회 | 완료 | 완료 | 미구현 |
| 회원 등록 | 완료 | 미연결 | 미구현 |
| 회원 수정 | 완료 | 미연결 | 미구현 |
| 회원 삭제 | 완료 | 완료 | 미구현 |