# 08. FastAPI와 SQLite를 연결한 CRUD 완성

- Vue와 FastAPI를 연결하여 회원 목록 조회, 상세 조회, 등록, 수정, 삭제 기능을 구현한다.
- Frontend는 화면과 사용자 입력을 관리하고 Backend는 요청 처리와 Database 작업을 담당한다.

### Frontend와 Backend의 데이터 흐름

```text
Browser → Vue View → memberApi.js → Axios → FastAPI → sqlite3 → SQLite
```

- Response는 반대 방향으로 돌아와 Vue의 반응형 상태에 저장되고 화면이 갱신된다.

| 구성 요소 | 역할 |
|---|---|
| Browser | 화면 표시 및 사용자 입력 |
| Vue View | 화면 구성, 상태 관리, Event 처리 |
| memberApi.js | 회원 관련 API 함수 관리 |
| Axios | HTTP Request 및 Response 처리 |
| FastAPI | 요청 데이터 검증 및 API 처리 |
| sqlite3 | Python과 SQLite 연결 및 SQL 실행 |
| SQLite | 회원 데이터 저장 및 관리 |

### Frontend와 Backend의 역할 분리

- Frontend
    - 사용자 입력 처리
    - 화면 렌더링
    - 반응형 상태 관리
    - HTTP Request 전송
    - Response에 따른 화면 갱신
- Backend
    - HTTP Request 처리
    - 요청 데이터 검증
    - Database 접근 및 SQL 실행
    - 처리 결과를 JSON 형태로 반환

### 회원 API Module

- 회원과 관련된 HTTP Request를 하나의 Module에서 관리한다.
- View에서는 Axios를 직접 호출하지 않고 기능별로 정의한 API 함수를 호출한다.

| API 함수 | HTTP Method | URL | 수행 작업 |
|---|---|---|---|
| `getMembers()` | GET | /members | 회원 목록 조회 |
| `getMember(id)` | GET | /members/{member_id} | 회원 상세 조회 |
| `createMember(member)` | POST | /members | 회원 등록 |
| `updateMember(id, member)` | PUT | /members/{member_id} | 회원 수정 |
| `deleteMember(id)` | DELETE | /members/{member_id} | 회원 삭제 |

- `id`: Frontend의 함수에서 회원 번호를 전달받는 매개변수
- `member_id`: Backend와 Database에서 사용하는 회원 번호의 Column Name이자 Response의 Property 이름

```javascript
const response = await getMember(1)

console.log(response.data.member_id)
console.log(response.data.name)
```

### 공통 Form Component

- 등록과 수정 화면은 회원 이름, 나이, 성별, 지역이라는 같은 입력 구조를 사용하므로 `MemberForm.vue`를 두 View에서 재사용한다.
- Form Component는 입력값을 관리하고 `submit` Event로 부모 View에 전달한다.
- 등록과 수정 API 호출은 각각의 부모 View가 담당한다.

#### 등록 화면

```html
<MemberForm submit-text="등록" @submit="saveMember" />
```

- member Prop을 전달하지 않으므로 기본값인 null을 사용한다.
- 등록에 사용할 초기값을 Form에 표시한다.
- submitText Prop으로 Button에 표시할 문구를 전달한다.

#### 수정 화면

```html
<MemberForm :member="member" submit-text="수정" @submit="saveMember" />
```

- Server에서 조회한 기존 회원 정보를 member Prop으로 전달한다.
- 전달받은 회원 정보를 Form에 표시한다.
- submitText Prop으로 수정 문구를 전달한다.

#### Props와 Event의 데이터 흐름

```text
부모 View
    ↓ Props
MemberForm
    ↓ submit Event
부모 View의 saveMember(form)
    ↓
API 함수 호출
```

```javascript
// 자식 Component
emit('submit', {
    name: form.name,
    age: form.age,
    gender: form.gender,
    region: form.region
})
```

```javascript
// 부모 View
async function saveMember(form) {
    await createMember(form)
}
```

- 자식 Component에서 emit()의 두 번째 인수로 전달한 객체가 부모 View의 saveMember() 매개변수로 전달된다.

### watch()를 이용한 수정 데이터 반영

- 수정 화면에서는 Server에서 회원 정보를 조회한 뒤 자식 Component에 전달한다.
- 전달받은 Props를 직접 변경하지 않도록 Form에 값을 복사한다.

```javascript
watch(
    () => props.member,
    (value) => {
        form.name = value?.name ?? ''
        form.age = value?.age ?? null
        form.gender = value?.gender ?? '남성'
        form.region = value?.region ?? '대구'
    },
    { immediate: true }
)
```

| 코드 | 설명 |
|---|---|
| `() => props.member` | 변경을 감지할 Prop의 값을 반환하는 함수 |
| `(value) => {}` | 감지한 값이 변경되면 실행되는 콜백 함수 |
| `immediate: true` | watch()를 등록하는 시점에도 콜백 함수 실행 |
| `?.` | 객체가 null 또는 undefined이면 Property 접근을 중단하고 undefined 반환 |
| `??` | 왼쪽 값이 null 또는 undefined이면 오른쪽 값 사용 |

```javascript
form.name = value?.name ?? ''
```

- 기존 회원 정보가 있으면 회원 이름을 사용한다.
- 기존 회원 정보가 없거나 이름이 null 또는 undefined이면 빈 문자열을 사용한다.

### API 요청 상태 관리

- HTTP Request의 진행 상태와 처리 결과에 따라 화면을 구분한다.

| 상태 | 역할 |
|---|---|
| `loading` | 조회 요청 진행 여부 |
| `saving` | 등록 및 수정 요청 진행 여부 |
| `errorMessage` | 조회 또는 저장 실패 메시지 |
| `deleteErrorMessage` | 삭제 실패 메시지 |

#### 중복 요청 방지

- 등록 또는 수정 요청이 완료되기 전에 사용자가 Button을 여러 번 클릭하면 같은 Request가 중복 전송될 수 있다.
- saving 상태를 이용하여 이미 요청이 진행 중이면 함수를 종료한다.

```javascript
if (saving.value) {
    return
}
```

- 요청을 시작할 때 saving을 true로 변경한다.
- 요청 성공 여부와 관계없이 finally에서 false로 변경한다.

#### 삭제 오류와 조회 오류 구분

- 목록 조회 실패와 회원 삭제 실패는 서로 다른 상황이다.
- 삭제 오류 메시지를 별도로 관리하면 삭제에 실패하더라도 기존 회원 목록을 유지할 수 있다.

```html
<p v-if="deleteErrorMessage" role="alert">{{ deleteErrorMessage }}</p>

<p v-if="loading">회원 목록을 불러오는 중입니다.</p>
<p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
<p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>
<p v-else-if="filteredMembers.length === 0">검색 결과가 없습니다.</p>
<table v-else>
    <!-- 회원 목록 -->
</table>
```

### API 처리 완료 후 화면 이동

- `useRouter()`를 통해 Router 객체를 가져온다.
- `router.push()`를 사용하여 JavaScript 코드에서 지정한 URL로 이동한다.

```javascript
import { useRouter } from 'vue-router'

const router = useRouter()
```

```javascript
// 등록 성공 후 목록 화면 이동
await createMember(form)

router.push('/members')
```

```javascript
// 수정 성공 후 해당 회원의 상세 화면 이동
await updateMember(route.params.id, form)

router.push('/members/' + route.params.id)
```

- await를 사용하므로 API 요청이 성공적으로 완료된 후 화면을 이동한다.
- API 요청이 실패하면 catch에서 오류를 처리하고 현재 화면을 유지한다.

---
---
<br><br>

# 08. Vue와 FastAPI를 연결한 회원 CRUD 구현

### 1. Frontend와 Backend 디렉터리 분리

- 프로젝트 Root에서 Frontend와 Backend를 각각 독립적인 디렉터리로 관리한다.

#### 최종 프로젝트 구조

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
│   │   ├── api/
│   │   │   ├── http.js
│   │   │   └── memberApi.js
│   │   ├── components/
│   │   │   ├── MemberForm.vue
│   │   │   └── MemberTable.vue
│   │   ├── views/
│   │   │   ├── MemberCreateView.vue
│   │   │   ├── MemberDetailView.vue
│   │   │   ├── MemberEditView.vue
│   │   │   ├── MemberListView.vue
│   │   │   └── NotFoundView.vue
│   │   ├── router/
│   │   │   └── index.js
│   │   ├── App.vue
│   │   └── main.js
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

- `backend`: FastAPI와 SQLite 관련 파일 관리
- `frontend`: Vue와 Vite 관련 파일 관리
- `docs`: 학습 및 구현 과정 문서 관리
- `.gitignore`: Frontend와 Backend의 Git 관리 제외 파일 설정
- `MemberTable.vue`는 04단계에서 작성했던 목록 Component이며 현재 목록 화면에서는 사용하지 않는다.

#### Frontend 파일 이동

- 실행 중인 개발 서버를 종료한다.
- 프로젝트 Root에서 실행한다.
- 이미 디렉터리를 분리한 경우 생략한다.

```bash
mkdir frontend

mv public src .env index.html jsconfig.json package.json package-lock.json vite.config.js frontend/
```

- 기존 위치의 node_modules를 삭제하고 frontend 디렉터리에서 다시 설치한다.

```bash
rm -rf node_modules

cd frontend
npm install
```

- src 내부의 디렉터리 구조는 유지되므로 기존 Component와 API Module의 상대 import 경로는 변경할 필요가 없다.
- docs 문서에서 기존 프로젝트 구조를 기준으로 작성한 상대 경로는 VS Code의 `Ctrl + Shift + H`를 이용하여 변경한다.

```text
../src/ → ../frontend/src/
../.env → ../frontend/.env
```

### 2. Backend 실행

- 프로젝트 Root에서 새로운 터미널을 열어 실행한다.

```bash
cd backend
source .venv/Scripts/activate
uvicorn main:app --reload
```

- Backend Server 실행 주소

```text
http://localhost:8000
```

- Swagger UI에서 회원 API가 정상적으로 동작하는지 확인한다.

```text
http://localhost:8000/docs
```

### 3. Frontend API 환경 설정 확인

- 06단계에서 작성한 Axios 인스턴스와 Environment Variable을 유지한다.
- [http.js](../frontend/src/api/http.js)
- [.env](../frontend/.env)

<details>
<summary>frontend/.env 전체 코드</summary>

```text
VITE_API_BASE_URL=http://localhost:8000
```

</details>

<details>
<summary>frontend/src/api/http.js 전체 코드</summary>

```javascript
// 공통 API 주소로 Axios 인스턴스를 만든다.
import axios from 'axios'

// axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스를 만들 수 있다.
const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
})

export default http
```

</details>

- `import.meta.env.VITE_API_BASE_URL`을 통해 .env에 설정한 Server 주소를 가져온다.
- .env를 변경한 경우 Vite 개발 서버를 다시 실행한다.

### 4. 회원 API Module 확인

- [memberApi.js](../frontend/src/api/memberApi.js)
- 회원과 관련된 CRUD Request를 하나의 Module에서 관리한다.
- 06단계에서 작성한 API 함수를 그대로 사용한다.

<details>
<summary>frontend/src/api/memberApi.js 전체 코드</summary>

```javascript
// 회원 요청을 함수로 나눈다. 서버에서 받은 회원 번호는 member_id로 읽는다.
import http from './http'

export function getMembers() {
    return http.get('/members')
}

export function getMember(id) {
    return http.get('/members/' + id)
}

export function createMember(member) {
    return http.post('/members', member)
}

export function updateMember(id, member) {
    return http.put('/members/' + id, member)
}

export function deleteMember(id) {
    return http.delete('/members/' + id)
}
```

</details>

### 5. 공통 Form Component 작성

- [MemberForm.vue](../frontend/src/components/MemberForm.vue)
- 회원 등록과 수정 화면에서 공통으로 사용하는 입력 Form을 작성한다.
- member Prop으로 기존 회원 정보를 전달받는다.
- submitText Prop으로 Button 문구를 전달받는다.
- watch()를 이용하여 전달받은 회원 정보를 Form에 복사한다.
- 입력값을 submit Event로 부모 View에 전달한다.

<details>
<summary>frontend/src/components/MemberForm.vue 전체 코드</summary>

```html
<script setup>
import { reactive, watch } from 'vue'

// 1. 등록과 수정에서 같은 입력 폼을 사용한다.
const props = defineProps({
    member: {
        type: Object,
        default: null
    },
    submitText: {
        type: String,
        default: '저장'
    }
})

// 2. 부모에게 전달할 submit 이벤트 선언
const emit = defineEmits(['submit'])

// 3. 회원 입력값을 관리할 반응형 상태 선언
const form = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})

// 4. 수정 대상이 바뀌면 원본을 직접 편집하지 않도록 값을 복사한다.
watch(
    () => props.member,
    (value) => {
        form.name = value?.name ?? ''
        form.age = value?.age ?? null
        form.gender = value?.gender ?? '남성'
        form.region = value?.region ?? '대구'
    },
    { immediate: true } // 초기 실행 시에도 Prop 값을 Form에 반영한다.
)

// 5. 입력값을 확인하고 부모에게 전달한다.
function submitForm() {
    // 공백만 입력한 경우 등록 및 수정 방지
    if (form.name === '') {
        alert('회원 이름을 입력하세요.')
        return
    }

    emit('submit', {
        name: form.name,
        age: form.age,
        gender: form.gender,
        region: form.region
    })
}
</script>

<template>
    <!-- 6. Form의 기본 Submit 동작을 방지하고 submitForm 실행 -->
    <form @submit.prevent="submitForm">
        <fieldset>
            <legend>회원 정보</legend>

            <p>
                <label for="member-name">회원 이름</label>
                <input id="member-name" v-model.trim="form.name" type="text" required>
            </p>

            <p>
                <label for="member-age">나이</label>
                <input id="member-age" v-model.number="form.age" type="number" required>
            </p>

            <p>
                <label for="member-gender">성별</label>
                <select id="member-gender" v-model="form.gender">
                    <option value="남성">남성</option>
                    <option value="여성">여성</option>
                </select>
            </p>

            <p>
                <label for="member-region">지역</label>
                <select id="member-region" v-model="form.region">
                    <option value="서울">서울</option>
                    <option value="대구">대구</option>
                    <option value="대전">대전</option>
                </select>
            </p>
        </fieldset>

        <!-- 7. 부모에게 전달받은 Button 문구 출력 -->
        <button type="submit">{{ submitText }}</button>
    </form>
</template>
```

</details>

### 6. 회원 목록 조회와 검색 및 삭제 구현

- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
- Component가 Mount되면 회원 목록 API를 호출한다.
- Server에서 받아 온 회원 목록을 반응형 상태에 저장한다.
- 검색은 이미 받아 온 목록에서 computed()를 이용하여 처리한다.
- 전체 회원이 없는 경우와 검색 결과가 없는 경우를 구분한다.
- 삭제가 성공하면 목록 API를 다시 호출하여 Server의 현재 상태와 화면을 맞춘다.
- 삭제에 실패하면 기존 회원 목록을 유지하면서 오류 메시지를 표시한다.

<details>
<summary>frontend/src/views/MemberListView.vue 전체 코드</summary>

```html
<script setup>
import { computed, onMounted, ref } from 'vue'

// 1. 회원 목록 조회 및 삭제 API 함수 불러오기
import { deleteMember, getMembers } from '../api/memberApi'

// 2. 회원 목록, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
const members = ref([])
const loading = ref(false)
const errorMessage = ref('')
const deleteErrorMessage = ref('')

// 3. 검색은 이미 받아 온 목록에서 computed()로 처리
const keyword = ref('')

const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    // 검색어가 없으면 전체 회원 목록 반환
    if (value === '') {
        return members.value
    }

    // 회원 이름에 검색어가 포함된 회원만 반환
    return members.value.filter(member => member.name.includes(value))
})

// 4. 회원 목록 조회 함수 작성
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

// 5. 삭제 후 서버의 최신 목록을 다시 조회한다.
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

// 6. Component가 Mount되면 회원 목록 조회 함수 실행
onMounted(loadMembers)
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <!-- 7. 검색 Input과 검색어 상태 연결 -->
        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>

        <!-- 삭제 실패 시 기존 회원 목록을 유지하면서 오류 메시지 출력 -->
        <p v-if="deleteErrorMessage" role="alert">{{ deleteErrorMessage }}</p>

        <!-- 8. 로딩, 오류, 빈 목록, 검색 결과 없음, 조회 결과 순으로 조건부 렌더링 -->
        <p v-if="loading">회원 목록을 불러오는 중입니다.</p>
        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>
        <p v-else-if="filteredMembers.length === 0">검색 결과가 없습니다.</p>

        <table v-else>
            <caption>회원 목록</caption>
            <thead>
                <tr>
                    <th scope="col">번호</th>
                    <th scope="col">이름</th>
                    <th scope="col">나이</th>
                    <th scope="col">성별</th>
                    <th scope="col">지역</th>
                    <th scope="col">관리</th>
                </tr>
            </thead>
            <tbody>
                <!-- 9. 회원 목록의 검색 결과 반복 출력 -->
                <tr v-for="member in filteredMembers" :key="member.member_id">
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

                        <!-- 10. 삭제 버튼과 회원 삭제 함수 연결 -->
                        <button type="button" @click="removeMember(member.member_id)">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>
```

</details>

### 7. 회원 등록 구현

- [MemberCreateView.vue](../frontend/src/views/MemberCreateView.vue)
- MemberForm Component를 사용하여 회원 정보를 입력받는다.
- Form의 submit Event를 받아 POST Request를 보낸다.
- saving 상태를 이용하여 중복 등록 요청을 방지한다.
- 등록이 성공하면 `router.push('/members')`로 목록 화면으로 이동한다.

<details>
<summary>frontend/src/views/MemberCreateView.vue 전체 코드</summary>

```html
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue'

// 1. 공통 Form Component와 회원 등록 API 함수 불러오기
import MemberForm from '../components/MemberForm.vue'
import { createMember } from '../api/memberApi'

// 2. 화면 이동을 위한 Router 객체 가져오기
const router = useRouter()

// 3. 저장 상태와 오류 메시지를 관리할 반응형 상태 선언
const saving = ref(false)
const errorMessage = ref('')

// 4. 폼으로 받은 값을 등록하고 목록으로 돌아간다.
async function saveMember(form) {
    // 중복 등록 요청 방지
    if (saving.value) {
        return
    }

    saving.value = true
    errorMessage.value = ''

    try {
        // 회원 등록 API 호출
        await createMember(form)

        // 등록 성공 후 회원 목록 화면 이동
        router.push('/members')
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원을 등록하지 못했습니다.'
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <section aria-labelledby="member-create-title">
        <h2 id="member-create-title">회원 등록</h2>

        <!-- 5. 등록 Button 문구 전달 및 submit 이벤트 연결 -->
        <MemberForm submit-text="등록" @submit="saveMember" />

        <!-- 6. 저장 상태와 오류 메시지 출력 -->
        <p v-if="saving">저장 중입니다.</p>
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </section>
</template>
```

</details>

### 8. 회원 상세 조회 구현

- [MemberDetailView.vue](../frontend/src/views/MemberDetailView.vue)
- URL의 Route Parameter를 이용하여 한 명의 회원을 조회한다.
- 조회한 회원 정보를 화면에 표시한다.
- 수정 화면과 목록 화면으로 이동할 수 있는 RouterLink를 작성한다.

<details>
<summary>frontend/src/views/MemberDetailView.vue 전체 코드</summary>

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

// 4. URL의 id로 회원 한 명을 조회한다.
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

        <!-- 7. 수정 화면과 목록 화면 이동 -->
        <RouterLink v-if="member" :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>
        <RouterLink to="/members">목록</RouterLink>
    </article>
</template>
```

</details>

### 9. 회원 수정 구현

- [MemberEditView.vue](../frontend/src/views/MemberEditView.vue)
- 수정 화면에 진입하면 URL의 회원 번호를 이용하여 기존 회원 정보를 조회한다.
- 조회한 회원 정보를 member Prop으로 MemberForm에 전달한다.
- Form의 submit Event를 받아 PUT Request를 보낸다.
- saving 상태를 이용하여 중복 수정 요청을 방지한다.
- 수정에 실패하더라도 기존 Form과 입력값을 유지한다.
- 수정이 성공하면 해당 회원의 상세 화면으로 이동한다.

<details>
<summary>frontend/src/views/MemberEditView.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

// 1. 공통 Form Component와 회원 조회 및 수정 API 함수 불러오기
import MemberForm from '../components/MemberForm.vue'
import { getMember, updateMember } from '../api/memberApi'

// 2. 현재 Route 정보와 Router 객체 가져오기
const route = useRoute()
const router = useRouter()

// 3. 회원 정보, 로딩 상태, 저장 상태, 오류 메시지 선언
const member = ref(null)
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

// 4. 기존 정보를 조회해 수정 폼을 채운다.
async function loadMember() {
    loading.value = true
    errorMessage.value = ''

    try {
        // URL의 회원 번호로 기존 회원 정보 조회
        const response = await getMember(route.params.id)

        member.value = response.data
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 불러오지 못했습니다.'
    } finally {
        loading.value = false
    }
}

// 5. 변경한 값을 같은 회원 번호로 저장한다.
async function saveMember(form) {
    // 중복 수정 요청 방지
    if (saving.value) {
        return
    }

    saving.value = true
    errorMessage.value = ''

    try {
        // 회원 번호와 변경한 회원 정보를 전달하여 수정
        await updateMember(route.params.id, form)

        // 수정 성공 후 해당 회원의 상세 화면 이동
        router.push('/members/' + route.params.id)
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 수정하지 못했습니다.'
    } finally {
        saving.value = false
    }
}

// 6. Component가 Mount되면 기존 회원 정보 조회
onMounted(loadMember)
</script>

<template>
    <section aria-labelledby="member-edit-title">
        <h2 id="member-edit-title">회원 수정</h2>

        <p v-if="loading">회원 정보를 불러오는 중입니다.</p>

        <!-- 7. 기존 회원 정보 전달 및 submit 이벤트 연결 -->
        <MemberForm
            v-else-if="member"
            :member="member"
            submit-text="수정"
            @submit="saveMember"
        />

        <!-- 8. 오류 발생 시에도 기존 수정 Form 유지 -->
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <p v-if="saving">저장 중입니다.</p>
    </section>
</template>
```

</details>

### 10. Router 최종 확인

- [index.js](../frontend/src/router/index.js)
- 05단계에서 설정한 Router 구조를 유지한다.
- 각 URL과 Vue View가 정상적으로 연결되어 있는지 확인한다.

| URL | Component | 역할 |
|---|---|---|
| `/` | Redirect | 회원 목록으로 이동 |
| `/members` | MemberListView.vue | 회원 목록 조회, 검색, 삭제 |
| `/members/new` | MemberCreateView.vue | 회원 등록 |
| `/members/:id` | MemberDetailView.vue | 회원 상세 조회 |
| `/members/:id/edit` | MemberEditView.vue | 회원 수정 |
| `/:pathMatch(.*)*` | NotFoundView.vue | 정의되지 않은 URL 처리 |

<details>
<summary>frontend/src/router/index.js 전체 코드</summary>

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import MemberListView from '../views/MemberListView.vue'
import MemberCreateView from '../views/MemberCreateView.vue'
import MemberDetailView from '../views/MemberDetailView.vue'
import MemberEditView from '../views/MemberEditView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// createRouter(): Router 객체 생성
const router = createRouter({
    // createWebHistory(): 브라우저의 방문 기록을 이용하여 URL을 관리한다.
    history: createWebHistory(),

    // routes: URL과 표시할 컴포넌트를 정의한다.
    routes: [
        {
            // path: URL 경로
            path: '/',
            redirect: '/members'
        },
        {
            path: '/members',
            // component: 해당 URL에서 표시할 컴포넌트
            component: MemberListView
        },
        {
            path: '/members/new',
            component: MemberCreateView
        },
        {
            path: '/members/:id', // :id => 파라미터
            component: MemberDetailView
        },
        {
            path: '/members/:id/edit',
            component: MemberEditView
        },
        {
            path: '/:pathMatch(.*)*',
            component: NotFoundView
        }
    ]
})

export default router
```

</details>

- Vue Router의 URL은 Browser에 표시할 화면을 결정한다.
- FastAPI의 URL은 Database 작업과 HTTP Response를 처리한다.

| 구분 | URL | 역할 |
|---|---|---|
| Vue Router | http://localhost:5173/members/1 | 회원 상세 화면 표시 |
| FastAPI | http://localhost:8000/members/1 | 회원 상세 데이터 반환 |

### 11. Frontend 실행

- Backend Server가 실행된 상태에서 프로젝트 Root에 새로운 터미널을 열어 실행한다.

```bash
cd frontend
npm run dev
```

- 두 Server가 동시에 실행되어 있어야 한다.

```text
Terminal 1
FastAPI : http://localhost:8000

Terminal 2
Vue     : http://localhost:5173
```

- Vite가 출력한 Local URL로 접속한다.
- Vite의 Port가 변경되었다면 FastAPI의 allow_origins 설정도 확인한다.

### 12. CRUD 처리 흐름

#### 회원 목록 조회

```text
MemberListView.vue
→ onMounted(loadMembers)
→ getMembers()
→ Axios GET /members
→ FastAPI
→ SELECT
→ SQLite
→ JSON Response
→ members.value
→ filteredMembers
→ v-for
→ Table 출력
```

#### 회원 검색

```text
검색어 입력
→ keyword 변경
→ computed() 재계산
→ members.value.filter()
→ filteredMembers
→ v-for
→ 검색 결과 출력
```

- 기존에 조회한 회원 목록을 대상으로 검색하므로 별도의 HTTP Request가 발생하지 않는다.

#### 회원 등록

```text
MemberCreateView.vue
→ MemberForm.vue
→ submit Event
→ saveMember(form)
→ createMember(form)
→ Axios POST /members
→ FastAPI
→ INSERT
→ SQLite
→ JSON Response
→ router.push('/members')
→ 회원 목록 화면 이동
→ 회원 목록 재조회
```

#### 회원 상세 조회

```text
MemberDetailView.vue
→ onMounted(loadMember)
→ route.params.id
→ getMember(id)
→ Axios GET /members/{member_id}
→ FastAPI
→ SELECT
→ SQLite
→ JSON Response
→ member.value
→ 회원 상세 정보 출력
```

#### 회원 수정

```text
MemberEditView.vue
→ getMember(id)
→ 기존 회원 정보 조회
→ member.value
→ MemberForm에 Props 전달
→ watch()로 Form에 기존 회원 정보 반영
→ 사용자 입력값 변경
→ submit Event
→ saveMember(form)
→ updateMember(id, form)
→ Axios PUT /members/{member_id}
→ FastAPI
→ UPDATE
→ SQLite
→ JSON Response
→ router.push('/members/' + route.params.id)
→ 회원 상세 화면 이동
→ 회원 상세 정보 재조회
```

#### 회원 삭제

```text
MemberListView.vue
→ 삭제 Button 클릭
→ removeMember(id)
→ confirm()
→ deleteMember(id)
→ Axios DELETE /members/{member_id}
→ FastAPI
→ DELETE
→ SQLite
→ JSON Response
→ loadMembers()
→ 회원 목록 갱신
```

### 13. 실행 결과 확인

#### 서버 연결

- FastAPI와 Vue 개발 서버가 동시에 실행된다.
- Browser에서 회원 목록 화면에 접속할 수 있다.
- 개발자 도구의 Network 탭에서 HTTP Request와 Response를 확인할 수 있다.
- CORS 오류가 발생하지 않는다.

#### 회원 등록

- 회원 등록 화면에서 회원 정보를 입력할 수 있다.
- 성별은 남성, 지역은 대구가 기본값으로 설정된다.
- 공백으로만 구성된 회원 이름은 등록되지 않는다.
- 회원 등록 시 POST Request가 전송된다.
- 등록 성공 시 201 Response가 반환되고 회원 목록으로 이동한다.
- 등록한 회원이 목록에 표시된다.

#### 회원 목록 조회와 검색

- Database에 저장된 회원 목록이 표시된다.
- 회원 이름을 입력하면 검색 결과가 표시된다.
- 검색어를 지우면 전체 회원 목록이 표시된다.
- 등록된 회원이 없으면 '등록된 회원이 없습니다.'가 표시된다.
- 검색 결과가 없으면 '검색 결과가 없습니다.'가 표시된다.
- 검색 시 추가 HTTP Request가 발생하지 않는다.

#### 회원 상세 조회

- 회원 이름을 클릭하면 해당 회원의 상세 화면으로 이동한다.
- URL의 회원 번호와 조회된 회원 번호가 일치한다.
- 회원 이름, 나이, 성별, 지역이 정상적으로 표시된다.
- 존재하지 않는 회원 번호를 조회하면 오류 메시지가 표시된다.

#### 회원 수정

- 수정 화면에 기존 회원 정보가 표시된다.
- 수정 시 PUT Request가 전송된다.
- 수정 성공 후 해당 회원의 상세 화면으로 이동한다.
- 변경된 회원 정보가 표시된다.
- 수정 실패 시 기존 입력값과 Form이 유지된다.

#### 회원 삭제

- 삭제 Button 클릭 시 삭제 확인창이 표시된다.
- 취소하면 삭제 요청이 발생하지 않는다.
- 확인하면 DELETE Request가 전송된다.
- 삭제 성공 후 회원 목록을 다시 조회한다.
- 삭제 요청에 실패하면 기존 목록을 유지하면서 오류 메시지가 표시된다.

#### 데이터 유지

- Browser를 새로고침해도 등록하거나 수정한 회원 정보가 유지된다.
- Backend Server를 재시작해도 SQLite에 저장한 회원 정보가 유지된다.