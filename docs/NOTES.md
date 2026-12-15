# Vue
```
웹 사용자 인터페이스를 만들기 위한 JavaScript Framework
HTML, CSS, JavaScript를 기반으로 화면을 구성하고, 화면에서 사용하는 데이터를 상태(State)로 관리한다.
상태와 화면의 관계를 미리 정의해 두면 상태가 변경될 때 Vue가 이를 추적하여 필요한 화면을 갱신한다.
이러한 동작을 Reactivity(반응성)라고 한다.
```
- 상태: 화면이나 애플리케이션의 동작에 영향을 주는 데이터
- 반응성: 데이터의 변경을 Vue가 감지하여 관련 화면을 자동으로 갱신하는 기능
### Component
- 화면의 특정 부분과 그 부분에서 사용하는 데이터와 동작을 하나의 단위로 묶은 것

### Vue 구조
- Vue 프로젝트에서는 일반적으로 .vue 확장자를 사용하는 Single-File Component(SFC)를 사용한다.
- *.vue 구조
    ```text
    <script setup>
    // JavaScript Logic
    </script>

    <template>
    <!-- 화면 구조 -->
    </template>

    <style>
    /* CSS */
    </style>
    ```
### Composition API
-  Vue Component의 상태와 동작을 ref(), reactive(), computed(), watch(), onMounted() 같은 함수들을 사용하여 구성하는 API 방식

### Vite
- Vue 프로젝트를 실행할 개발 서버와 배포용 파일을 만드는 Build 기능을 제공하는 Build Tool
<br><br>

# Vue 프로젝트 생성
### 개발 환경 구성
- Node.js 설치: Vue 개발 서버와 빌드 도구 등을 실행하는 데 사용
- npm: Vue와 필요한 라이브러리를 설치하고 프로젝트 관련 명령어를 실행하는 데 사용
- 버전 확인
    ```
    node --version
    npm --version
    ```
### 프로젝트 생성
- 기존 파일과의 충돌을 방지하기 위해 빈 디렉터리에서 실행
1. 현재 디렉터리에서 프로젝트 생성
    ```
    npm create vue@latest .
    ```
2. npm Package 이름 입력
    ```
    Package name: 
    ```
3. Use TypeScript? No
4. 프로젝트에 포함할 기능 선택
    ```
    Select features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 필요 시점에 설치하기 위해 아무것도 선택하지 않고 Enter
5. 실험적인 Vite 구성이나 실험 단계의 Vue 버전을 사용할 건지 선택
    ```
    Select experimental features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 안정 버전 사용을 위해 아무것도 선택하지 않고 Enter
6. 기본 예제 코드를 건너뛸 건지 선택
    ```
    Skip all example code and start with a blank Vue project? Yes
    ```
7. package.json에 적힌 의존성들을 현재 프로젝트에 설치
    ```
    npm install
    ```
8. 서버 실행 후 기본 화면 확인
    ```
    npm run dev
    ```
9. App.vue 작성
    - `<template>`에 HTML 구조만 작성 후 화면을 확인한다.
<br><br>

# Vite 기반 Vue 프로젝트 구조
```text
vue/
├── public/             -- 정적 Resource를 관리하는 디렉터리
├── src/
│   ├── assets/         -- import하여 사용할 이미지나 CSS 등의 Resource를 관리하는 디렉터리
│   ├── components/     -- Vue Component를 관리하는 디렉터리
│   ├── App.vue         -- Vue Application의 시작점이 되는 Root Component
│   └── main.js         -- Vue Application을 시작하는 JavaScript Entry Point
├── .gitignore
├── index.html          -- 브라우저가 처음 읽는 HTML이며 Vite 프로젝트의 Entry Point
├── package.json        -- 프로젝트 정보와 npm Script, Dependency 관리
├── package-lock.json
└── vite.config.js      -- Vite 설정 파일
```
<br><br>

# Template 문법
- HTML을 기반으로 화면 구조를 작성하면서 Vue 상태와 연결하는 문법을 사용할 수 있다.
### Interpolation
- JavaScript 상태의 값을 Template에 문자열로 출력하는 방법
    - 중괄호 두 개 `{{ }}` 문법을 사용
    - JavaScript Expression도 사용할 수 있다.
        ```JavaScript
        <script setup>
        const name = '홍길동'
        </script>

        <template>
        <p>이름: {{ name }}</p>
        <p>{{ name.toUpperCase() }}</p>
        </template>
        ```
### Directive
- DOM에 특정 동작을 적용하기 위해 제공하는 `v-`로 시작하는 문법
    - 대표적인 Directive
        ```
        v-bind   HTML Attribute와 상태 연결, :로 줄여서 작성할 수 있다.
        v-on     Event와 함수 연결, @로 줄여서 작성할 수 있다.
        v-model  Form 입력값과 상태 연결
        v-if     조건에 따른 렌더링
        v-for    데이터 반복 렌더링
        ```
<br><br>

# 반응형 상태
### ref()
- 값을 반응형 상태로 만들며 값을 담는 반응형 Ref 객체를 만든다.
- `ref()`가 반환한 객체의 실제 값은 `.value`에 저장된다.
- `<script setup>`의 JavaScript 코드에서 값을 읽거나 변경할 때는 .value를 사용한다.
- Template에서는 Vue가 Ref의 값을 자동으로 꺼내서 처리하므로 .value를 붙이지 않는다.
    ```javascript
    <script setup>
    import { ref } from 'vue';

    const statusMessage = ref('회원 정보를 입력하세요.');
    console.log(statusMessage.value);
    </script>

    <template>
    <p>{{ statusMessage }}</p>
    </template>
    ```
### reactive()
- Object 자체를 반응형 Object로 만든다.
- 주로 객체와 배열같은 JavaScript 객체 타입을 반응형 상태로 관리할 때 사용한다.
    - 독립된 값에는 ref()를 주로 사용하지만, ref()에도 객체와 배열을 저장할 수 있다.
- reactive()로 만든 객체는 `.value` 없이 Property에 직접 접근한다.
    ```javascript
    <script setup>
    import { reactive } from 'vue';

    const member = reactive({
    name: '',
    age: null,
    region: '서울'
    });

    member.name = '홍길동';
    member.age = 28;
    </script>

    <template>
    <p>{{ member.name }}</p>
    <p>{{ member.age }}</p>
    </template>
    ```
<br><br>

# 조건 · 반복 렌더링

### 조건부 렌더링
- Vue에서는 상태에 따라 Element를 렌더링하거나 숨길 수 있다.
    -  `v-if`: 조건식이 True일 때만 요소를 렌더링한다.
    - `v-else-if`와 `v-else`를 사용하면 여러 조건을 연결할 수 있다.
    - `v-show`: `v-if`와 달리 요소를 DOM에 유지하고 CSS속성을 변경하여 화면 표시 여부를 제어한다.

### 반복 렌더링
- `v-for` Array의 각 데이터를 같은 구조로 반복해서 표시할 때 사용할 수 있다.
- `:key` 로 각 Item을 구분할 수 있는 고유한 key를 지정한다.
        - Vue가 목록을 갱신할 때 각 DOM Node가 어떤 데이터에 해당하는지 추적할 수 있다.

### computed()
- 기존 반응형 상태를 기반으로 계산된 값을 만들 때 사용한다.
- 참조하는 상태의 변경을 감지하여 자동으로 다시 계산한다.
- JavaScript에서는 .value로 접근하며, 템플릿에서는 생략
- 상태가 변경되지 않으면 기존 계산 결과를 재사용(캐싱)

### watch()
- 특정 반응형 상태의 변경을 감지하여 추가 작업을 실행할 때 사용
    ```javascript
    watch(keyword, (newValue, oldValue) => {
    console.log(`검색어 변경: ${oldValue} → ${newValue}`)
    })
    ```
    - keyword가 변경되면 콜백 함수가 실행되며, newValue는 변경 후 값, oldValue는 변경 전 값을 의미한다.
    - 주로 상태 변경에 따른 API 호출, 로그 출력, 데이터 저장 등에 사용
<br><br>

# Component와 데이터 흐름

### Props
- Props는 부모 컴포넌트에서 자식 컴포넌트로 데이터를 전달할 때 사용한다.
- 부모에서는 일반 HTML Attribute처럼 값을 전달한다.
    ```html
    <MemberTable :members="filteredMembers" />
    ```
- 자식 컴포넌트의 `<script setup>`에서는 `defineProps()`로 받을 Props를 선언한다.
    ```javascript
        <script setup>
        const props = defineProps({
        members: {
            type: Array,
            required: true
        }
        })
        </script>
    ```
- Props는 단방향 데이터 흐름을 따르므로 자식은 전달받은 데이터를 직접 변경하지 않는 것이 원칙이다.
- 변경이 필요하면 emit()으로 부모에게 요청하고, 부모가 실제 데이터를 변경한다.

### Component Event와 Emit
- `emit()`은 자식 컴포넌트에서 발생한 이벤트와 데이터를 부모 컴포넌트에 전달할 때 사용한다.
- 자식 컴포넌트의 `<script setup>`에서는 `defineEmits()`로 부모에게 전달할 이벤트를 선언한다.
    ```javascript
    const emit = defineEmits(['edit', 'delete'])
    ```
- 버튼을 클릭하면 delete 이벤트와 member.id를 부모에게 전달한다.
    ```html
    <button @click="emit('delete', member.id)">삭제</button>
    ```
- 부모는 @delete로 이벤트를 받아 removeMember(member.id)를 실행한다.
    ```html
    <MemberTable @delete="removeMember" />
    ```

### Lifecycle
- 컴포넌트가 생성되고, 화면에 연결되고, 갱신되고, 제거되는 과정
    ```text
    컴포넌트 생성
        ↓
    마운트(Mount): DOM에 연결
        ↓
    업데이트(Update): 상태 변경에 따라 화면 갱신
        ↓
    언마운트(Unmount): DOM에서 제거
    ```
- 대표적으로 `onMounted()`는 Component가 DOM에 Mount된 뒤 실행할 작업을 등록한다.

### Template Ref
- 특정 DOM 요소나 자식 컴포넌트에 직접 접근할 때 사용
    ```javascript
    <script setup>
    import { onMounted, ref } from 'vue'

    const nameInput = ref(null)

    onMounted(() => {
    nameInput.value?.focus()
    })
    </script>

    <template>
    <input ref="nameInput" type="text">
    </template>
    ```
    - ref(null) : DOM 요소를 참조할 변수 선언
    - ref="nameInput" : 실제 DOM 요소와 변수 연결
    - onMounted() : DOM 연결이 완료된 후 작업 실행
    - focus() : 해당 입력 요소에 커서 이동
    - ?. : 값이 null 또는 undefined가 아닐 때만 실행

### Slot
- 부모 컴포넌트에서 작성한 템플릿 내용을 자식 컴포넌트의 지정된 위치에 삽입할 때 사용
    ```html
    <!-- 자식 컴포넌트 (BaseSection.vue) -->
    <template>
        <section>
            <slot></slot>
        </section>
    </template>
    ```
    ```html
    <!-- 부모 컴포넌트 -->
    <BaseSection>
        <h2>회원 목록</h2>
    </BaseSection>
    ```
    ```html
    <!-- 최종 렌더링 결과 -->
    <section>
        <h2>회원 목록</h2>
    </section>
    ```

# Vue Router
- URL에 따라 표시할 컴포넌트를 연결하고, 페이지 전체를 새로고침하지 않고 화면을 전환하는 기능을 제공한다.
### 설치
    ```bash
    npm install vue-router
    ```
### Router 설정 [index.js](../src/router/index.js)

### Router 등록 [main.js](../src/main.js)
- `use(router)`를 통해 애플리케이션 전체에서 Router 기능을 사용할 수 있다.

### RouterLink와 RouterView
- `RouterLink`: 페이지 전체를 새로고침하지 않고 URL을 이동한다.
- `RouterView`: 현재 URL에 연결된 컴포넌트가 표시될 위치
    ```javascript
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
    {
    path: '/members/:id',
    component: MemberDetailView
    }
    ```
    - /members/1, /members/2 등의 URL을 하나의 경로 설정으로 처리할 수 있다.

### useRoute()와 useRouter()
- `useRoute()`: 현재 URL의 경로 및 파라미터 정보를 가져올 때 사용한다.
    ```javascript
    <script setup>
    import { useRoute } from 'vue-router'

    const route = useRoute()

    console.log(route.params.id)
    </script>
    ```
- `useRouter()`: JavaScript 코드에서 화면을 이동할 때 사용한다.
    ```javascript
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
    const route = useRoute()

    const memberId = computed(() => {
        return Number(route.params.id)
    })

    return {
        memberId
    }
    }
    ```