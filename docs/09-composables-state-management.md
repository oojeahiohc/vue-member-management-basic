# 09. Composable과 전역 상태 관리

### Local State와 공유 상태

- 하나의 Component 내부에서만 사용하는 상태는 `ref()`와 `reactive()`로 관리한다.
- 여러 Component와 View에서 공유하거나 화면 이동 후에도 유지해야 하는 상태는 Store를 이용하여 관리할 수 있다.

| 구분 | 역할 |
|---|---|
| Local State | 하나의 Component 내부에서 사용하는 상태 |
| Composable | 상태와 관련된 Logic을 함수로 분리하여 재사용 |
| Pinia | Application의 여러 영역에서 공유하는 상태 관리 |
| Provide/Inject | 상위 Component의 데이터나 함수를 하위 Component에 전달 |

#### Local State

- 특정 Component 내부에서만 사용하는 상태
- 일반적으로 Component가 Unmount되면 해당 Component에서 관리하던 Local State도 함께 사라진다.

```javascript
import { ref } from 'vue'

const keyword = ref('')
const deleteErrorMessage = ref('')
```

- 회원 목록 화면에서만 사용하는 검색어
- 특정 화면에서만 사용하는 오류 메시지
- Modal의 열림 여부
- Form의 입력값

#### 공유 상태

- 여러 Component와 View에서 함께 사용하는 상태
- Component가 Unmount되더라도 유지할 필요가 있는 상태

```text
로그인 사용자 정보
인증 상태
여러 View에서 공유하는 회원 목록
Application 전역 설정
```

- Pinia Store의 상태는 일반적으로 화면을 이동해도 유지된다.
- Browser를 새로고침하면 별도의 저장 처리가 없는 Store 상태는 초기화된다.

### Composable

- Composition API를 이용하여 반응형 상태와 관련 Logic을 함수로 분리하고 재사용하는 방법
- 일반적으로 함수 이름은 `use`로 시작한다.
- 여러 Component에서 반복되는 Logic을 분리할 때 사용한다.

#### Composable 작성

- 예를 들어 여러 View에서 Loading과 Error 처리가 반복된다면 Composable로 분리할 수 있다.

```javascript
// src/composables/useAsyncState.js
import { ref } from 'vue'

// 비동기 작업의 로딩 상태와 오류 처리를 관리한다.
export function useAsyncState() {
    const loading = ref(false)
    const errorMessage = ref('')

    async function run(task) {
        loading.value = true
        errorMessage.value = ''

        try {
            // 전달받은 비동기 함수 실행 및 결과 반환
            return await task()
        } catch (error) {
            console.error(error)
            errorMessage.value = '요청을 처리하지 못했습니다.'

            // 호출한 곳에서도 오류를 처리할 수 있도록 다시 전달
            throw error
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        errorMessage,
        run
    }
}
```

- `task`: 매개변수로 전달받은 실행할 함수
- `task()`: 전달받은 함수 실행
- `return await task()`: 비동기 작업의 완료를 기다린 뒤 결과 반환
- `throw error`: 발생한 오류를 호출한 곳으로 다시 전달
- `return { loading, errorMessage, run }`: 다른 Component에서 사용할 상태와 함수 반환

#### Composable 사용

```html
<script setup>
import { onMounted, ref } from 'vue'
import { getMembers } from '../api/memberApi'
import { useAsyncState } from '../composables/useAsyncState'

// 1. Composable에서 상태와 함수 가져오기
const { loading, errorMessage, run } = useAsyncState()

const members = ref([])

// 2. 회원 목록 조회 함수를 run()에 전달
async function loadMembers() {
    try {
        const response = await run(getMembers)

        members.value = response.data
    } catch {
        // 오류 메시지는 Composable에서 설정한다.
        members.value = []
    }
}

// 3. Component가 Mount되면 회원 목록 조회
onMounted(loadMembers)
</script>

<template>
    <p v-if="loading">회원 목록을 불러오는 중입니다.</p>
    <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>

    <ul v-else>
        <li v-for="member in members" :key="member.member_id">
            {{ member.name }}
        </li>
    </ul>
</template>
```

- `run(getMembers)`는 getMembers 함수 자체를 매개변수로 전달한다.
- run() 내부의 `task()`가 실행될 때 getMembers()가 호출된다.

```text
loadMembers()
→ run(getMembers)
→ task()
→ getMembers()
→ HTTP Request
→ Response 반환
→ members.value에 저장
→ 화면 갱신
```

#### Composable의 상태 관리

```javascript
const first = useAsyncState()
const second = useAsyncState()
```

- 위 예제에서는 useAsyncState()를 호출할 때마다 새로운 loading과 errorMessage가 생성된다.
- first와 second는 같은 Logic을 사용하지만 각각 독립적인 상태를 관리한다.
- Composable은 상태와 Logic을 재사용하는 방법이며, 상태를 선언하는 위치에 따라 공유 상태를 구성할 수도 있다.

### Pinia

- Vue Application의 Store를 구성하기 위한 상태 관리 라이브러리
- 여러 Component와 View에서 공유하는 상태와 관련 Logic을 한곳에서 관리할 수 있다.

#### Store

- 여러 Component에서 접근할 수 있는 상태와 해당 상태를 다루는 동작을 모아 놓은 저장소

```text
MemberListView.vue ─┐
                    ├── memberStore.js
MemberDetailView.vue┘
```

- 여러 View에서 같은 Store를 사용하면 동일한 상태에 접근할 수 있다.
- 한 Component에서 Store의 상태를 변경하면 해당 상태를 사용하는 다른 Component의 화면도 갱신된다.

#### Store 구성 요소

| 구성 요소 | 설명 | Setup Store에서 사용하는 문법 |
|---|---|---|
| State | Store에서 관리하는 반응형 상태 | `ref()`, `reactive()` |
| Getter | State를 기반으로 계산된 값 | `computed()` |
| Action | 상태를 변경하거나 특정 작업을 수행하는 함수 | `function` |

#### Setup Store

- Composition API 문법을 사용하여 Pinia Store를 정의하는 방식
- `defineStore()`를 사용하여 Store를 정의한다.
- 다른 Component에서 사용할 State, Getter, Action을 반환한다.

```javascript
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

export const useMemberStore = defineStore('member', () => {
    // State
    const members = ref([])

    // Getter
    const memberCount = computed(() => {
        return members.value.length
    })

    // Action
    function addMember(member) {
        members.value.push(member)
    }

    return {
        members,
        memberCount,
        addMember
    }
})
```

- `defineStore()`: Pinia Store를 정의하는 함수
- `'member'`: Store를 구분하기 위한 고유 ID
- `useMemberStore`: 정의한 Store를 가져올 때 사용하는 함수

#### State

- Store에서 관리하는 반응형 데이터

```javascript
const members = ref([])
const loading = ref(false)
const errorMessage = ref('')
```

| State | 설명 |
|---|---|
| members | 회원 목록 |
| loading | 회원 목록 조회 진행 여부 |
| errorMessage | 회원 목록 조회 오류 메시지 |

#### Getter

- State를 이용하여 계산한 값
- State가 변경되면 관련 Getter도 자동으로 갱신된다.

```javascript
const memberCount = computed(() => {
    return members.value.length
})
```

- members에 회원이 3명 있으면 memberCount는 3이 된다.
- 회원을 추가하거나 삭제하여 members의 길이가 변경되면 memberCount도 자동으로 갱신된다.

#### Action

- Store의 상태를 변경하거나 API 호출 등의 작업을 수행하는 함수
- 동기 함수와 비동기 함수 모두 사용할 수 있다.

```javascript
async function loadMembers() {
    const response = await getMembers()

    members.value = response.data
}
```

```javascript
async function removeMember(id) {
    await deleteMember(id)
    await loadMembers()
}
```

- `loadMembers()`: 회원 목록을 조회하여 Store의 상태 변경
- `removeMember()`: 회원을 삭제하고 최신 회원 목록 조회

### Store 사용과 storeToRefs()

- Pinia Store는 값의 변경을 자동으로 감지하는 반응형 객체이다.

```javascript
const store = useMemberStore()
```

- Store의 State와 Getter는 Property로 직접 접근할 수 있다.

```javascript
console.log(store.members)
console.log(store.memberCount)
```

- Action은 Store에서 직접 호출할 수 있다.

```javascript
store.loadMembers()
store.removeMember(1)
```

#### 구조 분해 할당(Destructuring)

- 객체나 배열에 들어 있는 값을 개별 변수로 꺼내는 JavaScript 문법

```javascript
const member = {
    name: '홍길동',
    age: 28
}

const { name, age } = member

console.log(name)
console.log(age)
```

#### storeToRefs()

- Store의 State와 Getter를 개별 변수로 꺼낼 때 반응성을 유지하기 위해 사용한다.

```javascript
// 일반적인 구조 분해 할당은 Store Property와의 반응형 연결을 잃을 수 있다.
const { members, loading, errorMessage } = store
```

```javascript
// 반응성을 유지하면서 State와 Getter를 가져온다.
const { members, memberCount, loading, errorMessage } = storeToRefs(store)
```

- storeToRefs()로 가져온 값은 Ref이므로 JavaScript에서는 `.value`를 사용한다.
- Template에서는 `.value`를 생략한다.
- Action은 storeToRefs()의 반환 대상에 포함되지 않으므로 Store에서 직접 호출한다.

```html
<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'

// 1. 회원 Store 가져오기
const store = useMemberStore()

// 2. State와 Getter의 반응성을 유지하면서 가져오기
const { members, memberCount, loading, errorMessage } = storeToRefs(store)

// 3. Component가 Mount되면 Store의 Action 실행
onMounted(store.loadMembers)
</script>

<template>
    <p v-if="loading">회원 목록을 불러오는 중입니다.</p>
    <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

    <div v-else>
        <p>전체 회원 {{ memberCount }}명</p>

        <p v-for="member in members" :key="member.member_id">
            {{ member.name }}
        </p>
    </div>
</template>
```

#### State와 Action 사용 방법 비교

| 구분 | 사용 방법 |
|---|---|
| Store의 State 직접 접근 | `store.members` |
| Store의 Getter 직접 접근 | `store.memberCount` |
| storeToRefs()로 가져온 State | `members.value` |
| storeToRefs()로 가져온 Getter | `memberCount.value` |
| Template에서 State 사용 | `{{ members }}` |
| Template에서 Getter 사용 | `{{ memberCount }}` |
| Action 실행 | `store.loadMembers()` |

### Store에 둘 것과 두지 않을 것

- 여러 화면에서 공유하거나 화면 이동 후 유지할 필요가 있는 상태는 Store 후보가 된다.
    - 로그인 사용자 정보
    - 인증 상태
    - 여러 View에서 공유하는 회원 Cache
    - Application 전역 설정
- 특정 화면에서만 필요한 값은 Local State로 관리한다.
    - 특정 Modal의 열림 여부
    - 하나의 Form에서 사용하는 입력값
    - 하나의 View에서 사용하는 검색어
    - 특정 화면의 삭제 오류 메시지

### Provide/Inject

- 상위 Component의 데이터나 함수를 중간 Component에서 별도로 전달하지 않아도 하위 Component에서 사용할 수 있도록 하는 기능

#### Props Drilling

- 하위 Component에 데이터를 전달하기 위해 중간 Component에서도 사용하지 않는 Props를 계속 전달해야 하는 상황

```text
App.vue
└── MemberListView.vue
    └── MemberTable.vue
        └── MemberButton.vue
```

- 예를 들어 App.vue에서 관리하는 언어 설정을 MemberButton.vue에서 사용한다고 가정한다.

#### 기존 Props 방식

```text
App.vue
→ MemberListView.vue
→ MemberTable.vue
→ MemberButton.vue
```

- MemberListView.vue와 MemberTable.vue에서는 언어 설정을 사용하지 않더라도 하위 Component에 전달하기 위해 Props를 받아야 한다.

#### Provide/Inject 방식

```text
App.vue
    ↓ provide()
MemberButton.vue
    ↑ inject()
```

- App.vue에서 데이터를 제공하면 MemberButton.vue에서 같은 Key를 이용하여 데이터를 가져올 수 있다.
- 중간 Component에서는 별도로 Props를 선언하거나 전달할 필요가 없다.

```html
<!-- 상위 Component App.vue -->
<script setup>
import { provide, ref } from 'vue'

const locale = ref('ko')

// locale이라는 이름으로 언어 설정 제공
provide('locale', locale)
</script>
```

```html
<!-- 하위 Component MemberButton.vue -->
<script setup>
import { inject } from 'vue'

// locale이라는 이름으로 제공된 데이터 가져오기
const locale = inject('locale')
</script>

<template>
    <p>현재 언어: {{ locale }}</p>
</template>
```

- `provide()`: 하위 Component에서 사용할 데이터나 함수 제공
- `inject()`: 상위 Component에서 제공한 데이터나 함수 가져오기
- 상위 Component에서 locale.value를 변경하면 해당 Ref를 사용하는 하위 Component의 화면도 자동으로 갱신된다.

### 상태 관리 방식 비교

| 구분 | 사용 목적 | 사용 예시 |
|---|---|---|
| Local State | 현재 Component의 상태 관리 | 검색어, 입력값 |
| Props / Emit | 부모와 자식 간 데이터 및 Event 전달 | 회원 정보 전달, Form 제출 |
| Composable | 반복되는 상태 관리 Logic 재사용 | 로딩 및 오류 처리 |
| Pinia | 여러 Component의 상태 공유 및 관리 | 회원 목록, 로그인 정보 |
| Provide/Inject | 상위 Component의 데이터를 하위 Component에 제공 | 언어 설정, Theme 설정 |

---
---
<br><br>

# 09. Pinia를 이용한 회원 목록 상태 관리

- 08단계에서 MemberListView.vue가 관리하던 회원 목록 상태와 API 호출 Logic을 Pinia Store로 분리한다.
- 회원 목록 조회와 삭제는 Store에서 처리한다.
- 검색어와 삭제 확인, 삭제 오류 메시지는 View에서 관리한다.
- Composable과 Provide/Inject는 학습 예제로 확인하고 이번 실습에서는 Pinia를 적용한다.

### 1. Pinia 설치

- 프로젝트 Root에서 frontend 디렉터리로 이동하여 설치한다.

```bash
cd frontend
npm install pinia
```

- 설치 확인

```bash
npm list pinia
```

- package.json의 dependencies에 pinia가 추가되었는지 확인한다.

### 2. Pinia 등록

- [main.js](../frontend/src/main.js)
- createPinia()로 Pinia 인스턴스를 생성한다.
- `use(createPinia())`를 통해 Application 전체에서 Pinia를 사용할 수 있도록 등록한다.
- Router에서도 Store를 사용할 수 있도록 Pinia를 먼저 등록한다.

<details>
<summary>frontend/src/main.js 전체 코드</summary>

```javascript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

// 생성한 Application에 Pinia와 Router를 등록하고
// index.html의 id="app"인 요소에 연결
createApp(App).use(createPinia()).use(router).mount('#app')
```

</details>

### 3. Store 디렉터리 생성

- frontend/src 아래에 stores 디렉터리를 생성한다.

```text
frontend/
└── src/
    ├── api/
    │   ├── http.js
    │   └── memberApi.js
    ├── components/
    │   ├── MemberForm.vue
    │   └── MemberTable.vue
    ├── stores/
    │   └── memberStore.js
    ├── views/
    │   ├── MemberCreateView.vue
    │   ├── MemberDetailView.vue
    │   ├── MemberEditView.vue
    │   ├── MemberListView.vue
    │   └── NotFoundView.vue
    ├── router/
    │   └── index.js
    ├── App.vue
    └── main.js
```

### 4. Member Store 작성

- [memberStore.js](../frontend/src/stores/memberStore.js)
- Setup Store 방식으로 회원 Store를 정의한다.
- 08단계의 MemberListView.vue에서 관리하던 회원 목록, 로딩 상태, 조회 오류 메시지와 API 호출 Logic을 이동한다.

#### Store 구성

| 구분 | 이름 | 역할 |
|---|---|---|
| State | members | 회원 목록 |
| State | loading | 회원 목록 조회 진행 여부 |
| State | errorMessage | 회원 목록 조회 오류 메시지 |
| Getter | memberCount | 전체 회원 수 |
| Action | loadMembers() | 회원 목록 조회 |
| Action | removeMember(id) | 회원 삭제 및 목록 재조회 |

<details>
<summary>frontend/src/stores/memberStore.js 전체 코드</summary>

```javascript
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// 1. 회원 목록 조회 및 삭제 API 함수 불러오기
import { deleteMember, getMembers } from '../api/memberApi'

// 2. 여러 화면이 공유할 회원 목록과 Action을 정의한다.
export const useMemberStore = defineStore('member', () => {
    // 3. State: 회원 목록, 로딩 상태, 오류 메시지 선언
    const members = ref([])
    const loading = ref(false)
    const errorMessage = ref('')

    // 4. Getter: 전체 회원 수 계산
    const memberCount = computed(() => {
        return members.value.length
    })

    // 5. Action: 회원 목록 조회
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

    // 6. Action: 회원 삭제 후 서버의 최신 목록을 다시 조회한다.
    async function removeMember(id) {
        await deleteMember(id) // 회원 삭제 API 호출
        await loadMembers()    // 삭제 완료 후 최신 회원 목록 조회
    }

    // 7. 다른 Component에서 사용할 State, Getter, Action 반환
    return {
        members,
        memberCount,
        loading,
        errorMessage,
        loadMembers,
        removeMember
    }
})
```

</details>

- 회원 목록 조회 실패는 loadMembers()에서 처리한다.
- 회원 삭제 요청 실패는 removeMember()를 호출한 View에서 처리한다.
- 회원 삭제 성공 후 loadMembers()를 다시 실행하여 Store의 회원 목록을 갱신한다.

### 5. 회원 목록 상태를 Pinia로 이동

- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
- 기존 회원 API 함수의 직접 import를 제거하고 useMemberStore를 사용한다.
- storeToRefs()를 이용하여 Store의 State를 반응성을 유지하면서 가져온다.
- 검색어와 검색 결과는 현재 화면에서만 사용하므로 View에서 관리한다.
- 삭제 확인창과 삭제 오류 메시지도 View에서 관리한다.

#### 변경 전후 역할 비교

| 기능 | 08단계 | 09단계 |
|---|---|---|
| 회원 목록 | View | Store |
| 전체 회원 수 계산 | 미사용 | Store Getter |
| 로딩 상태 | View | Store |
| 조회 오류 메시지 | View | Store |
| 목록 조회 API 호출 | View | Store Action |
| 회원 삭제 API 호출 | View | Store Action |
| 삭제 후 목록 재조회 | View | Store Action |
| 검색어 | View | View |
| 검색 결과 계산 | View | View |
| 삭제 확인창 | View | View |
| 삭제 오류 메시지 | View | View |

<details>
<summary>frontend/src/views/MemberListView.vue 전체 코드</summary>

```html
<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'

// 1. 목록은 Store에서 읽고 검색어는 화면에서 관리한다.
const store = useMemberStore()

// 2. Store의 회원 목록, 로딩 상태, 오류 메시지를 반응성을 유지하면서 가져오기
const { members, loading, errorMessage } = storeToRefs(store)

// 3. 검색어와 삭제 오류 메시지는 현재 화면에서 사용하는 Local State로 관리
const keyword = ref('')
const deleteErrorMessage = ref('')

// 4. 검색은 이미 받아 온 목록에서 computed()로 처리
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    // 검색어가 없으면 전체 회원 목록 반환
    if (value === '') {
        return members.value
    }

    // 회원 이름에 검색어가 포함된 회원만 반환
    return members.value.filter(member => member.name.includes(value))
})

// 5. 삭제는 Store에 요청하고 결과를 같은 목록에 반영한다.
async function removeMember(id) {
    // 삭제 확인창에서 취소를 선택하면 함수 종료
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    deleteErrorMessage.value = '' // 기존 삭제 오류 메시지 초기화

    try {
        // Store의 회원 삭제 Action 실행 및 최신 회원 목록 조회
        await store.removeMember(id)
    } catch (error) {
        console.error(error)
        deleteErrorMessage.value = '회원을 삭제하지 못했습니다.'
    }
}

// 6. Component가 Mount되면 Store의 회원 목록 조회 Action 실행
onMounted(store.loadMembers)
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <!-- 7. 검색 Input과 검색어 상태 연결 -->
        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>

        <!-- 삭제 실패 시 회원 목록을 유지하면서 오류 메시지 출력 -->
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
                <!-- 9. Store에서 가져온 회원 목록의 검색 결과 반복 출력 -->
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

- memberCount Getter는 Store에 정의하며 현재 목록 화면에서는 사용하지 않는다.
- 회원 등록, 상세 조회, 수정 화면은 08단계의 구조를 유지한다.
- Backend와 회원 API Module은 변경하지 않는다.

### 6. 상태 관리 및 API 처리 흐름

#### 회원 목록 조회

```text
MemberListView.vue
→ onMounted(store.loadMembers)
→ memberStore.js
→ loadMembers()
→ memberApi.js
→ getMembers()
→ Axios GET /members
→ FastAPI
→ SELECT
→ SQLite
→ JSON Response
→ Store의 members.value 갱신
→ filteredMembers 재계산
→ v-for
→ 회원 목록 출력
```

#### 회원 검색

```text
검색어 입력
→ View의 keyword 변경
→ computed() 재계산
→ Store에서 가져온 members.value.filter()
→ filteredMembers
→ 검색 결과 출력
```

- 검색어는 View에서 관리한다.
- 회원 목록은 Store에서 가져온다.
- 검색 시 추가 HTTP Request는 발생하지 않는다.

#### 회원 삭제

```text
삭제 Button 클릭
→ View의 removeMember(id)
→ confirm()
→ Store의 removeMember(id)
→ memberApi.js의 deleteMember(id)
→ Axios DELETE /members/{member_id}
→ FastAPI
→ DELETE
→ SQLite
→ JSON Response
→ Store의 loadMembers()
→ 최신 회원 목록 조회
→ Store의 members.value 갱신
→ 회원 목록 화면 갱신
```

#### 회원 삭제 실패

```text
회원 삭제 API 요청 실패
→ Store의 removeMember(id)에서 오류 전달
→ View의 catch 실행
→ deleteErrorMessage.value 변경
→ 기존 회원 목록을 유지하면서 오류 메시지 출력
```

### 7. Backend와 Frontend 실행

- 프로젝트 Root에서 각각 새로운 터미널을 열어 실행한다.

#### Terminal 1 - Backend

```bash
cd backend
source .venv/Scripts/activate
uvicorn main:app --reload
```

#### Terminal 2 - Frontend

```bash
cd frontend
npm run dev
```

```text
FastAPI : http://localhost:8000
Vue     : http://localhost:5173
```

### 8. 실행 결과 확인

#### Pinia 등록

- package.json의 dependencies에 pinia가 추가되어 있다.
- Application 실행 시 Pinia 관련 오류가 발생하지 않는다.
- MemberListView.vue에서 회원 Store를 정상적으로 가져온다.

#### 회원 목록 조회

- 회원 목록 화면에 접속하면 Store의 loadMembers()가 실행된다.
- Server에서 조회한 회원 목록이 Store의 members에 저장된다.
- Store의 상태가 변경되면 회원 목록 화면이 자동으로 갱신된다.
- 회원 목록을 불러오는 동안 로딩 메시지가 표시된다.
- 조회 요청이 실패하면 오류 메시지가 표시된다.

#### 회원 검색

- 검색어를 입력하면 회원 이름에 해당 검색어가 포함된 회원만 표시된다.
- 검색어를 지우면 전체 회원 목록이 표시된다.
- 검색 결과가 없으면 '검색 결과가 없습니다.'가 표시된다.
- 검색 시 추가 HTTP Request가 발생하지 않는다.
- 검색하더라도 Store의 원본 회원 목록은 변경되지 않는다.

#### 회원 삭제

- 삭제 Button을 클릭하면 삭제 확인창이 표시된다.
- 취소하면 삭제 요청이 발생하지 않는다.
- 확인하면 Store의 removeMember() Action이 실행된다.
- 삭제 성공 후 Store의 회원 목록이 다시 조회된다.
- 삭제 요청 실패 시 기존 회원 목록을 유지하면서 오류 메시지가 표시된다.

#### 상태 유지

- 회원 목록 화면에서 다른 화면으로 이동해도 Store의 상태는 유지된다.
- 회원 목록 화면에 다시 진입하면 onMounted()에서 최신 회원 목록을 재조회한다.
- 다른 화면으로 이동했다가 돌아오면 Local State인 검색어는 초기화된다.
- Browser를 새로고침하면 Store 상태가 초기화되고 Server에서 회원 목록을 다시 조회한다.

#### 기존 CRUD 기능

- 회원 등록, 상세 조회, 수정, 삭제 기능이 정상적으로 동작한다.
- 회원 등록 후 목록으로 이동하면 등록된 회원이 표시된다.
- 회원 수정 후 목록으로 이동하면 변경된 회원 정보가 표시된다.