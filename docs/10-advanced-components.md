# 10. Component 심화와 특수 기능

### Slot

- 부모 Component가 Template Content를 자식 Component의 지정된 위치에 전달하는 방법
- 공통 화면 구조를 재사용하면서 내부에 표시할 내용을 변경할 때 사용한다.

#### 기본 Slot

```html
<!-- 자식 Component BasePanel.vue -->
<template>
    <section>
        <slot></slot>
    </section>
</template>
```

```html
<!-- 부모 Component -->
<BasePanel>
    <p>회원 정보입니다.</p>
</BasePanel>
```

- 부모 Component에서 전달한 내용이 자식 Component의 `<slot>` 위치에 표시된다.

```html
<!-- 최종 렌더링 결과 -->
<section>
    <p>회원 정보입니다.</p>
</section>
```

#### Named Slot

- 여러 위치에 서로 다른 내용을 전달해야 하는 경우 Slot에 이름을 지정하여 사용한다.
- `name` Attribute를 사용하여 Slot의 이름을 지정한다.

```html
<!-- 자식 Component BasePanel.vue -->
<template>
    <!-- 제목, 본문, 하단 내용을 넣을 위치를 정한다. -->
    <section>
        <header>
            <slot name="header"></slot>
        </header>

        <slot></slot>

        <footer>
            <slot name="footer"></slot>
        </footer>
    </section>
</template>
```

```html
<!-- 부모 Component -->
<BasePanel>
    <template #header>
        <h2>회원 상세</h2>
    </template>

    <p>회원 정보입니다.</p>

    <template #footer>
        <RouterLink to="/members">목록</RouterLink>
    </template>
</BasePanel>
```

| 자식 Component | 부모 Component | 역할 |
|---|---|---|
| `<slot name="header">` | `<template #header>` | 제목 영역 |
| `<slot>` | 이름을 지정하지 않은 내용 | 본문 영역 |
| `<slot name="footer">` | `<template #footer>` | 하단 영역 |

- `#`은 `v-slot:`의 축약 문법이다.

```html
<template v-slot:header>
    <h2>회원 상세</h2>
</template>
```

```html
<template #header>
    <h2>회원 상세</h2>
</template>
```

- 위 두 코드는 같은 동작을 한다.

#### Scoped Slot

- 자식 Component가 가진 데이터를 Slot Content를 작성하는 부모 Component에 전달할 때 사용한다.
- 자식 Component는 데이터를 제공하고 부모 Component는 전달받은 데이터를 어떤 형태로 표시할지 결정한다.

```html
<!-- 자식 Component MemberList.vue -->
<script setup>
defineProps({
    members: {
        type: Array,
        required: true
    }
})
</script>

<template>
    <!-- 회원을 하나씩 반복하며 부모의 Slot Content에 전달 -->
    <slot
        v-for="member in members"
        :key="member.member_id"
        name="member"
        :member="member"
    />
</template>
```

```html
<!-- 부모 Component MemberListView.vue -->
<script setup>
import MemberList from '../components/MemberList.vue'

const members = [
    { member_id: 1, name: '홍길동', age: 28 },
    { member_id: 2, name: '김철수', age: 31 }
]
</script>

<template>
    <MemberList :members="members">
        <!-- 자식이 전달한 member를 받아 화면에 출력 -->
        <template #member="{ member }">
            <p>{{ member.name }} / {{ member.age }}세</p>
        </template>
    </MemberList>
</template>
```

- `:members="members"`: 부모가 자식에게 회원 목록 전달
- `v-for="member in members"`: 자식이 회원 목록을 하나씩 반복
- `name="member"`: Slot 이름 지정
- `:member="member"`: 현재 반복 중인 회원 객체를 Slot Props로 전달
- `#member="{ member }"`: 부모가 자식이 전달한 회원 객체를 구조 분해 할당으로 가져오기

```text
홍길동 / 28세
김철수 / 31세
```

#### Slot 사용 방법 비교

| 구분 | 역할 |
|---|---|
| 기본 Slot | 부모가 자식의 지정된 위치에 내용 전달 |
| Named Slot | 이름을 이용하여 여러 위치에 서로 다른 내용 전달 |
| Scoped Slot | 자식의 데이터를 부모가 작성하는 Slot Content에서 사용 |

### Dynamic Component

- 같은 위치에서 여러 Component를 동적으로 전환하는 기능
- `<component>`와 `:is`를 사용하여 표시할 Component를 지정한다.

```html
<script setup>
import { shallowRef } from 'vue'
import MemberSummary from './MemberSummary.vue'
import MemberHistory from './MemberHistory.vue'

// 기본으로 표시할 Component 지정
const currentComponent = shallowRef(MemberSummary)
</script>

<template>
    <button type="button" @click="currentComponent = MemberSummary">기본 정보</button>

    <button type="button" @click="currentComponent = MemberHistory">이력</button>

    <component :is="currentComponent" />
</template>
```

- 기본 정보 Button을 클릭하면 MemberSummary가 표시된다.
- 이력 Button을 클릭하면 MemberHistory가 표시된다.
- currentComponent의 값이 변경되면 같은 위치에 다른 Component가 표시된다.

#### shallowRef()

- 전달한 값의 내부 객체까지 깊게 반응형으로 변환하지 않고 `.value` 자체의 변경을 추적하는 함수
- Component 객체처럼 내부 구조의 변경을 추적할 필요가 없는 값을 관리할 때 사용할 수 있다.

```javascript
const currentComponent = shallowRef(MemberSummary)
```

```javascript
currentComponent.value = MemberHistory
```

- Component 객체 자체를 교체하면 화면이 갱신된다.

#### ref()와 shallowRef() 비교

| 구분 | ref() | shallowRef() |
|---|---|---|
| 객체 내부의 일반적인 속성 변경 감지 | O | X |
| `.value` 자체의 변경 감지 | O | O |
| 사용 예시 | 회원 데이터, 입력값 | Component 객체, 외부 라이브러리 객체 |

### KeepAlive

- Dynamic Component를 전환하면 기본적으로 기존 Component Instance는 Unmount된다.
- Unmount된 Component를 다시 표시하면 새로운 Instance가 생성되므로 기존 Local State가 초기화된다.
- `<KeepAlive>`를 사용하면 비활성화된 Component Instance를 Cache에 보관하여 상태를 유지할 수 있다.

```html
<script setup>
import { shallowRef } from 'vue'
import MemberSummary from './MemberSummary.vue'
import MemberHistory from './MemberHistory.vue'

const currentComponent = shallowRef(MemberSummary)
</script>

<template>
    <button type="button" @click="currentComponent = MemberSummary">기본 정보</button>

    <button type="button" @click="currentComponent = MemberHistory">이력</button>

    <!-- 화면 전환 시 이전 Component의 상태를 유지한다. -->
    <KeepAlive>
        <component :is="currentComponent" />
    </KeepAlive>
</template>
```

#### KeepAlive 적용 전후 비교

| 구분 | KeepAlive 미사용 | KeepAlive 사용 |
|---|---|---|
| 다른 Component로 전환 | Unmount | 비활성화 |
| 기존 Component로 복귀 | 새로운 Instance 생성 | 기존 Instance 재사용 |
| 입력값 및 Local State | 초기화 | 유지 |

#### KeepAlive 관련 Lifecycle Hook

- `onActivated()`: Cache에 보관되는 Component가 처음 Mount되거나 다시 활성화될 때 실행
- `onDeactivated()`: Component가 비활성화되거나 Unmount될 때 실행

```html
<script setup>
import { onActivated, onDeactivated } from 'vue'

onActivated(() => {
    console.log('Component 활성화')
})

onDeactivated(() => {
    console.log('Component 비활성화')
})
</script>
```

- KeepAlive는 Component Instance를 메모리에 보관하므로 Browser를 새로고침하면 상태가 초기화된다.

### Teleport

- Component의 소속은 유지하면서 Template 일부를 다른 DOM 위치에 렌더링하는 기능
- 주로 Modal이 부모 요소의 CSS에 영향을 받아 잘리거나 다른 요소에 가려지는 문제를 해결할 때 사용한다.

```html
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
    <button type="button" @click="open = true">삭제 확인</button>

    <!-- 대화상자를 body 아래에 표시한다. -->
    <Teleport to="body">
        <section v-if="open" role="dialog" aria-labelledby="delete-title">
            <h2 id="delete-title">회원 삭제</h2>
            <p>삭제하시겠습니까?</p>

            <button type="button" @click="open = false">취소</button>
        </section>
    </Teleport>
</template>
```

- `to="body"`: 해당 내용을 실제 HTML의 body 바로 아래에 렌더링한다.
- `v-if="open"`: open 상태에 따라 대화상자를 생성하거나 제거한다.
- Teleport는 DOM 위치만 변경하므로 Props, Emit, Provide/Inject 등의 Component 관계는 유지된다.

#### Component 구조

```text
App.vue
└── MemberListView.vue
    └── ConfirmModal.vue
```

#### 실제 DOM 구조 예시

```html
<body>
    <div id="app">
        <!-- 회원 목록 화면 -->
    </div>

    <!-- Teleport로 이동한 Modal -->
    <dialog>
        <h2>회원 삭제</h2>
        <p>삭제하시겠습니까?</p>
    </dialog>
</body>
```

- ConfirmModal은 MemberListView의 자식 Component이지만 실제 DOM은 body 바로 아래에 위치할 수 있다.

#### dialog

- HTML에서 대화상자를 구현하기 위해 제공하는 요소
- JavaScript의 showModal()을 이용하여 Modal 형태로 표시할 수 있다.

```javascript
dialog.value.showModal()
```

- `showModal()`: 대화상자를 Modal로 열고 배경 영역의 사용자 조작을 제한한다.
- `close()`: 대화상자를 닫는다.
- `cancel` Event: Esc 키 등을 이용하여 대화상자를 닫으려 할 때 발생한다.

```html
<dialog ref="dialog" @cancel.prevent="emit('cancel')">
    <p>삭제하시겠습니까?</p>
</dialog>
```

- `.prevent`: Browser의 기본 취소 동작 방지
- `emit('cancel')`: 부모 Component에 취소 Event 전달

- Teleport는 DOM 위치를 결정하고 showModal()은 Modal 동작을 제공한다.

### Suspense

- 하위 Component의 비동기 의존성이 해결될 때까지 임시 화면을 표시하는 기능
    - `async setup()`을 사용하는 Component
    - `<script setup>`에서 최상위 await를 사용하는 Component
    - 비동기 Component
- onMounted() 내부의 일반적인 API 요청은 자동으로 감지하지 않는다.
- Experimental Feature(실험 단계의 기능)이므로 필수 구조로 사용하지 않는다.

```html
<!-- 자식 Component MemberDashboard.vue -->
<script setup>
import { getMembers } from '../api/memberApi'

// 최상위 await를 사용하여 회원 목록 조회
const response = await getMembers()
const members = response.data
</script>

<template>
    <p>전체 회원 {{ members.length }}명</p>
</template>
```

```html
<!-- 부모 Component -->
<script setup>
import MemberDashboard from './MemberDashboard.vue'
</script>

<template>
    <Suspense>
        <!-- 비동기 작업이 완료되면 표시 -->
        <MemberDashboard />

        <!-- 비동기 작업을 기다리는 동안 표시 -->
        <template #fallback>
            <p>불러오는 중입니다.</p>
        </template>
    </Suspense>
</template>
```

- `#fallback`: 비동기 작업을 기다리는 동안 표시할 Slot
- MemberDashboard의 비동기 작업이 완료되면 실제 Component가 표시된다.
- 요청 실패에 대한 오류 처리는 별도로 구현해야 한다.

### Custom Directive

- DOM 요소를 직접 조작하는 동작을 `v-` 문법으로 정의하여 재사용하는 기능
- Vue에서 제공하는 기본 Directive만으로 처리하기 어려운 DOM 작업에 사용할 수 있다.

```html
<script setup>
// 입력 요소가 DOM에 연결되면 자동으로 포커스 이동
const vFocus = {
    mounted(element) {
        element.focus()
    }
}
</script>

<template>
    <input v-focus type="text">
</template>
```

| 코드 | 설명 |
|---|---|
| `vFocus` | 사용자 정의 Directive 선언 |
| `mounted(element)` | Directive가 적용된 요소가 DOM에 연결되면 실행 |
| `element` | Directive가 적용된 실제 DOM 요소 |
| `element.focus()` | 해당 요소로 포커스 이동 |
| `v-focus` | Template에서 Directive 적용 |

- `<script setup>`에서 선언한 `vFocus`는 Template에서 `v-focus`로 사용할 수 있다.

#### Template Ref와 Custom Directive 비교

```html
<!-- Template Ref 사용 -->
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

```html
<!-- Custom Directive 사용 -->
<script setup>
const vFocus = {
    mounted(element) {
        element.focus()
    }
}
</script>

<template>
    <input v-focus type="text">
</template>
```

| 구분 | 사용 목적 |
|---|---|
| Template Ref | 특정 DOM 요소에 직접 접근 |
| Custom Directive | DOM 요소에 적용할 동작을 정의하여 재사용 |
| Composable | 반응형 상태와 관련 Logic 재사용 |
| Component | 화면 구조와 관련 Logic 재사용 |

---
---
<br><br>

# 10. 공통 Component와 특수 기능을 이용한 화면 개선

- 09단계에서 구현한 Pinia Store와 회원 CRUD 기능을 유지한다.
- 공통 화면 구조를 Component로 분리한다.
- Browser의 기본 confirm()을 직접 작성한 삭제 확인 Modal로 교체한다.
- 회원 등록 및 수정 화면에서 이름 입력란에 자동으로 포커스를 이동한다.

### 1. 적용 기능 및 파일 구조 확인

| 기능 | 적용 대상 |
|---|---|
| Named Slot | BasePanel.vue |
| 기본 Slot | BasePanel.vue |
| Teleport | ConfirmModal.vue |
| Custom Directive | MemberForm.vue |
| Dynamic Component | 별도 비교 실습 |
| KeepAlive | 별도 비교 실습 |
| Scoped Slot | 학습 예제 |
| Suspense | 학습 예제 |

```text
frontend/
└── src/
    ├── api/
    │   ├── http.js
    │   └── memberApi.js
    ├── components/
    │   ├── BasePanel.vue
    │   ├── ConfirmModal.vue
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

#### 변경 파일

| 파일 | 변경 내용 |
|---|---|
| BasePanel.vue | 공통 화면 구조 Component 생성 |
| MemberDetailView.vue | BasePanel 적용 |
| ConfirmModal.vue | 삭제 확인 Modal Component 생성 |
| MemberListView.vue | BasePanel과 ConfirmModal 적용 |
| MemberForm.vue | v-focus Directive 적용 |

- Backend, API Module, Router, Pinia Store는 기존 코드를 유지한다.

### 2. Named Slot을 이용한 공통 화면 Component 작성

- [BasePanel.vue](../frontend/src/components/BasePanel.vue)
- 제목, 본문, 하단의 위치를 지정한다.
- 부모 View에서 각 위치에 표시할 내용을 전달한다.
- 제목과 하단은 Named Slot으로 받고 본문은 기본 Slot으로 받는다.

<details>
<summary>frontend/src/components/BasePanel.vue 전체 코드</summary>

```html
<template>
    <!-- 1. 제목과 하단은 Named Slot, 본문은 기본 Slot으로 받는다. -->
    <section>
        <header>
            <slot name="header"></slot>
        </header>

        <slot></slot>

        <footer>
            <slot name="footer"></slot>
        </footer>
    </section>
</template>
```

</details>

#### 화면별 Slot 구성

| Slot | 회원 목록 화면 | 회원 상세 화면 |
|---|---|---|
| header | 회원 목록 제목 | 회원 상세 제목 |
| 기본 Slot | 검색 Input과 회원 목록 Table | 회원 상세 정보 |
| footer | 전체 회원 수 | 수정 및 목록 이동 링크 |

### 3. 회원 상세 화면에 BasePanel 적용

- [MemberDetailView.vue](../frontend/src/views/MemberDetailView.vue)
- 기존 회원 상세 조회 Logic은 유지한다.
- 기존 article 영역을 BasePanel Component로 교체한다.
- 회원 상세 제목은 header Slot에 전달한다.
- 회원 정보는 기본 Slot에 전달한다.
- 수정 및 목록 이동 링크는 footer Slot에 전달한다.

<details>
<summary>frontend/src/views/MemberDetailView.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

// 1. 공통 화면 Component와 회원 상세 조회 API 함수 불러오기
import BasePanel from '../components/BasePanel.vue'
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
    <BasePanel aria-labelledby="member-detail-title">
        <!-- 6. 제목을 header Slot에 전달한다. -->
        <template #header>
            <h2 id="member-detail-title">회원 상세</h2>
        </template>

        <!-- 7. 이름을 지정하지 않은 내용은 기본 Slot에 표시된다. -->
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

        <!-- 8. 이동 링크를 footer Slot에 전달한다. -->
        <template #footer>
            <RouterLink v-if="member" :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>
            <RouterLink to="/members">목록</RouterLink>
        </template>
    </BasePanel>
</template>
```

</details>

- BasePanel은 하나의 section을 Root Element로 사용한다.
- BasePanel에 전달한 `aria-labelledby`는 기본적으로 Root Element인 section에 적용된다.

### 4. Teleport로 삭제 확인 Modal 만들기

- [ConfirmModal.vue](../frontend/src/components/ConfirmModal.vue)
- 회원 이름을 Prop으로 전달받는다.
- 삭제 확인과 취소 여부를 Event로 부모 Component에 전달한다.
- 실제 회원 삭제 요청은 부모 View에서 처리한다.
- Teleport를 사용하여 Modal을 body 바로 아래에 배치한다.
- dialog의 showModal()을 이용하여 Modal이 열린 동안 배경 조작을 제한한다.
- Esc 키를 누르면 취소 Event를 전달한다.

#### Props와 Event 구성

| 구분 | 이름 | 역할 |
|---|---|---|
| Prop | memberName | 삭제 대상 회원 이름 |
| Event | confirm | 삭제 확정 |
| Event | cancel | 삭제 취소 |

<details>
<summary>frontend/src/components/ConfirmModal.vue 전체 코드</summary>

```html
<script setup>
import { onMounted, ref } from 'vue'

// 1. 부모에게 삭제 대상 회원 이름을 전달받는다.
defineProps({
    memberName: {
        type: String,
        required: true
    }
})

// 2. 부모에게 전달할 확인 및 취소 이벤트 선언
const emit = defineEmits(['confirm', 'cancel'])

// 3. 실제 dialog DOM 요소에 접근하기 위한 Template Ref
const dialog = ref(null)

// 4. 실제 dialog 요소가 준비되면 모달로 열어 배경 조작을 막는다.
onMounted(() => {
    dialog.value.showModal()
})
</script>

<template>
    <!-- 5. 실제 DOM은 body 바로 아래에 배치한다. -->
    <Teleport to="body">
        <!-- Esc도 취소로 처리한다. -->
        <dialog ref="dialog" aria-labelledby="delete-title" @cancel.prevent="emit('cancel')">
            <h2 id="delete-title">회원 삭제</h2>

            <!-- 6. 부모에게 전달받은 회원 이름 출력 -->
            <p>{{ memberName }} 회원을 삭제하시겠습니까?</p>

            <!-- 7. 취소 및 삭제 이벤트를 부모에게 전달한다. -->
            <button type="button" autofocus @click="emit('cancel')">취소</button>
            <button type="button" @click="emit('confirm')">삭제</button>
        </dialog>
    </Teleport>
</template>
```

</details>

- `ref="dialog"`: 실제 dialog 요소와 JavaScript의 dialog 변수 연결
- `dialog.value.showModal()`: 대화상자를 Modal 형태로 표시
- `autofocus`: Modal이 열리면 취소 Button에 우선 포커스 지정
- `@cancel.prevent`: Esc 등에 의한 기본 취소 동작을 방지하고 부모에게 cancel Event 전달

### 5. 회원 목록에 BasePanel과 ConfirmModal 적용

- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
- 기존 회원 목록 조회와 검색 Logic은 유지한다.
- BasePanel을 사용하여 제목, 회원 목록, 전체 회원 수를 Slot에 전달한다.
- 09단계에서 작성한 memberCount Getter를 사용하여 전체 회원 수를 표시한다.
- 기존 confirm()을 ConfirmModal Component로 교체한다.
- 삭제 Button을 클릭하면 deleteTarget에 선택한 회원 객체를 저장하고 Modal을 표시한다.
- 취소하면 deleteTarget을 null로 초기화하고 Modal을 닫는다.
- 삭제를 확정하면 Store의 removeMember() Action을 실행한다.
- deleting 상태를 이용하여 중복 삭제 요청을 방지한다.

#### 추가 상태

| 상태 | 초기값 | 역할 |
|---|---|---|
| deleteTarget | null | 삭제 대상으로 선택한 회원 객체 |
| deleting | false | 삭제 요청 진행 여부 |

#### 기존 삭제 방식

```javascript
async function removeMember(id) {
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    await store.removeMember(id)
}
```

#### 변경된 삭제 방식

```html
<button type="button" :disabled="deleting" @click="deleteTarget = member">
    삭제
</button>

<ConfirmModal
    v-if="deleteTarget"
    :member-name="deleteTarget.name"
    @cancel="deleteTarget = null"
    @confirm="removeMember"
/>
```

- `deleteTarget`에 회원 객체가 저장되면 v-if 조건이 참이 되어 ConfirmModal이 Mount된다.
- `deleteTarget`이 null이 되면 v-if 조건이 거짓이 되어 ConfirmModal이 Unmount된다.
- 삭제 Button을 클릭한 시점에는 삭제 API를 호출하지 않는다.
- Modal에서 삭제를 확정한 경우에만 API를 호출한다.

<details>
<summary>frontend/src/views/MemberListView.vue 전체 코드</summary>

```html
<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'

// 1. 공통 화면과 삭제 확인 Modal Component 불러오기
import BasePanel from '../components/BasePanel.vue'
import ConfirmModal from '../components/ConfirmModal.vue'

// 2. 목록은 Store에서 읽고 검색어는 화면에서 관리한다.
const store = useMemberStore()

// Store의 State와 Getter를 반응성을 유지하면서 가져오기
const { members, memberCount, loading, errorMessage } = storeToRefs(store)

// 3. 검색어와 삭제 오류 메시지는 Local State로 관리
const keyword = ref('')
const deleteErrorMessage = ref('')

// 4. 삭제 대상을 선택하면 Modal을 표시한다.
const deleteTarget = ref(null)
const deleting = ref(false)

// 5. 검색은 이미 받아 온 목록에서 computed()로 처리한다.
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    // 검색어가 없으면 전체 회원 목록 반환
    if (value === '') {
        return members.value
    }

    // 회원 이름에 검색어가 포함된 회원만 반환
    return members.value.filter(member => member.name.includes(value))
})

// 6. 삭제를 확정하면 Modal을 닫고 선택한 회원 번호로 삭제한다.
async function removeMember() {
    // 삭제 대상이 없거나 삭제 요청이 진행 중이면 함수 종료
    if (!deleteTarget.value || deleting.value) {
        return
    }

    // Modal을 닫기 전에 삭제 대상 회원 번호 저장
    const id = deleteTarget.value.member_id

    deleteTarget.value = null     // 삭제 대상 초기화 및 Modal 닫기
    deleteErrorMessage.value = '' // 기존 삭제 오류 메시지 초기화
    deleting.value = true         // 삭제 요청 시작

    try {
        // Store에서 삭제 후 최신 회원 목록을 다시 조회한다.
        await store.removeMember(id)
    } catch (error) {
        console.error(error)
        deleteErrorMessage.value = '회원을 삭제하지 못했습니다.'
    } finally {
        // 요청 성공 여부와 관계없이 삭제 상태 초기화
        deleting.value = false
    }
}

// 7. Component가 Mount되면 Store의 회원 목록 조회 Action 실행
onMounted(store.loadMembers)
</script>

<template>
    <BasePanel aria-labelledby="member-list-title">
        <!-- 8. 제목을 header Slot에 전달한다. -->
        <template #header>
            <h2 id="member-list-title">회원 목록</h2>
        </template>

        <!-- 9. 검색 Input과 회원 목록을 기본 Slot에 전달한다. -->
        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>

        <!-- 삭제 실패 시 기존 회원 목록을 유지한다. -->
        <p v-if="deleteErrorMessage" role="alert">{{ deleteErrorMessage }}</p>

        <!-- 로딩, 오류, 빈 목록, 검색 결과 없음, 조회 결과 순으로 조건부 렌더링 -->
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
                <!-- Store에서 가져온 회원 목록의 검색 결과 반복 출력 -->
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

                        <!-- 10. 삭제 대상 회원을 저장하고 Modal 표시 -->
                        <button type="button" :disabled="deleting" @click="deleteTarget = member">
                            삭제
                        </button>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- 11. Store의 전체 회원 수를 footer Slot에 전달한다. -->
        <template #footer>
            <p v-if="!loading && !errorMessage">전체 회원 {{ memberCount }}명</p>
        </template>
    </BasePanel>

    <!-- 12. 취소하면 선택만 해제하고, 확인하면 삭제 함수를 실행한다. -->
    <ConfirmModal
        v-if="deleteTarget"
        :member-name="deleteTarget.name"
        @cancel="deleteTarget = null"
        @confirm="removeMember"
    />
</template>
```

</details>

#### 삭제 처리 시 회원 번호를 먼저 저장하는 이유

```javascript
const id = deleteTarget.value.member_id

deleteTarget.value = null
```

- deleteTarget을 null로 변경하면 기존 회원 객체에 접근할 수 없으므로 먼저 회원 번호를 별도의 변수에 저장한다.
- 이후 Modal을 닫고 저장한 회원 번호를 이용하여 삭제 API를 호출한다.

#### 전체 회원 수와 검색 결과의 차이

```javascript
const { members, memberCount, loading, errorMessage } = storeToRefs(store)
```

- `memberCount`: Store에서 관리하는 전체 회원 수
- `filteredMembers.length`: 현재 검색 조건에 해당하는 회원 수

```text
전체 회원 수: 5명
검색 결과: 2명
```

- 검색어를 입력하여 표시되는 회원 수가 변경되더라도 원본 회원 목록이 변경되지 않으므로 memberCount는 5를 유지한다.

### 6. Custom Directive로 회원 이름 입력창에 포커스 주기

- [MemberForm.vue](../frontend/src/components/MemberForm.vue)
- 기존 회원 등록과 수정 Logic은 유지한다.
- vFocus Directive를 선언하고 회원 이름 입력 요소에 v-focus를 적용한다.
- 회원 등록 및 수정 화면에서 입력 요소가 Mount되면 자동으로 포커스를 이동한다.

<details>
<summary>frontend/src/components/MemberForm.vue 전체 코드</summary>

```html
<script setup>
import { reactive, watch } from 'vue'

// 1. v-focus가 적용된 요소가 DOM에 연결되면 포커스를 이동한다.
const vFocus = {
    mounted(element) {
        element.focus()
    }
}

// 2. 등록과 수정에서 같은 입력 폼을 사용한다.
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

// 3. 부모에게 전달할 submit 이벤트 선언
const emit = defineEmits(['submit'])

// 4. 회원 입력값을 관리할 반응형 상태 선언
const form = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})

// 5. 수정 대상이 바뀌면 원본을 직접 편집하지 않도록 값을 복사한다.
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

// 6. 입력값을 확인하고 부모에게 전달한다.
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
    <form @submit.prevent="submitForm">
        <fieldset>
            <legend>회원 정보</legend>

            <!-- 7. 회원 이름 입력 요소에 v-focus 적용 -->
            <p>
                <label for="member-name">회원 이름</label>
                <input id="member-name" v-focus v-model.trim="form.name" type="text" required>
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

        <!-- 부모에게 전달받은 Button 문구 출력 -->
        <button type="submit">{{ submitText }}</button>
    </form>
</template>
```

</details>

### 7. Dynamic Component와 KeepAlive 비교 실습

- Component 전환 시 Local State가 유지되는지 확인하기 위한 별도 실습이다.
- 기존 회원 CRUD 기능과 독립적으로 진행한다.

#### 비교 실습 파일 구조

```text
frontend/
└── src/
    ├── components/
    │   ├── MemberSummary.vue
    │   ├── MemberHistory.vue
    │   └── MemberTabs.vue
    └── App.vue
```

#### 기본 정보 Component 작성

- 메모를 입력할 수 있는 Local State를 선언한다.

<details>
<summary>frontend/src/components/MemberSummary.vue 전체 코드</summary>

```html
<script setup>
import { ref } from 'vue'

// Component 내부에서만 사용하는 메모 상태
const memo = ref('')
</script>

<template>
    <section>
        <h2>기본 정보</h2>

        <label for="member-memo">회원 메모</label>
        <input id="member-memo" v-model="memo" type="text">

        <p>입력한 메모: {{ memo }}</p>
    </section>
</template>
```

</details>

#### 이력 Component 작성

- 화면 전환을 확인하기 위한 Component를 작성한다.

<details>
<summary>frontend/src/components/MemberHistory.vue 전체 코드</summary>

```html
<template>
    <section>
        <h2>회원 이력</h2>
        <p>회원 변경 이력 화면입니다.</p>
    </section>
</template>
```

</details>

#### Dynamic Component 적용

- shallowRef()를 이용하여 현재 표시할 Component를 관리한다.
- Button을 클릭하면 currentComponent의 값을 변경한다.

<details>
<summary>frontend/src/components/MemberTabs.vue 전체 코드 - KeepAlive 적용 전</summary>

```html
<script setup>
import { shallowRef } from 'vue'
import MemberSummary from './MemberSummary.vue'
import MemberHistory from './MemberHistory.vue'

// 1. 기본으로 표시할 Component 지정
const currentComponent = shallowRef(MemberSummary)
</script>

<template>
    <!-- 2. Button을 클릭하면 표시할 Component 변경 -->
    <button type="button" @click="currentComponent = MemberSummary">기본 정보</button>
    <button type="button" @click="currentComponent = MemberHistory">이력</button>

    <!-- 3. 선택한 Component를 같은 위치에 표시한다. -->
    <component :is="currentComponent" />
</template>
```

</details>

#### App.vue에 비교 실습 Component 적용

- 비교 실습을 진행하는 동안 App.vue를 임시로 교체한다.

<details>
<summary>frontend/src/App.vue 전체 코드 - 비교 실습용</summary>

```html
<script setup>
import MemberTabs from './components/MemberTabs.vue'
</script>

<template>
    <MemberTabs />
</template>
```

</details>

#### KeepAlive 적용 전 실행 확인

1. 기본 정보 화면에서 회원 메모를 입력한다.
2. 이력 Button을 클릭한다.
3. 다시 기본 정보 Button을 클릭한다.
4. 기존에 입력한 메모가 초기화되는지 확인한다.

- MemberSummary가 Unmount된 후 새로운 Instance가 생성되기 때문에 기존 메모가 초기화된다.

#### KeepAlive 적용

- MemberTabs.vue의 Dynamic Component를 KeepAlive로 감싼다.

<details>
<summary>frontend/src/components/MemberTabs.vue 전체 코드 - KeepAlive 적용 후</summary>

```html
<script setup>
import { shallowRef } from 'vue'
import MemberSummary from './MemberSummary.vue'
import MemberHistory from './MemberHistory.vue'

// 1. 기본으로 표시할 Component 지정
const currentComponent = shallowRef(MemberSummary)
</script>

<template>
    <!-- 2. Button을 클릭하면 표시할 Component 변경 -->
    <button type="button" @click="currentComponent = MemberSummary">기본 정보</button>
    <button type="button" @click="currentComponent = MemberHistory">이력</button>

    <!-- 3. 이전 Component Instance를 보관하여 메모를 유지한다. -->
    <KeepAlive>
        <component :is="currentComponent" />
    </KeepAlive>
</template>
```

</details>

#### KeepAlive 적용 후 실행 확인

1. 기본 정보 화면에서 회원 메모를 입력한다.
2. 이력 Button을 클릭한다.
3. 다시 기본 정보 Button을 클릭한다.
4. 기존에 입력한 메모가 유지되는지 확인한다.
5. Browser를 새로고침하면 메모가 초기화되는지 확인한다.

#### 비교 실습 종료 후 App.vue 복원

- 기존 회원 관리 프로그램의 App.vue로 복원한다.
- 비교 실습에 사용한 MemberSummary.vue, MemberHistory.vue, MemberTabs.vue는 실제 회원 CRUD 화면에서 사용하지 않으므로 실습 종료 후 삭제할 수 있다.

<details>
<summary>frontend/src/App.vue 전체 코드 - 기존 화면 복원</summary>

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

</details>

### 8. Component와 데이터 처리 흐름

#### 공통 화면 구성

```text
MemberListView.vue 또는 MemberDetailView.vue
→ BasePanel.vue
→ header Slot에 제목 전달
→ 기본 Slot에 화면 내용 전달
→ footer Slot에 하단 내용 전달
→ 화면 출력
```

#### 삭제 확인 Modal 표시

```text
회원 삭제 Button 클릭
→ deleteTarget에 회원 객체 저장
→ v-if 조건 충족
→ ConfirmModal Mount
→ memberName Prop으로 회원 이름 전달
→ Teleport를 통해 body 아래에 dialog 배치
→ onMounted()
→ dialog.value.showModal()
→ 삭제 확인 Modal 표시
```

#### 회원 삭제 취소

```text
취소 Button 클릭 또는 Esc 입력
→ emit('cancel')
→ 부모 View의 @cancel 실행
→ deleteTarget = null
→ v-if 조건 불충족
→ ConfirmModal Unmount
→ Modal 닫기
```

#### 회원 삭제 확정

```text
Modal의 삭제 Button 클릭
→ emit('confirm')
→ 부모 View의 removeMember()
→ 삭제 대상 회원 번호 저장
→ deleteTarget = null
→ Modal 닫기
→ deleting = true
→ store.removeMember(id)
→ deleteMember(id)
→ Axios DELETE /members/{member_id}
→ FastAPI
→ SQLite
→ 삭제 성공
→ Store의 loadMembers()
→ 회원 목록 및 전체 회원 수 갱신
→ deleting = false
```

#### 회원 이름 자동 포커스

```text
회원 등록 또는 수정 화면 진입
→ MemberForm Mount
→ 회원 이름 입력 요소 DOM 연결
→ v-focus의 mounted(element) 실행
→ element.focus()
→ 회원 이름 입력란에 포커스 이동
```

### 9. Backend와 Frontend 실행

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

### 10. 실행 결과 확인

#### Named Slot과 기본 Slot

- 회원 목록과 회원 상세 화면에서 BasePanel이 정상적으로 표시된다.
- header Slot에 각 화면의 제목이 표시된다.
- 기본 Slot에 각 화면의 본문이 표시된다.
- 회원 목록의 footer Slot에 전체 회원 수가 표시된다.
- 회원 상세의 footer Slot에 수정 및 목록 이동 링크가 표시된다.

#### 회원 목록 및 검색

- 기존 회원 목록 조회 기능이 정상적으로 동작한다.
- 회원 이름을 입력하면 검색 결과가 표시된다.
- 검색 결과가 변경되어도 전체 회원 수는 유지된다.
- 회원을 삭제하면 전체 회원 수가 갱신된다.

#### Teleport와 삭제 확인 Modal

- 삭제 Button을 클릭하면 직접 작성한 ConfirmModal이 표시된다.
- Modal에 삭제 대상으로 선택한 회원 이름이 표시된다.
- 개발자 도구의 Elements 탭에서 dialog가 body 바로 아래에 위치하는 것을 확인한다.
- Modal이 열린 동안 배경 화면을 조작할 수 없다.
- Modal이 열리면 취소 Button에 포커스가 위치한다.
- 취소 Button을 클릭하면 삭제 요청 없이 Modal이 닫힌다.
- Esc 키를 누르면 삭제 요청 없이 Modal이 닫힌다.
- 삭제를 확정하면 DELETE Request가 전송된다.
- 삭제 요청 중에는 삭제 Button이 비활성화된다.
- 삭제 성공 후 회원 목록과 전체 회원 수가 갱신된다.
- 삭제 요청 실패 시 기존 회원 목록을 유지하면서 오류 메시지가 표시된다.

#### Custom Directive

- 회원 등록 화면에 진입하면 회원 이름 입력란에 자동으로 포커스가 위치한다.
- 회원 수정 화면에서 회원 정보 조회가 완료되면 회원 이름 입력란에 자동으로 포커스가 위치한다.
- 수정 화면에 기존 회원 정보가 정상적으로 표시된다.

#### Dynamic Component와 KeepAlive

- Button을 클릭하면 같은 위치에서 Component가 전환된다.
- KeepAlive 적용 전에는 Component 전환 후 기존 입력값이 초기화된다.
- KeepAlive 적용 후에는 Component 전환 후에도 기존 입력값이 유지된다.
- 비교 실습 종료 후 기존 App.vue가 정상적으로 복원된다.

#### 기존 CRUD 기능

- 회원 등록, 목록 조회, 검색, 상세 조회, 수정, 삭제 기능이 정상적으로 동작한다.
- Pinia Store의 회원 목록과 화면의 데이터가 일치한다.
- Browser의 Console에 오류가 발생하지 않는다.