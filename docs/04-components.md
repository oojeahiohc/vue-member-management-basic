# 04. Component와 데이터 흐름

- 기능이 늘어나면 하나의 SFC가 여러 역할을 담당하게 되므로 화면의 책임을 Component 단위로 나눌 수 있다.

### Props
- Props는 부모 컴포넌트에서 자식 컴포넌트로 데이터를 전달할 때 사용한다.
- 부모에서는 일반 HTML Attribute처럼 값을 전달한다.
- Vue 상태를 전달할 때는 `v-bind` 또는 단축 문법인 `:`를 사용한다.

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
    <!-- 자식 컴포넌트 MemberTable.vue -->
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

- `:members="filteredMembers"`
    - `members`: 자식 컴포넌트에서 받을 Prop 이름
    - `filteredMembers`: 부모 컴포넌트에서 전달하는 데이터
- `type`: 전달받을 데이터 타입
- `required`: 필수 전달 여부 (기본값 `false`)
- `default`: 부모가 데이터를 전달하지 않았을 때 사용할 기본값
- `defineProps()`의 반환값을 변수에 저장하면 JavaScript에서도 `props.members`처럼 접근할 수 있다.
- Template에서는 `members`로 직접 접근할 수도 있다.

#### Props의 필수 전달 여부
- 자식 컴포넌트에서 `defineProps()`로 전달받을 데이터와 필수 여부를 정의한다.
- 부모 컴포넌트에서 자식 컴포넌트를 사용할 때 실제 데이터 전달 여부를 결정한다.

| 설정 | 데이터 전달 | 데이터 미전달 |
|---|---|---|
| `required: true` | 정상 | 개발 환경에서 경고 발생 |
| `required: false` | 정상 | 정상 |

```html
<!-- 자식 컴포넌트 MemberForm.vue -->
<script setup>
defineProps({
    member: {
        type: Object,
        required: false,
        default: null
    }
})
</script>

<template>
    <h2>{{ member ? '회원 수정' : '회원 등록' }}</h2>
</template>
```

```html
<!-- 부모 컴포넌트 App.vue -->
<script setup>
import MemberForm from './components/MemberForm.vue'

const member = { id: 1, name: '홍길동', age: 28 }
</script>

<template>
    <MemberForm />                  <!-- 전달하지 않음: 회원 등록 -->
    <MemberForm :member="member" /> <!-- 전달함: 회원 수정 -->
</template>
```

- `required: false`는 데이터 전달이 선택 사항이라는 의미이며, 데이터를 전달하면 자식 컴포넌트에서 사용할 수 있다.
- `required: false`는 기본값이므로 생략할 수 있다.

#### 단방향 데이터 흐름(One-Way Data Flow)
- Props는 부모에서 자식으로 전달되는 단방향 데이터 흐름을 따른다.
- 부모의 상태가 변경되면 해당 Props를 사용하는 자식 컴포넌트의 화면도 갱신된다.
- 자식은 전달받은 데이터를 직접 변경하지 않는 것이 원칙이다.
- 변경이 필요하면 `emit()`으로 부모에게 요청하고 부모가 실제 데이터를 변경한다.

### Component Event와 Emit
- `emit()`은 자식 컴포넌트에서 발생한 이벤트와 데이터를 부모 컴포넌트에 전달할 때 사용한다.
- 자식 컴포넌트의 `<script setup>`에서는 `defineEmits()`로 부모에게 전달할 이벤트를 선언한다.

    ```html
    <!-- 자식 컴포넌트 MemberTable.vue -->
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
            <button type="button" @click="emit('delete', member.id)">삭제</button>
        </p>
    </template>
    ```

- 부모는 `@delete`로 이벤트를 받아 `removeMember()`를 실행한다.
- 자식이 전달한 `member.id`는 부모의 `removeMember(id)` 함수의 매개변수로 전달된다.

    ```html
    <!-- 부모 컴포넌트 App.vue -->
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

#### Props와 Emit의 차이

| 구분 | Props | Emit |
|---|---|---|
| 전달 방향 | 부모 → 자식 | 자식 → 부모 |
| 목적 | 데이터 전달 | 이벤트 및 데이터 전달 |
| 선언 | `defineProps()` | `defineEmits()` |
| 사용 예시 | `:members="members"` | `emit('delete', member.id)` |

### Lifecycle과 Template Ref

#### Lifecycle
- 컴포넌트가 생성되고, 화면에 연결되고, 갱신되고, 제거되는 과정
- 컴포넌트마다 독립적인 Lifecycle을 가진다.

    ```text
    컴포넌트 생성
        ↓
    마운트(Mount): 실제 DOM에 연결
        ↓
    업데이트(Update): 상태 변경에 따라 화면 갱신
        ↓
    언마운트(Unmount): DOM에서 제거
    ```

- Lifecycle Hook은 컴포넌트의 특정 생명주기 시점에 실행할 작업을 등록하는 함수이다.

| Lifecycle Hook | 실행 시점 |
|---|---|
| `onMounted()` | 컴포넌트가 DOM에 연결된 후 |
| `onUpdated()` | 컴포넌트의 DOM이 갱신된 후 |
| `onUnmounted()` | 컴포넌트가 제거된 후 |

#### Template Ref
- 특정 DOM 요소나 자식 컴포넌트에 직접 접근할 때 사용한다.
- 대표적으로 포커스 이동, 스크롤 이동, 요소의 크기 측정 등에 직접 접근이 필요하다.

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

- `ref(null)`: DOM 요소를 참조할 변수 선언
- `ref="nameInput"`: 실제 DOM 요소와 변수 연결
- `onMounted()`: DOM 연결이 완료된 후 작업 실행
- `focus()`: 해당 입력 요소로 포커스 이동
- `?.`: 값이 `null` 또는 `undefined`가 아닐 때만 뒤의 속성에 접근하거나 메서드를 호출

### Slot
- 부모 컴포넌트에서 작성한 Template 내용을 자식 컴포넌트의 지정된 위치에 삽입할 때 사용한다.

    ```html
    <!-- 자식 컴포넌트 BaseSection.vue -->
    <template>
        <section>
            <slot></slot>
        </section>
    </template>
    ```

    ```html
    <!-- 부모 컴포넌트 App.vue -->
    <script setup>
    import BaseSection from './components/BaseSection.vue'
    </script>

    <template>
        <BaseSection>
            <h2>회원 목록</h2>
        </BaseSection>
    </template>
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

# 04. 회원 Form과 Table Component 분리

- 03단계에서 `App.vue`에 작성한 회원 입력 Form과 회원 목록 Table을 각각 별도의 Component로 분리한다.
- 부모 컴포넌트에서 회원 목록과 수정 대상을 관리한다.
- 자식 컴포넌트는 Props로 데이터를 전달받고 Emit으로 부모에게 작업을 요청한다.
- 기존 회원 등록, 조회, 수정, 삭제 및 이름 검색 기능을 유지한다.
- 아직 Server나 Database를 사용하지 않는다.

### 1. Component 구조 만들기

- `src/components` 디렉터리를 생성한다.
- `MemberForm.vue`, `MemberTable.vue` 파일을 생성한다.
- 기존 `src/App.vue`의 내용을 교체한다.
- `index.html`과 `src/main.js`는 기존 코드를 유지한다.

```text
src/
├── components/
│   ├── MemberForm.vue
│   └── MemberTable.vue
├── App.vue
└── main.js
```

#### Component별 역할

| 파일 | 역할 |
|---|---|
| App.vue | 회원 목록, 검색어, 수정 대상 관리 및 CRUD 처리 |
| MemberForm.vue | 회원 등록 및 수정 입력 Form 관리 |
| MemberTable.vue | 회원 목록 출력 및 수정·삭제 요청 |

#### Component 간 데이터 흐름

```text
App.vue
├── MemberForm.vue
│   ├── Props: member
│   └── Emit: submit, cancel
└── MemberTable.vue
    ├── Props: members
    └── Emit: edit, delete
```

### 2. 회원 목록 Component 작성

- `src/components/MemberTable.vue`
    - 03단계의 회원 목록 Table을 분리한다.
    - 부모에게서 회원 목록을 Props로 전달받는다.
    - `v-for`를 이용하여 전달받은 회원 목록을 출력한다.
    - 수정 및 삭제 Button을 클릭하면 부모에게 이벤트와 데이터를 전달한다.
    - 실제 회원 정보 변경은 부모 컴포넌트에서 처리한다.

#### Props

| 이름 | 타입 | 역할 |
|---|---|---|
| members | Array | 부모에게 전달받은 회원 목록 |

#### Emit

| 이벤트 | 전달 데이터 | 역할 |
|---|---|---|
| edit | member | 수정할 회원 객체 전달 |
| delete | member.id | 삭제할 회원 번호 전달 |

<details>
<summary>src/components/MemberTable.vue 전체 코드</summary>

```html
<script setup>
// 1. 부모 컴포넌트에서 전달받을 Props 선언
defineProps({
    members: {
        type: Array,
        required: true
    }
})

// 2. 부모 컴포넌트에 전달할 이벤트 선언
const emit = defineEmits(['edit', 'delete'])
</script>

<template>
    <!-- 3. Props로 전달받은 회원 목록이 비어 있으면 안내 메시지 출력 -->
    <p v-if="members.length === 0">검색 결과가 없습니다.</p>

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
            <!-- 4. Props로 전달받은 members 배열을 반복하여 출력 -->
            <tr v-for="member in members" :key="member.id">
                <td>{{ member.id }}</td>
                <td>{{ member.name }}</td>
                <td>{{ member.age }}</td>
                <td>{{ member.gender }}</td>
                <td>{{ member.region }}</td>
                <td>
                    <!-- 5. 부모에게 edit 이벤트와 선택한 회원 객체 전달 -->
                    <button type="button" @click="emit('edit', member)">수정</button>

                    <!-- 6. 부모에게 delete 이벤트와 선택한 회원 번호 전달 -->
                    <button type="button" @click="emit('delete', member.id)">삭제</button>
                </td>
            </tr>
        </tbody>
    </table>
</template>
```

</details>

### 3. 회원 입력 Form Component 작성

- `src/components/MemberForm.vue`
    - 03단계의 회원 등록 및 수정 Form을 분리한다.
    - 부모에게 수정 대상 회원 객체를 Prop으로 전달받는다.
    - 전달받은 회원 객체를 직접 변경하지 않도록 별도의 Form 입력 상태를 관리한다.
    - `watch()`를 이용하여 수정 대상이 변경되면 Form에 해당 회원 정보를 표시한다.
    - `onMounted()`와 Template Ref를 이용하여 회원 이름 입력창으로 포커스를 이동한다.
    - 등록 및 수정 시 입력한 회원 정보를 부모에게 전달한다.

#### Props

| 이름 | 타입 | 기본값 | 역할 |
|---|---|---|---|
| member | Object | `null` | 수정할 회원 객체, null이면 등록 상태 |

#### Emit

| 이벤트 | 전달 데이터 | 역할 |
|---|---|---|
| submit | form의 입력값을 복사한 객체 | 회원 등록 및 수정 요청 |
| cancel | 없음 | 회원 수정 취소 요청 |

#### watch()를 이용한 Props 변경 감지

- `<script setup>`에서 Props에 접근하기 위해 `defineProps()`의 반환값을 `props` 변수에 저장한다.
- `props.member`의 변경을 감지하기 위해 해당 값을 반환하는 함수를 `watch()`에 전달한다.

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

- `() => props.member`: 현재 감지할 Prop의 값을 반환하는 함수
- `value`: 부모에게 새로 전달받은 회원 객체 또는 `null`
- `?.`: 값이 `null` 또는 `undefined`가 아닐 때만 Property에 접근
- `??`: 왼쪽 값이 `null` 또는 `undefined`이면 오른쪽 기본값 사용
- `immediate: true`: `watch()`를 등록할 때도 콜백 함수를 즉시 실행

#### 등록과 수정 상태 구분

| member 값 | Form 상태 | 동작 |
|---|---|---|
| `null` | 등록 | 기본값 표시 |
| 회원 객체 | 수정 | 선택한 회원 정보 표시 |

<details>
<summary>src/components/MemberForm.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, reactive, ref, watch } from 'vue'

// 1. 부모 컴포넌트에서 전달받을 Props 선언
const props = defineProps({
    member: {
        type: Object, // 수정할 회원 객체
        default: null // 전달받은 값이 없으면 등록 상태
    }
})

// 2. 부모 컴포넌트에 전달할 이벤트 선언
const emit = defineEmits(['submit', 'cancel'])

// 3. Template Ref로 회원 이름 입력 요소를 참조할 변수 선언
const nameInput = ref(null)

// 4. 부모의 Props를 직접 변경하지 않도록 별도의 Form 입력 상태 관리
const form = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})

// 5. Form 입력값 초기화
function resetForm() {
    form.name = ''
    form.age = null
    form.gender = '남성'
    form.region = '대구'
}

// 6. 부모에게 전달받은 수정 대상 회원의 변경 감지
watch(
    () => props.member,
    (value) => {
        // 회원 객체가 있으면 해당 정보를 복사하고 없으면 기본값 설정
        form.name = value?.name ?? ''
        form.age = value?.age ?? null
        form.gender = value?.gender ?? '남성'
        form.region = value?.region ?? '대구'
    },
    { immediate: true } // 초기 실행 시에도 Prop 값을 Form에 반영한다.
)

// 7. Lifecycle Hook: 컴포넌트가 DOM에 마운트된 후 실행
onMounted(() => {
    nameInput.value?.focus() // 회원 이름 입력창으로 포커스 이동
})

// 8. 회원 등록 및 수정 요청
function submitForm() {
    // 공백만 입력한 경우 등록 및 수정 방지
    if (form.name === '') {
        alert('회원 이름을 입력하세요.')
        nameInput.value?.focus()
        return
    }

    // 부모에게 submit 이벤트와 입력한 회원 객체 전달
    emit('submit', {
        name: form.name,
        age: form.age,
        gender: form.gender,
        region: form.region
    })

    // 신규 회원 등록 후 Form 초기화
    if (props.member === null) {
        resetForm()
    }
}
</script>

<template>
    <!-- Form의 기본 Submit 동작을 막고 submitForm 함수 실행 -->
    <form @submit.prevent="submitForm">
        <fieldset>
            <!-- Props로 전달받은 회원 객체 존재 여부에 따라 제목 변경 -->
            <legend>{{ member ? '회원 수정' : '회원 등록' }}</legend>

            <p>
                <label for="member-name">회원 이름</label>

                <!-- ref="nameInput"으로 실제 DOM 요소와 변수 연결 -->
                <input id="member-name" ref="nameInput" v-model.trim="form.name" type="text" required>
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

        <!-- Props로 전달받은 회원 객체 존재 여부에 따라 Button 문구 변경 -->
        <button type="submit" :disabled="form.name === '' || form.age === null || form.age === ''">
            {{ member ? '수정' : '등록' }}
        </button>

        <!-- 수정 상태에서만 표시하며 클릭하면 부모에게 cancel 이벤트 전달 -->
        <button v-if="member" type="button" @click="emit('cancel')">수정 취소</button>
    </form>
</template>
```

</details>

### 4. App.vue에서 Component 연결

- `src/App.vue`
    - `MemberForm.vue`와 `MemberTable.vue`를 import한다.
    - 회원 목록, 수정 대상, 검색어를 관리한다.
    - 자식 컴포넌트에 Props로 데이터를 전달한다.
    - 자식 컴포넌트에서 발생시킨 이벤트를 받아 실제 CRUD를 처리한다.

#### 상태 관리

| 상태 | 초기값 | 역할 |
|---|---|---|
| members | 홍길동, 김철수 | 전체 회원 Array |
| nextId | `3` | 새 회원에게 부여할 번호 |
| editingMember | `null` | 수정 중인 회원 객체 |
| keyword | `''` | 이름 검색어 |
| memberCount | 계산된 값 | 전체 회원 수 |
| filteredMembers | 계산된 값 | 회원 검색 결과 |

- 03단계에서는 `editingId`에 수정할 회원 번호를 저장하고 `find()`로 회원 객체를 찾았다.
- 04단계에서는 `editingMember`에 수정할 회원 객체 자체를 저장하므로 별도로 `find()`를 사용할 필요가 없다.

#### 회원 등록과 수정

- `saveMember(form)`
    - `MemberForm.vue`의 `submit` 이벤트로 전달받은 회원 정보를 저장한다.
    - `editingMember.value`가 `null`이면 회원을 등록한다.
    - `editingMember.value`에 회원 객체가 있으면 해당 회원 정보를 수정한다.

```javascript
// 회원 등록
members.value.push({
    id: nextId.value++,
    ...form
})

// 회원 수정
Object.assign(editingMember.value, form)
```

- `nextId.value++`: 현재 번호를 사용한 후 1 증가
- `...form`: Spread Syntax를 이용하여 form 객체의 Property를 새로운 객체에 복사
- `Object.assign()`: form 객체의 Property를 기존 회원 객체에 복사

#### 회원 수정 시작

- `startEdit(member)`
    - `MemberTable.vue`의 `edit` 이벤트로 전달받은 회원 객체를 `editingMember.value`에 저장한다.
    - 변경된 `editingMember`가 `MemberForm.vue`의 `member` Prop으로 전달된다.
    - `MemberForm.vue`의 `watch()`가 변경을 감지하여 Form에 회원 정보를 표시한다.

#### 회원 삭제

- `removeMember(id)`
    - `MemberTable.vue`의 `delete` 이벤트로 전달받은 회원 번호를 이용하여 삭제한다.
    - `confirm()`으로 삭제 여부를 확인한다.
    - `filter()`를 이용하여 삭제할 회원을 제외한 새로운 Array로 교체한다.
    - 현재 수정 중인 회원을 삭제했다면 등록 상태로 전환한다.

<details>
<summary>src/App.vue 전체 코드</summary>

```html
<script setup>
import { computed, ref } from 'vue'

// 1. 자식 컴포넌트 불러오기
import MemberForm from './components/MemberForm.vue'
import MemberTable from './components/MemberTable.vue'

// 2. 회원 목록을 관리하는 반응형 상태
const members = ref([
    { id: 1, name: '홍길동', age: 28, gender: '남성', region: '대구' },
    { id: 2, name: '김철수', age: 31, gender: '남성', region: '대전' }
])

const nextId = ref(3)           // 새 회원에게 부여할 번호
const editingMember = ref(null) // 수정 중인 회원 객체, null이면 등록 상태
const keyword = ref('')         // 검색어

// 3. 전체 회원 수 계산
const memberCount = computed(() => members.value.length)

// 4. 검색어에 따라 자식 컴포넌트에 전달할 회원 목록 계산
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    // 검색어가 없으면 전체 회원 반환
    if (value === '') {
        return members.value
    }

    // 이름에 검색어가 포함된 회원만 반환
    return members.value.filter(member => member.name.includes(value))
})

// 5. MemberForm에서 submit 이벤트로 전달받은 회원 정보 저장
function saveMember(form) {
    if (editingMember.value === null) {
        // 회원 등록
        members.value.push({
            id: nextId.value++, // 현재 번호를 부여한 후 1 증가
            ...form             // form 객체의 Property 복사
        })
    } else {
        // 회원 수정: form 객체의 Property를 기존 회원 객체에 복사
        Object.assign(editingMember.value, form)
    }

    editingMember.value = null // 등록 상태로 전환
}

// 6. MemberTable에서 edit 이벤트로 전달받은 회원 객체 저장
function startEdit(member) {
    editingMember.value = member
}

// 7. MemberTable에서 delete 이벤트로 전달받은 회원 번호로 삭제
function removeMember(id) {
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    // 삭제할 회원을 제외한 새로운 배열로 교체
    members.value = members.value.filter(member => member.id !== id)

    // 수정 중인 회원이 삭제되면 등록 상태로 전환
    if (editingMember.value?.id === id) {
        editingMember.value = null
    }
}
</script>

<template>
    <header>
        <h1>회원 관리 프로그램</h1>
    </header>

    <main>
        <!-- 8. 회원 등록 및 수정 영역 -->
        <section aria-labelledby="member-form-title">
            <h2 id="member-form-title">회원 정보</h2>

            <!--
                :member → 수정할 회원 객체를 Props로 전달
                @submit → 자식의 submit 이벤트를 받아 saveMember 실행
                @cancel → 자식의 cancel 이벤트를 받아 등록 상태로 전환
            -->
            <MemberForm
                :member="editingMember"
                @submit="saveMember"
                @cancel="editingMember = null"
            />
        </section>

        <!-- 9. 회원 목록 및 검색 영역 -->
        <section aria-labelledby="member-list-title">
            <h2 id="member-list-title">회원 목록</h2>

            <!-- computed()로 계산한 전체 회원 수 출력 -->
            <p>전체 회원: {{ memberCount }}명</p>

            <!-- 검색어와 keyword 상태의 양방향 바인딩 -->
            <p>
                <label for="member-search">이름 검색</label>
                <input id="member-search" v-model="keyword" type="search">
            </p>

            <!-- 등록된 회원이 없으면 안내 메시지 출력 -->
            <p v-if="members.length === 0">등록된 회원이 없습니다.</p>

            <!--
                :members → 검색 결과를 Props로 전달
                @edit → 자식의 edit 이벤트를 받아 startEdit 실행
                @delete → 자식의 delete 이벤트를 받아 removeMember 실행
            -->
            <MemberTable
                v-else
                :members="filteredMembers"
                @edit="startEdit"
                @delete="removeMember"
            />
        </section>
    </main>
</template>

<style scoped></style>
```

</details>

### 5. Component 간 데이터 처리 흐름

#### 회원 등록
```text
MemberForm.vue에서 회원 정보 입력
    ↓
submitForm() 실행
    ↓
emit('submit', 회원 객체)
    ↓
App.vue의 saveMember(form) 실행
    ↓
members.value.push()로 회원 추가
    ↓
filteredMembers 갱신
    ↓
MemberTable.vue의 회원 목록 갱신
```

#### 회원 수정
```text
MemberTable.vue에서 수정 Button 클릭
    ↓
emit('edit', member)
    ↓
App.vue의 startEdit(member) 실행
    ↓
editingMember.value에 회원 객체 저장
    ↓
MemberForm.vue에 member Prop 전달
    ↓
watch()가 변경을 감지하여 Form에 회원 정보 표시
    ↓
회원 정보 변경 후 수정 Button 클릭
    ↓
emit('submit', 회원 객체)
    ↓
App.vue의 saveMember(form) 실행
    ↓
Object.assign()으로 기존 회원 정보 변경
    ↓
editingMember.value를 null로 변경
    ↓
Form 초기화 및 회원 목록 갱신
```

#### 회원 수정 취소
```text
MemberForm.vue에서 수정 취소 Button 클릭
    ↓
emit('cancel')
    ↓
App.vue의 editingMember를 null로 변경
    ↓
MemberForm.vue의 watch() 실행
    ↓
Form 초기화
```

#### 회원 삭제
```text
MemberTable.vue에서 삭제 Button 클릭
    ↓
emit('delete', member.id)
    ↓
App.vue의 removeMember(id) 실행
    ↓
삭제 여부 확인
    ↓
filter()를 이용하여 회원 삭제
    ↓
MemberTable.vue의 회원 목록 갱신
```

### 6. 코드에서 사용한 Vue 문법 확인

| Vue 문법 | 적용 대상 및 역할 |
|---|---|
| `import` | 자식 Component 불러오기 |
| `defineProps()` | 부모에게 전달받을 데이터 선언 |
| `defineEmits()` | 부모에게 전달할 이벤트 선언 |
| `emit()` | 부모에게 이벤트와 데이터 전달 |
| `:member` | 수정할 회원 객체 전달 |
| `:members` | 검색 결과 전달 |
| `@submit` | 회원 등록 및 수정 요청 처리 |
| `@cancel` | 회원 수정 취소 처리 |
| `@edit` | 회원 수정 시작 요청 처리 |
| `@delete` | 회원 삭제 요청 처리 |
| `watch()` | 수정 대상 회원 변경 감지 |
| `immediate: true` | watch 등록 시 콜백 함수 즉시 실행 |
| `ref="nameInput"` | 실제 DOM 요소와 변수 연결 |
| `onMounted()` | Component가 DOM에 연결된 후 작업 실행 |
| `computed()` | 전체 회원 수 및 검색 결과 계산 |

### 7. 실행 결과 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- 최초 화면에서 회원 이름 입력창으로 포커스가 이동한다.
- 초기 회원 목록에 홍길동과 김철수가 표시된다.
- 전체 회원 수가 2명으로 표시된다.
- 회원 이름이나 나이가 비어 있으면 등록 Button이 비활성화된다.
- 이영희, 25세, 여성, 서울로 등록하면 3번 회원이 추가되고 전체 회원 수가 3명으로 변경된다.
- 신규 회원 등록 후 Form이 초기화된다.
- 이름을 검색하면 조건에 일치하는 회원만 표시된다.
- 검색 결과가 없으면 검색 결과가 없습니다. 메시지가 표시된다.
- 검색어를 지우면 전체 회원 목록이 다시 표시된다.
- 수정 Button을 누르면 선택한 회원 정보가 Form에 표시된다.
- 수정 상태에서는 등록 Button이 수정 Button으로 변경되고 수정 취소 Button이 표시된다.
- 수정 내용을 입력하는 동안 기존 회원 목록의 정보는 변경되지 않는다.
- 수정 취소 Button을 누르면 기존 회원 정보가 유지되고 등록 상태로 돌아간다.
- 수정 완료 시 해당 회원 정보가 변경되고 Form이 초기화된다.
- 삭제 확인창에서 취소를 선택하면 해당 회원이 유지된다.
- 삭제 확인창에서 확인을 선택하면 해당 회원이 삭제된다.
- 수정 중인 회원을 삭제하면 Form이 초기화된다.
- 모든 회원을 삭제하면 등록된 회원이 없습니다. 메시지가 표시된다.
- Page를 새로고침하면 초기 회원 목록으로 돌아간다.
- 브라우저 개발자 도구의 Console에 오류가 발생하지 않는다.