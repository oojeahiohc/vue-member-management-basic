# 05. Vue Router와 애플리케이션 구조
### Vue Router
- URL에 따라 표시할 컴포넌트를 연결하고, 페이지 전체를 새로고침하지 않고 화면을 전환하는 기능을 제공한다.
#### 설치
```bash
npm install vue-router
```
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
                <RouterLink to="/members">
                    회원 목록
                </RouterLink>
                </li>
                <li>
                <RouterLink to="/members/new">
                    회원 등록
                </RouterLink>
                </li>
            </ul>
            </nav>
        </header>

        <main>
            <RouterView />
        </main>
    </template>
    ```
### Dynamic Route
- URL의 일부를 동적으로 받을 때 사용한다.
    ```javascript
    // src/router/index.js
    import MemberDetailView from '../views/MemberDetailView.vue'

    // routes 배열에 사용할 경로 설정
    const memberDetailRoute = {
        path: '/members/:id',
        component: MemberDetailView
    }
    ```
    - /members/1, /members/2 등의 URL을 하나의 경로 설정으로 처리할 수 있다.

### useRoute()와 useRouter()
- `useRoute()`: 현재 URL의 경로 및 파라미터 정보를 가져올 때 사용한다.
    ```html
    <script setup>
        import { useRoute } from 'vue-router'

        const route = useRoute()

        console.log(route.params.id)
    </script>
    ```
- `useRouter()`: JavaScript 코드에서 화면을 이동할 때 사용한다.
    ```html
    <script setup>
        import { useRouter } from 'vue-router'

        const router = useRouter()

        function goToList() {
            router.push('/members')
        }
    </script>
    ```
    - 주로 등록, 수정, 삭제 등의 작업이 완료된 후 화면을 이동할 때 사용

### Composable
- Composition API를 활용한 반응형 상태와 로직을 함수로 분리하여 재사용하는 방법
    - 예를 들어 여러 View에서 회원 ID를 숫자로 변환하는 로직이 반복 된다면 함수로 분리할 수 있다.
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
---
---
<br><br>

# 05. Router
- View 구조 만들기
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
    - Component는 여러 화면에서 재사용할 UI 단위이고, View는 특정 Route에 연결되는 화면 단위로 구분한다.
- [index.js](../frontend/src/router/index.js)
    - Router 설정
- [main.js](../frontend/src/main.js)
    - Router 등록
    - `use(router)`를 통해 애플리케이션 전체에서 Router 기능을 사용할 수 있다.
- [App.vue](../frontend/src/App.vue)
    - 공통 화면 구조와 메뉴를 제공하고, URL에 따라 각 View를 표시하는 역할만 담당하도록 단순화한다.
- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
    - Router 동작 확인을 위해 임시 데이터 사용
    ```html
    <script setup>
    // 임시 회원 목록의 번호로 상세 화면 링크를 만든다.
    const members = [
        {
            id: 1,
            name: '홍길동',
            age: 28,
            gender: '남성',
            region: '대구'
        },
        {
            id: 2,
            name: '김철수',
            age: 31,
            gender: '남성',
            region: '대전'
        }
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
                        <th scope="col">이름</th>
                        <th scope="col">나이</th>
                        <th scope="col">성별</th>
                        <th scope="col">지역</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="member in members" :key="member.id">
                        <td>{{ member.id }}</td>
                        <td>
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
- [MemberCreateView.vue](../frontend/src/views/MemberCreateView.vue)
    - 실제 저장 처리는 이후에 적용
    ```html
    <script setup>
    import MemberForm from '../components/MemberForm.vue'
    </script>

    <template>
        <section aria-labelledby="member-create-title">
            <h2 id="member-create-title">회원 등록</h2>

            <!-- 등록 화면에 입력 폼을 표시한다. 저장은 API 연결 단계에서 구현한다. -->
            <MemberForm />
        </section>
    </template>
    ```

- [MemberDetailView.vue](../frontend/src/views/MemberDetailView.vue)
    ```html
    <script setup>
    import { useRoute } from 'vue-router'

    // 현재 경로의 회원 번호를 상세 화면과 수정 링크에 사용한다.
    const route = useRoute()
    </script>

    <template>
        <article>
            <h2>회원 상세</h2>
            <p>회원 번호: {{ route.params.id }}</p>

            <RouterLink :to="'/members/' + route.params.id + '/edit'">수정</RouterLink>
        </article>
    </template>
    ```

- [MemberEditView.vue](../frontend/src/views/MemberEditView.vue)
    ```html
    <script setup>
    import { useRoute } from 'vue-router'
    import MemberForm from '../components/MemberForm.vue'

    // 수정할 번호와 폼을 표시한다. 회원 조회는 API 연결 단계에서 구현한다.
    const route = useRoute()
    </script>

    <template>
        <section>
            <h2>회원 수정</h2>
            <p>수정할 회원 번호: {{ route.params.id }}</p>

            <MemberForm />
        </section>
    </template>
    ```

- [NotFoundView.vue](../frontend/src/views/NotFoundView.vue)
    - 정의되지 않은 URL에 대한 404 화면