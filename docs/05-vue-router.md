# 05. Vue Router와 애플리케이션 구조

### Vue Router
- URL에 따라 표시할 컴포넌트를 연결하고 페이지 전체를 새로고침하지 않고 화면을 전환하는 기능을 제공한다.
- Vue Application에서 Routing을 관리하는 공식 라이브러리이다.
    - Routing: URL에 따라 표시할 화면을 결정하는 과정
    - Route: URL 경로와 해당 경로에 표시할 Component의 연결 정보
    - Router: 여러 Route를 관리하고 화면 이동을 처리하는 객체

#### 설치
- 프로젝트 Root에서 Vue Router를 설치한다.

```bash
npm install vue-router
```

### Router 설정
- `createRouter()`를 이용하여 Router 객체를 생성한다.
- `routes` 배열에 URL과 해당 URL에서 표시할 Component를 등록한다.

```javascript
import { createRouter, createWebHistory } from 'vue-router'
import MemberListView from '../views/MemberListView.vue'

const router = createRouter({
    history: createWebHistory(),
    routes: [
        {
            path: '/members',
            component: MemberListView
        }
    ]
})

export default router
```

| 설정 | 역할 |
|---|---|
| `createRouter()` | Router 객체 생성 |
| `createWebHistory()` | 브라우저의 History API를 이용하여 URL과 방문 기록 관리 |
| `routes` | Route 정보를 관리하는 배열 |
| `path` | URL 경로 |
| `component` | 해당 URL에서 표시할 Component |
| `redirect` | 다른 URL로 이동하도록 설정 |

### RouterLink와 RouterView
- `RouterLink`: 페이지 전체를 새로고침하지 않고 URL을 이동한다.
- `RouterView`: 현재 URL에 연결된 컴포넌트가 표시될 위치

    ```html
    <template>
        <header>
            <h1>회원 관리 프로그램</h1>

            <nav aria-label="주요 메뉴">
                <ul>
                    <li>
                        <RouterLink to="/members">회원 목록</RouterLink>
                    </li>
                    <li>
                        <RouterLink to="/members/new">회원 등록</RouterLink>
                    </li>
                </ul>
            </nav>
        </header>

        <main>
            <RouterView />
        </main>
    </template>
    ```

- 회원 목록을 클릭하면 `/members`로 이동하여 `RouterView`에 회원 목록 Component가 표시된다.
- 회원 등록을 클릭하면 `/members/new`로 이동하여 `RouterView`에 회원 등록 Component가 표시된다.
- 공통 Header와 메뉴는 유지되고 `RouterView`에 표시되는 Component가 변경된다.

#### to와 :to
- `to`: 고정된 문자열 경로를 전달할 때 사용한다.
- `:to`: JavaScript Expression을 이용하여 동적으로 경로를 생성할 때 사용한다.

    ```html
    <!-- 고정된 URL -->
    <RouterLink to="/members">회원 목록</RouterLink>

    <!-- 회원 번호에 따라 달라지는 URL -->
    <RouterLink :to="'/members/' + member.id">회원 상세</RouterLink>
    ```

### Dynamic Route
- URL의 일부를 동적으로 받을 때 사용한다.
- `:` 뒤에 Parameter 이름을 작성한다.

    ```javascript
    // src/router/index.js
    import MemberDetailView from '../views/MemberDetailView.vue'

    // routes 배열에 사용할 경로 설정
    const memberDetailRoute = {
        path: '/members/:id',
        component: MemberDetailView
    }
    ```

- `/members/1`, `/members/2` 등의 URL을 하나의 경로 설정으로 처리할 수 있다.

| URL | Route Parameter |
|---|---|
| `/members/1` | `id = '1'` |
| `/members/2` | `id = '2'` |
| `/members/3` | `id = '3'` |

- 일반적인 단일 Route Parameter는 문자열로 전달되므로 숫자로 사용할 때는 `Number()`를 이용하여 변환한다.

### useRoute()와 useRouter()

#### useRoute()
- 현재 URL의 경로 및 Parameter 정보를 가져올 때 사용한다.

    ```html
    <script setup>
    import { useRoute } from 'vue-router'

    const route = useRoute()

    console.log(route.params.id)
    </script>
    ```

- 현재 URL이 `/members/1`이고 Route 설정이 `/members/:id`라면 `route.params.id`는 문자열 `'1'`이다.

| Property | 역할 |
|---|---|
| `route.path` | 현재 URL 경로 |
| `route.params` | Dynamic Route의 Parameter 정보 |
| `route.query` | URL의 Query String 정보 |

#### useRouter()
- JavaScript 코드에서 화면을 이동할 때 사용한다.

    ```html
    <script setup>
    import { useRouter } from 'vue-router'

    const router = useRouter()

    function goToList() {
        router.push('/members')
    }
    </script>

    <template>
        <button type="button" @click="goToList">목록</button>
    </template>
    ```

- `router.push()`는 지정한 URL로 이동하고 브라우저 방문 기록에 추가한다.
- 주로 등록, 수정, 삭제 등의 작업이 완료된 후 화면을 이동할 때 사용한다.

#### useRoute()와 useRouter()의 차이

| 구분 | useRoute() | useRouter() |
|---|---|---|
| 목적 | 현재 Route 정보 확인 | 화면 이동 및 Routing 제어 |
| 사용 예시 | `route.params.id` | `router.push('/members')` |

### Composable
- Composition API를 활용한 반응형 상태와 Logic을 함수로 분리하여 재사용하는 방법
- 일반적으로 함수 이름은 `use`로 시작한다.
- 예를 들어 여러 View에서 회원 ID를 숫자로 변환하는 Logic이 반복된다면 함수로 분리할 수 있다.

    ```javascript
    // src/composables/useMemberRoute.js
    import { computed } from 'vue'
    import { useRoute } from 'vue-router'

    export function useMemberRoute() {
        // 1. 현재 Route 정보 가져오기
        const route = useRoute()

        // 2. 회원 번호를 숫자로 변환
        const memberId = computed(() => Number(route.params.id))

        // 3. 다른 Component에서 사용할 수 있도록 반환
        return { memberId }
    }
    ```

- 다른 Component에서 Composable을 import하여 사용할 수 있다.

    ```html
    <script setup>
    import { useMemberRoute } from '../composables/useMemberRoute'

    const { memberId } = useMemberRoute()

    console.log(memberId.value)
    </script>

    <template>
        <p>회원 번호: {{ memberId }}</p>
    </template>
    ```

- `computed()`를 사용하므로 Route Parameter가 변경되면 회원 번호도 다시 계산된다.

---
---
<br><br>

# 05. Router

- 04단계에서 하나의 화면에 표시하던 회원 관리 기능을 URL에 따라 여러 View로 분리한다.
- Vue Router를 이용하여 회원 목록, 등록, 상세, 수정 화면을 연결한다.
- Router 동작 확인을 위해 임시 회원 데이터를 사용한다.
- 현재 단계에서는 실제 회원 등록, 수정, 삭제 및 Database 저장을 처리하지 않는다.
- Composable은 개념 예제로만 확인하고 실습에서는 `useRoute()`를 직접 사용한다.

### 1. View 구조 만들기

- `src/views`, `src/router` 디렉터리를 생성한다.
- 각 화면에 해당하는 `.vue` 파일과 Router 설정 파일을 생성한다.
- 기존 `App.vue`와 `main.js`를 수정한다.

```text
src/
├── components/
│   ├── MemberForm.vue
│   └── MemberTable.vue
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

#### Component와 View의 차이
- Component는 여러 화면에서 재사용할 수 있는 UI 단위이다.
- View는 특정 Route에 연결되는 화면 단위이다.
- View도 Vue Component이며 프로젝트에서 역할에 따라 디렉터리를 구분한다.

| 파일 | 역할 | 작업 |
|---|---|---|
| MemberForm.vue | 회원 등록 및 수정 입력 Form | 기존 파일 유지 |
| MemberTable.vue | 기존 회원 목록 Table | 기존 파일 유지, 현재 단계 미사용 |
| MemberListView.vue | 회원 목록 화면 | 생성 |
| MemberCreateView.vue | 회원 등록 화면 | 생성 |
| MemberDetailView.vue | 회원 상세 화면 | 생성 |
| MemberEditView.vue | 회원 수정 화면 | 생성 |
| NotFoundView.vue | 정의되지 않은 URL에 대한 404 화면 | 생성 |
| router/index.js | Router 설정 | 생성 |
| App.vue | 공통 화면 구조와 메뉴 | 수정 |
| main.js | Vue Application 생성 및 Router 등록 | 수정 |

- `MemberForm.vue`는 등록과 수정 화면에서 재사용한다.
- `MemberTable.vue`는 기존의 수정 및 삭제 Event를 사용하는 구조이므로 현재 단계에서는 사용하지 않는다.
- 회원 상세 화면으로 이동하는 `RouterLink`를 확인하기 위해 `MemberListView.vue`에서 직접 Table을 작성한다.

### 2. Router 설정

- `src/router/index.js`
    - `createRouter()`로 Router 객체를 생성한다.
    - `createWebHistory()`로 URL과 방문 기록을 관리한다.
    - `routes` 배열에 URL과 View Component를 연결한다.
    - 기본 경로인 `/`로 접속하면 `/members`로 이동한다.
    - 정의되지 않은 URL은 `NotFoundView.vue`에 연결한다.

#### Route 구성

| URL | Component | 역할 |
|---|---|---|
| `/` | Redirect | 회원 목록으로 이동 |
| `/members` | MemberListView | 회원 목록 |
| `/members/new` | MemberCreateView | 회원 등록 |
| `/members/:id` | MemberDetailView | 회원 상세 |
| `/members/:id/edit` | MemberEditView | 회원 수정 |
| `/:pathMatch(.*)*` | NotFoundView | 정의되지 않은 URL 처리 |

<details>
<summary>src/router/index.js 전체 코드</summary>

```javascript
import { createRouter, createWebHistory } from 'vue-router'

// 1. Route에 연결할 View Component 불러오기
import MemberListView from '../views/MemberListView.vue'
import MemberCreateView from '../views/MemberCreateView.vue'
import MemberDetailView from '../views/MemberDetailView.vue'
import MemberEditView from '../views/MemberEditView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// 2. createRouter(): Router 객체 생성
const router = createRouter({
    // createWebHistory(): 브라우저의 방문 기록을 이용하여 URL을 관리한다.
    history: createWebHistory(),

    // 3. routes: URL과 표시할 컴포넌트를 정의한다.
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
            // 정의되지 않은 URL에 대한 404 화면
            path: '/:pathMatch(.*)*',
            component: NotFoundView
        }
    ]
})

// 4. main.js에서 사용할 수 있도록 Router 객체 내보내기
export default router
```

</details>

### 3. Router 등록

- `src/main.js`
    - `router/index.js`에서 생성한 Router 객체를 import한다.
    - `use(router)`를 통해 Application 전체에서 Router 기능을 사용할 수 있도록 등록한다.
    - Router를 등록한 후 Application을 Mount한다.

<details>
<summary>src/main.js 전체 코드</summary>

```javascript
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// 생성한 Application을 index.html의 id="app"인 요소에 연결
createApp(App).use(router).mount('#app')
```

</details>

#### Application 실행 순서

```text
createApp(App)   Vue Application 생성
use(router)      Router 등록
mount('#app')    실제 DOM에 연결
```

### 4. 공통 화면 구조와 메뉴 작성

- `src/App.vue`
    - 04단계에서 작성한 회원 목록, 검색어, 수정 대상 및 CRUD 처리 코드를 제거한다.
    - Application에서 공통으로 사용할 프로그램 제목과 메뉴를 작성한다.
    - `RouterLink`로 회원 목록과 회원 등록 화면을 연결한다.
    - `RouterView`에 현재 URL에 해당하는 View를 표시한다.

<details>
<summary>src/App.vue 전체 코드</summary>

```html
<template>
    <header>
        <h1>회원 관리 프로그램</h1>

        <!-- 1. RouterLink를 이용하여 메뉴와 URL 연결 -->
        <nav aria-label="주요 메뉴">
            <ul>
                <li>
                    <RouterLink to="/members">회원 목록</RouterLink>
                </li>
                <li>
                    <RouterLink to="/members/new">회원 등록</RouterLink>
                </li>
            </ul>
        </nav>
    </header>

    <main>
        <!-- 2. 현재 URL에 연결된 View Component 표시 -->
        <RouterView />
    </main>
</template>
```

</details>

### 5. 회원 목록 화면 작성

- `src/views/MemberListView.vue`
    - Router 동작을 확인하기 위해 임시 회원 데이터를 사용한다.
    - `v-for`를 이용하여 회원 목록을 출력한다.
    - `RouterLink`를 이용하여 회원 이름을 클릭하면 해당 회원의 상세 화면으로 이동하도록 설정한다.
    - `:to`를 이용하여 회원 번호에 따라 URL을 동적으로 생성한다.

<details>
<summary>src/views/MemberListView.vue 전체 코드</summary>

```html
<script setup>
// 1. 임시 회원 목록의 번호로 상세 화면 링크를 만든다.
const members = [
    { id: 1, name: '홍길동', age: 28, gender: '남성', region: '대구' },
    { id: 2, name: '김철수', age: 31, gender: '남성', region: '대전' }
]
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <table>
            <caption>회원 목록</caption>

            <thead>
                <tr>
                    <th scope="col">번호</th>
                    <th scope="col">회원 이름</th>
                    <th scope="col">나이</th>
                    <th scope="col">성별</th>
                    <th scope="col">지역</th>
                </tr>
            </thead>
            <tbody>
                <!-- 2. 임시 회원 목록을 반복하여 출력 -->
                <tr v-for="member in members" :key="member.id">
                    <td>{{ member.id }}</td>
                    <td>
                        <!-- 3. 회원 번호를 이용하여 상세 화면으로 이동 -->
                        <RouterLink :to="'/members/' + member.id">{{ member.name }}</RouterLink>
                    </td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.gender }}</td>
                    <td>{{ member.region }}</td>
                </tr>
            </tbody>
        </table>
    </section>
</template>
```

</details>

#### 회원별 이동 경로

| 회원 번호 | 회원 이름 | 이동 URL |
|---|---|---|
| 1 | 홍길동 | `/members/1` |
| 2 | 김철수 | `/members/2` |

### 6. 회원 등록 화면 작성

- `src/views/MemberCreateView.vue`
    - 04단계에서 작성한 `MemberForm.vue`를 재사용한다.
    - `member` Prop을 전달하지 않으므로 기본값인 `null`이 적용된다.
    - 등록 상태의 Form이 표시된다.
    - 현재 단계에서는 입력 Form 표시와 화면 이동만 확인한다.

<details>
<summary>src/views/MemberCreateView.vue 전체 코드</summary>

```html
<script setup>
// 1. 공통 회원 입력 Form Component 불러오기
import MemberForm from '../components/MemberForm.vue'
</script>

<template>
    <section aria-labelledby="member-create-title">
        <h2 id="member-create-title">회원 등록</h2>

        <!-- 2. member Prop을 전달하지 않고 등록 상태의 Form 표시 -->
        <MemberForm />
    </section>
</template>
```

</details>

### 7. 회원 상세 화면 작성

- `src/views/MemberDetailView.vue`
    - `useRoute()`를 이용하여 현재 Route 정보를 가져온다.
    - `route.params.id`를 이용하여 URL에서 전달받은 회원 번호를 출력한다.
    - 회원 번호를 이용하여 수정 화면으로 이동하는 URL을 생성한다.

<details>
<summary>src/views/MemberDetailView.vue 전체 코드</summary>

```html
<script setup>
import { useRoute } from 'vue-router'

// 1. 현재 경로의 회원 번호를 상세 화면과 수정 링크에 사용한다.
const route = useRoute()
</script>

<template>
    <article>
        <h2>회원 상세</h2>

        <!-- 2. URL에서 전달받은 회원 번호 출력 -->
        <p>회원 번호: {{ route.params.id }}</p>

        <!-- 3. 현재 회원 번호를 이용하여 수정 화면으로 이동 -->
        <RouterLink :to="'/members/' + route.params.id + '/edit'">수정</RouterLink>
    </article>
</template>
```

</details>

#### 회원 상세 화면 이동 예시

```text
홍길동 클릭
    ↓
/members/1
    ↓
MemberDetailView.vue
    ↓
route.params.id = '1'
    ↓
회원 번호: 1
```

### 8. 회원 수정 화면 작성

- `src/views/MemberEditView.vue`
    - `useRoute()`를 이용하여 수정할 회원 번호를 가져온다.
    - 임시 회원 목록에서 해당 회원 번호와 일치하는 회원 객체를 찾는다.
    - `route.params.id`는 문자열이므로 `Number()`를 이용하여 숫자로 변환한다.
    - `MemberForm.vue`에 수정할 회원 객체를 Prop으로 전달한다.
    - 전달받은 회원 객체를 이용하여 수정 상태의 Form을 표시한다.
    - 수정 취소 시 `router.push()`를 이용하여 회원 상세 화면으로 이동한다.
    - 현재 단계에서는 실제 수정 내용을 저장하지 않는다.

<details>
<summary>src/views/MemberEditView.vue 전체 코드</summary>

```html
<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MemberForm from '../components/MemberForm.vue'

// 1. 현재 Route 정보와 Router 객체 가져오기
const route = useRoute()
const router = useRouter()

// 2. 수정 화면 확인을 위한 임시 회원 목록
const members = [
    { id: 1, name: '홍길동', age: 28, gender: '남성', region: '대구' },
    { id: 2, name: '김철수', age: 31, gender: '남성', region: '대전' }
]

// 3. URL의 회원 번호와 일치하는 회원 객체 검색
const member = computed(() => {
    const id = Number(route.params.id)

    return members.find(member => member.id === id)
})

// 4. 수정 취소 시 회원 상세 화면으로 이동
function cancelEdit() {
    router.push('/members/' + route.params.id)
}
</script>

<template>
    <section aria-labelledby="member-edit-title">
        <h2 id="member-edit-title">회원 수정</h2>

        <!-- 5. 수정할 회원 번호 출력 -->
        <p>수정할 회원 번호: {{ route.params.id }}</p>

        <!-- 6. 수정할 회원 객체를 Prop으로 전달 -->
        <MemberForm v-if="member" :member="member" @cancel="cancelEdit" />

        <!-- 해당 회원이 존재하지 않으면 안내 메시지 출력 -->
        <p v-else>회원을 찾을 수 없습니다.</p>
    </section>
</template>
```

</details>

#### 회원 등록과 수정 화면의 차이

| 구분 | 회원 등록 | 회원 수정 |
|---|---|---|
| URL | `/members/new` | `/members/:id/edit` |
| View | MemberCreateView | MemberEditView |
| 공통 Component | MemberForm | MemberForm |
| member Prop | 전달하지 않음 | 회원 객체 전달 |
| Form 초기값 | 기본값 | 기존 회원 정보 |
| Submit Button | 등록 | 수정 |
| 수정 취소 Button | 표시하지 않음 | 표시 |

- 동일한 `MemberForm.vue`를 사용하지만 부모 View에서 전달하는 Prop에 따라 등록과 수정 상태가 결정된다.

### 9. 404 화면 작성

- `src/views/NotFoundView.vue`
    - Router에 정의되지 않은 URL로 접속했을 때 표시할 화면을 작성한다.
    - 회원 목록으로 돌아갈 수 있도록 `RouterLink`를 작성한다.

<details>
<summary>src/views/NotFoundView.vue 전체 코드</summary>

```html
<template>
    <section>
        <h2>페이지를 찾을 수 없습니다.</h2>

        <!-- 회원 목록 화면으로 이동 -->
        <RouterLink to="/members">회원 목록으로 이동</RouterLink>
    </section>
</template>
```

</details>

- `router/index.js`에 작성한 다음 Route와 연결된다.

```javascript
{
    path: '/:pathMatch(.*)*',
    component: NotFoundView
}
```

- 다른 Route와 일치하지 않는 URL을 처리한다.
- `/members/999`처럼 Route는 존재하지만 회원 데이터가 없는 경우와 정의되지 않은 URL은 구분한다.

### 10. Router 동작 흐름

#### 회원 목록 이동

```text
회원 목록 RouterLink 클릭
    ↓
URL이 /members로 변경
    ↓
Router에서 일치하는 Route 검색
    ↓
MemberListView.vue 선택
    ↓
App.vue의 RouterView에 회원 목록 표시
```

#### 회원 상세 이동

```text
회원 목록에서 홍길동 클릭
    ↓
URL이 /members/1로 변경
    ↓
/members/:id Route와 일치
    ↓
MemberDetailView.vue 표시
    ↓
route.params.id로 회원 번호 확인
```

#### 회원 수정 이동

```text
회원 상세 화면에서 수정 클릭
    ↓
URL이 /members/1/edit로 변경
    ↓
MemberEditView.vue 표시
    ↓
route.params.id로 회원 번호 확인
    ↓
임시 회원 목록에서 해당 회원 검색
    ↓
MemberForm.vue에 member Prop 전달
    ↓
기존 회원 정보가 입력된 수정 Form 표시
```

### 11. 코드에서 사용한 Vue Router 문법 확인

| Vue Router 문법 | 적용 대상 및 역할 |
|---|---|
| `createRouter()` | Router 객체 생성 |
| `createWebHistory()` | URL과 브라우저 방문 기록 관리 |
| `routes` | URL과 View Component 연결 |
| `redirect` | 기본 경로에서 회원 목록으로 이동 |
| `use(router)` | Application에 Router 등록 |
| `RouterLink` | 페이지 전체를 새로고침하지 않고 화면 이동 |
| `RouterView` | 현재 Route에 해당하는 View 표시 |
| `:to` | 동적인 URL 생성 |
| `:id` | Dynamic Route Parameter 선언 |
| `useRoute()` | 현재 Route 정보 가져오기 |
| `route.params.id` | URL에서 회원 번호 가져오기 |
| `useRouter()` | Router 객체 가져오기 |
| `router.push()` | JavaScript에서 화면 이동 |
| `/:pathMatch(.*)*` | 정의되지 않은 URL 처리 |

### 12. 실행 결과 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- `/`로 접속하면 `/members`로 이동한다.
- 회원 목록 화면에 홍길동과 김철수가 표시된다.
- 회원 등록 메뉴를 클릭하면 `/members/new`로 이동한다.
- 회원 등록 화면에서 등록 상태의 Form이 표시된다.
- 회원 이름 입력창으로 포커스가 이동한다.
- 회원 목록에서 홍길동을 클릭하면 `/members/1`로 이동한다.
- 회원 상세 화면에 회원 번호 1이 표시된다.
- 수정 링크를 클릭하면 `/members/1/edit`로 이동한다.
- 회원 수정 화면에서 홍길동의 기존 회원 정보가 표시된다.
- 수정 취소 Button을 클릭하면 해당 회원의 상세 화면으로 이동한다.
- `/members/999/edit`로 접속하면 회원을 찾을 수 없다는 메시지가 표시된다.
- `/unknown`으로 접속하면 404 화면이 표시된다.
- 404 화면에서 회원 목록으로 이동할 수 있다.
- RouterLink를 이용하여 이동할 때 페이지 전체가 새로고침되지 않는다.
- 화면을 이동해도 공통 프로그램 제목과 메뉴가 유지된다.
- 브라우저의 뒤로 가기와 앞으로 가기가 정상적으로 동작한다.
- 브라우저 개발자 도구의 Console에 오류가 발생하지 않는다.