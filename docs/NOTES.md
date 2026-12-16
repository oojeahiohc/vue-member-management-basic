# Vue
```text
웹 사용자 인터페이스를 만들기 위한 JavaScript Framework
HTML, CSS, JavaScript를 기반으로 화면을 구성하고, 화면에서 사용하는 데이터를 상태(State)로 관리한다.
상태와 화면의 관계를 미리 정의해 두면 상태가 변경될 때 Vue가 이를 추적하여 필요한 화면을 갱신한다.
이러한 동작을 Reactivity(반응성)라고 한다.
```
- 상태: 화면이나 애플리케이션의 동작에 영향을 주는 데이터
- 반응성: 데이터의 변경을 Vue가 감지하여 관련 화면을 자동으로 갱신하는 기능
### Component
- 화면의 특정 부분과 그 부분에서 사용하는 데이터와 동작을 하나의 단위로 묶은 것
<br><br>

# Vue 구조
- Vue 프로젝트에서는 일반적으로 .vue 확장자를 사용하는 Single-File Component(SFC)를 사용한다.
    - SFC: 하나의 Component에 필요한 JavaScript Logic, HTML 기반 화면 구조, CSS를 하나의 .vue 파일에 작성하는 형식이다.
- *.vue 구조
    ```html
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
    - `<template>`
        - 브라우저 화면에 표시할 구조를 작성하는 영역
        - HTML을 기반으로 작성하며 일반 HTML Tag와 함께 Vue 전용 Template 문법을 사용할 수 있다.
    - `<script setup>`
        - JavaScript Logic을 작성하는 영역
        - SFC에서 Composition API를 간결하게 작성하기 위한 문법
        ### Composition API
        - Vue의 상태와 Logic을 구성하는 API(Vue에서는 Component Logic을 작성하는 방법으로 Options API와 Composition API를 제공한다.)
        - Vue Component의 상태와 동작을 ref(), reactive(), computed(), watch(), onMounted() 같은 함수들을 사용하여 구성하는 API 방식
    - `<style>`
        - CSS를 작성하는 영역
<br><br>

# Vite
- Vue 프로젝트를 실행할 개발 서버와 배포용 파일을 만드는 Build 기능을 제공하는 Build Tool
<br><br>

# Vue 프로젝트 생성
### 개발 환경 구성
- Node.js 설치: Vue 개발 서버와 빌드 도구 등을 실행하는 데 사용
- npm: Vue와 필요한 라이브러리를 설치하고 프로젝트 관련 명령어를 실행하는 데 사용
    - 버전 확인
        ```bash
        node --version
        npm --version
        ```

### 프로젝트 생성
- 기존 파일과의 충돌을 방지하기 위해 빈 디렉터리에서 실행
1. 현재 디렉터리에서 프로젝트 생성
    ```bash
    npm create vue@latest .
    ```
2. npm Package 이름 입력
    ```bash
    Package name: vue
    ```
3. Use TypeScript? No
4. 프로젝트에 포함할 기능 선택
    ```bash
    Select features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 필요 시점에 설치하기 위해 아무것도 선택하지 않고 Enter
5. 실험적인 Vite 구성이나 실험 단계의 Vue 버전을 사용할 건지 선택
    ```bash
    Select experimental features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 안정 버전 사용을 위해 아무것도 선택하지 않고 Enter
6. 기본 예제 코드를 건너뛸 건지 선택
    ```bash
    Skip all example code and start with a blank Vue project? Yes
    ```
7. package.json에 적힌 의존성들을 현재 프로젝트에 설치
    ```bash
    npm install
    ```
8. 서버 실행 후 기본 화면 확인
    ```bash
    npm run dev
    ```
9. App.vue 작성
    - `<template>`에 HTML 구조만 작성 후 화면을 확인한다.
<br><br>

# Vite 기반 Vue 프로젝트 구조 및 실행 흐름

### 프로젝트 구조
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

### 실행 흐름
1. `index.html`에서 `main.js` 실행
2. `main.js`에서 Vue Application 생성
3. 생성한 Application을 `index.html`의 #app에 연결
```text
브라우저 → index.html → src/main.js → createApp(App) → mount('#app') → App.vue → 화면 출력
```
---
---
<br><br>

# Template 문법
- HTML을 기반으로 화면 구조를 작성하면서 Vue 상태와 연결하는 문법을 사용할 수 있다.
### Interpolation
- JavaScript 상태의 값을 Template에 문자열로 출력하는 방법
    - 중괄호 두 개 `{{ }}` 문법을 사용
    - JavaScript Expression도 사용할 수 있다.
        ```html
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
        ```text
        v-bind   HTML Attribute와 상태 연결, :로 줄여서 작성할 수 있다.
        v-on     Event와 함수 연결, @로 줄여서 작성할 수 있다.
        v-model  Form 입력값과 상태 연결
        v-if     조건에 따른 렌더링
        v-for    데이터 반복 렌더링
        ```
<br><br>

# Attribute Binding과 v-bind
- HTML Attribute의 값을 Vue 상태와 연결할 때는 v-bind를 사용한다.
    ```html
    <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
        등록
    </button>
    ```
<br><br>

# 반응형 상태
### ref()
- 값을 반응형 상태로 만들며 값을 담는 반응형 Ref 객체를 만든다.
- `ref()`가 반환한 객체의 실제 값은 `.value`에 저장된다.
- `<script setup>`의 JavaScript 코드에서 값을 읽거나 변경할 때는 .value를 사용한다.
- Template에서는 최상위 Ref의 값을 Vue가 자동으로 꺼내서 처리하므로 .value를 붙이지 않는다.
    ```html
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
- 전달한 객체를 감싸는 반응형 Proxy 객체를 반환한다.
- 주로 객체와 배열같은 JavaScript 객체 타입을 반응형 상태로 관리할 때 사용한다.
    - 독립된 값에는 ref()를 주로 사용하지만, ref()에도 객체와 배열을 저장할 수 있다.
- reactive()로 만든 객체는 `.value` 없이 Property에 직접 접근한다.
    ```html
    <script setup>
        import { reactive } from 'vue';

        const member = reactive({
            name: '',
            age: null,
            region: '대구'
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

# Event 처리와 v-on
- 사용자가 Button을 Click하거나 Form을 Submit하면 Browser에서 Event가 발생하는데 v-on Directive로 DOM Event와 JavaScript 함수를 연결한다.
```html
<script setup>
    import { reactive, ref } from 'vue'

    // 1. 반응형 상태 선언
    const count = ref(0)

    const member = reactive({
        name: '',
        age: null,
        gender: '남성',
        region: '대구'
    })

    // 2. 여러 상태를 변경하는 처리는 함수로 작성
    function resetForm() {
        member.name = ''
        member.age = null
        member.gender = '남성'
        member.region = '대구'
    }
</script>

<template>
    <!-- 3. 간단한 처리는 Template 안에 직접 작성 -->
    <button type="button" @click="count++">증가 {{ count }}</button>

    <!-- 4. 여러 상태를 변경하는 처리는 함수 연결 -->
    <input v-model.trim="member.name" placeholder="회원 이름">
    <button type="button" @click="resetForm">초기화</button>
</template>
```

### Event Modifier
```text
Event를 처리할 때 Browser의 기본 동작을 제어해야 하는 경우가 있다.
예를 들어 HTML Form은 Submit하면 기본적으로 Page 이동이나 Reload가 발생할 수 있다.
JavaScript에서는 event.preventDefault()를 사용할 수 있다.
```
- Vue에서는 Event Modifier를 이용해 Template에서 같은 의도를 표현할 수 있다.
    ```html
    <!-- .prevent는 Submit Event의 기본 동작을 막고 submitMember 함수를 실행한다. -->
    <form @submit.prevent="submitMember">
        <button type="submit">등록</button>
    </form>
    ```
<br><br>

# Form Data Binding과 v-model
- Input 값이 변경될 때 연결된 상태가 갱신되고, 상태를 변경하면 Form Element에도 반영된다.
    ```html
    <!-- 사용자가 Input에 입력하면 member.name이 변경되고 
        {{ member.name }}을 사용하는 화면도 함께 갱신된다. -->
    <input id="name" v-model="member.name">
    <p>{{ member.name }}</p>

    <!-- v-model에도 Modifier를 사용할 수 있다. -->
    <input v-model.trim="member.name">
    <input type="number" v-model.number="member.age">
    ```
---
---
<br><br>

# 조건부 렌더링
- Vue에서는 상태에 따라 Element를 렌더링하거나 숨길 수 있다.
    - `v-if`: 조건식이 True일 때만 요소를 렌더링한다.
    - `v-else-if`와 `v-else`를 사용하면 여러 조건을 연결할 수 있다.
        ```html
        <p v-if="members.length === 0">등록된 회원이 없습니다.</p>
        <p v-else-if="members.length === 1">회원이 1명 등록되어 있습니다.</p>
        <p v-else>여러 회원이 등록되어 있습니다.</p>
        ```
    - `v-show`: `v-if`와 달리 요소를 DOM에 유지하고 CSS속성을 변경하여 화면 표시 여부를 제어한다.
        ```html
        <p v-show="members.length > 0">등록된 회원이 있습니다.</p>
        ```
<br><br>

# 반복 렌더링과 v-for
- `v-for` Array의 각 데이터를 같은 구조로 반복해서 표시할 때 사용할 수 있다.
- `:key` 로 각 Item을 구분할 수 있는 고유한 key를 지정한다.
        - Vue가 목록을 갱신할 때 각 DOM Node가 어떤 데이터에 해당하는지 추적할 수 있다.
    ```html
    <script setup>
    import { ref } from 'vue'

    const members = ref([
        {
            id: 1,
            name: '홍길동',
            age: 28,
            region: '대구'
        },
        {
            id: 2,
            name: '김철수',
            age: 31,
            region: '대전'
        }
    ])
    </script>

    <template>
        <table>
            <thead>
                <tr>
                    <th>회원 번호</th>
                    <th>이름</th>
                    <th>나이</th>
                    <th>지역</th>
                </tr>
            </thead>
            <tbody>
                <!-- members: 원본 Array
                     member: 현재 반복 중인 하나의 회원 Object -->
                <tr v-for="member in members" :key="member.id">
                    <td>{{ member.id }}</td>
                    <td>{{ member.name }}</td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.region }}</td>
                </tr>
            </tbody>
        </table>
    </template>
    ```
### Array 변경과 화면 갱신
- members는 Array를 담고 있는 Ref 객체이므로 JavaScript에서 Array에 접근할 때 .value를 사용한다.
```html
<script setup>
    import { ref } from 'vue'

    const members = ref([
        { id: 1, name: '홍길동', age: 28, region: '대구' },
        { id: 2, name: '김철수', age: 31, region: '대전' }
    ])

    // Array에 회원이 추가되면 같은 상태를 사용하는 v-for 목록도 갱신된다.
    function addMember() {
        members.value.push({
            id: 3, // 예제용 임시 지정 회원 번호 (한 번만 추가한다고 가정)
            name: '이영희',
            age: 25,
            region: '서울'
        })
    }

    /* 삭제할 때는 filter()가 반환한 새로운 Array로 상태를 교체할 수 있다.
    <tr>을 직접 찾고 삭제하지 않고 회원 Array를 변경하면 Vue가 화면을 갱신한다. */
    function removeMember(id) {
        members.value = members.value.filter(member => member.id !== id)
    }
</script>

<template>
    <button type="button" @click="addMember">회원 추가</button>

    <table>
        <thead>
            <tr>
                <th>회원 번호</th>
                <th>이름</th>
                <th>나이</th>
                <th>지역</th>
                <th>관리</th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="member in members" :key="member.id">
                <td>{{ member.id }}</td>
                <td>{{ member.name }}</td>
                <td>{{ member.age }}</td>
                <td>{{ member.region }}</td>
                <td>
                    <button type="button" @click="removeMember(member.id)">
                        삭제
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</template>
```
<br><br>

# 계산된 상태와 computed()
- 기존 반응형 상태를 기반으로 계산된 값을 만들 때 사용한다.
- 참조하는 반응형 상태가 변경되면 다음에 값이 필요할 때 다시 계산한다.
- JavaScript에서는 .value로 접근하며, 템플릿에서는 생략한다.
- 상태가 변경되지 않으면 기존 계산 결과를 재사용(캐싱)한다.
    ```html
    <script setup>
        import { ref, computed } from 'vue'

        const members = ref([
            { id: 1, name: '홍길동', age: 28, region: '대구' },
            { id: 2, name: '김철수', age: 31, region: '대전' },
            { id: 3, name: '이영희', age: 25, region: '서울' }
        ])

        // 검색어 상태
        const keyword = ref('')

        /* 전체 회원 수
        memberCount는 members에 의존한다. 
        회원이 추가되거나 삭제되어 members가 변경되면 계산 결과도 갱신된다. */
        const memberCount = computed(() => members.value.length)

        // 회원 검색 결과는 원본 members를 직접 변경하지 않고 computed()로 계산한다.
        const filteredMembers = computed(() => {
            const value = keyword.value.trim()

            if (value === '') {
                return members.value
            }

            return members.value.filter(
                member => member.name.includes(value)
            )
        })
    </script>

    <template>
        <input v-model="keyword" placeholder="회원 이름 검색">

        <p>전체 회원: {{ memberCount }}명</p>
        <p>검색 결과: {{ filteredMembers.length }}명</p>

        <table>
            <tbody>
                <!-- Template에서는 원본 members 대신 filteredMembers를 반복한다. -->
                <tr v-for="member in filteredMembers" :key="member.id">
                    <td>{{ member.id }}</td>
                    <td>{{ member.name }}</td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.region }}</td>
                </tr>
            </tbody>
        </table>
    </template>
    ```
<br><br>

# 상태 변화를 감지하는 watch()
- 특정 반응형 상태의 변경을 감지하여 추가 작업을 실행할 때 사용
    ```javascript
    import { ref, watch } from 'vue'

    // 1. 검색어 상태 선언
    const keyword = ref('')

    // 2. 검색어 변경 감지
    watch(keyword, (newValue, oldValue) => {
        console.log(`검색어 변경: ${oldValue} → ${newValue}`)
    })

    // 3. 검색어 변경 및 콜백 함수 실행 확인
    keyword.value = '홍'
    ```
    - keyword가 변경되면 콜백 함수가 실행되며, newValue는 변경 후 값, oldValue는 변경 전 값을 의미한다.
    - 주로 상태 변경에 따른 API 호출, 로그 출력, 데이터 저장 등에 사용한다.
---
---
<br><br>

# Component와 데이터 흐름
- 기능이 늘어나면 하나의 SFC가 여러 역할을 담당하게 되므로 화면의 책임을 Component 단위로 나눌 수 있다.
<br><br>

# Props
- Props는 부모 컴포넌트에서 자식 컴포넌트로 데이터를 전달할 때 사용한다.
- 부모에서는 일반 HTML Attribute처럼 값을 전달한다.
    ```html
    <!-- 부모 컴포넌트 App.vue -->
    <script setup>
        import { computed, ref } from 'vue'
        import MemberTable from './components/MemberTable.vue'

        // 1. 회원 목록과 검색어 상태 선언
        const members = ref([
            { id: 1, name: '홍길동' },
            { id: 2, name: '김철수' }
        ])

        const keyword = ref('')

        // 2. 검색 결과 계산
        const filteredMembers = computed(() => {
            return members.value.filter(member => member.name.includes(keyword.value.trim()))
        })
    </script>

    <template>
        <input v-model="keyword" placeholder="회원 이름 검색">

        <!-- 3. 검색 결과를 자식 컴포넌트에 전달 -->
        <MemberTable :members="filteredMembers" />
    </template>
    ```
- 자식 컴포넌트의 `<script setup>`에서는 `defineProps()`로 받을 Props를 선언한다.
    ```html
    <!-- 자식 컴포넌트 -->
    <script setup>
    const props = defineProps({
        members: {
            type: Array,
            required: true
        }
    })
    </script>
    <template>
        <!-- 4. 부모에게 전달받은 회원 목록 출력 -->
        <p v-for="member in props.members" :key="member.id">
            {{ member.name }}
        </p>
    </template>
    ```
- Props는 단방향 데이터 흐름을 따르므로 자식은 전달받은 데이터를 직접 변경하지 않는 것이 원칙이다.
- 변경이 필요하면 emit()으로 부모에게 요청하고, 부모가 실제 데이터를 변경한다.
<br><br>

# Component Event와 Emit
- `emit()`은 자식 컴포넌트에서 발생한 이벤트와 데이터를 부모 컴포넌트에 전달할 때 사용한다.
- 자식 컴포넌트의 `<script setup>`에서는 `defineEmits()`로 부모에게 전달할 이벤트를 선언한다.
    ```html
    <!-- 자식 컴포넌트 -->
    <script setup>
    const props = defineProps({
        members: Array
    })
    // 부모에게 전달할 이벤트 선언
    const emit = defineEmits(['delete'])
    </script>

    <template>
        <p v-for="member in props.members" :key="member.id">
            {{ member.name }}

            <!-- 버튼을 클릭하면 delete 이벤트와 member.id를 부모에게 전달한다. -->
            <button @click="emit('delete', member.id)">삭제</button>
        </p>
    </template>
    ```
- 부모는 @delete로 이벤트를 받아 removeMember(member.id)를 실행한다.
    ```html
    <!-- 부모 컴포넌트 -->
    <script setup>
    import { ref } from 'vue'
    import MemberTable from './components/MemberTable.vue'

    const members = ref([
        { id: 1, name: '홍길동' },
        { id: 2, name: '김철수' }
    ])

    // 자식에게 전달받은 회원 번호로 회원 삭제
    function removeMember(id) {
        members.value = members.value.filter(member => member.id !== id)
    }
    </script>

    <template>
        <!-- 자식이 delete 이벤트를 발생시키면 removeMember 함수를 실행하도록 등록 -->
        <MemberTable :members="members" @delete="removeMember" />
    </template>
    ```
<br><br>

# Lifecycle과 Template Ref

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
    - 대표적으로 포커스 이동, 스크롤 이동, 요소의 크기 측정 등에 직접 접근이 필요
    ```html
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
<br><br>

# Slot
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
---
---
<br><br>

# Vue Router
- URL에 따라 표시할 컴포넌트를 연결하고, 페이지 전체를 새로고침하지 않고 화면을 전환하는 기능을 제공한다.
### 설치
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