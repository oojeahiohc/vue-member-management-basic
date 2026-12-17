# 10. Component 심화와 특수 기능

### Named Slot과 Scoped Slot
- Slot은 부모가 Template Content를 자식 Component의 지정된 위치에 전달하는 방법이다.

#### Named Slot
- 여러 위치를 제공해야 하면 Named Slot을 사용할 수 있다.
```html
<!-- BasePanel.vue -->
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
<!-- 부모에서 슬롯별 내용을 전달한다. -->
<BasePanel>
  <template #header>
    <h2>회원 상세</h2>
  </template>

  <MemberDetail />

  <template #footer>
    <RouterLink to="/members">목록</RouterLink>
  </template>
</BasePanel>
```

#### Scoped Slot
- 자식이 가진 Data를 Slot Content를 작성하는 부모에게 전달할 때 사용한다.
```html
<!-- 회원을 하나씩 반복하며 부모의 Slot Content에 전달 -->
<slot v-for="member in members" name="member" :member="member" />
```
```html
<MemberList :members="members">
    <!-- 자식이 전달한 member를 받아 화면에 출력 -->
    <template #member="{ member }">
        <p>{{ member.name }}</p>
    </template>
</MemberList>
```

### Dynamic Component
- 실행 중 선택한 Component를 바꾸려면 `<component :is="">`를 사용할 수 있다.
- 같은 위치에서 여러 Component를 전환할 때 사용한다.
```html
<script setup>
import { shallowRef } from 'vue'
import MemberSummary from './MemberSummary.vue'
import MemberHistory from './MemberHistory.vue'

// 선택한 컴포넌트만 교체하고 내부 정의는 그대로 둔다.
const currentComponent = shallowRef(MemberSummary)
</script>

<template>
  <button type="button" @click="currentComponent = MemberSummary">기본 정보</button>

  <button type="button" @click="currentComponent = MemberHistory">이력</button>

  <component :is="currentComponent" />
</template>
```

### KeepAlive
- Dynamic Component를 전환하면 기본적으로 비활성 Component Instance는 Unmount된다.
- 입력값이나 검색어 같은 Local State를 유지해야 한다면 KeepAlive를 사용할 수 있다.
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

  <!-- 화면 전환 시 이전 컴포넌트의 상태를 유지한다. -->
  <KeepAlive>
    <component :is="currentComponent" />
  </KeepAlive>
</template>
```

### Teleport
- 컴포넌트 소속은 유지하면서 DOM 위치만 변경하는 기능
- 주로 Modal(팝업 창)이 부모 요소의 CSS에 영향을 받아 잘리거나 다른 요소에 가려지는 문제를 해결할 때 사용한다.
```html
<script setup>
import { ref } from 'vue'

const open = ref(false)
</script>

<template>
  <button type="button" @click="open = true">삭제 확인</button>

  <!-- 대화상자를 body 아래에 표시한다. -->
  <Teleport to="body">
    <section v-if="open" role="dialog" aria-modal="true" aria-labelledby="delete-title">
      <h2 id="delete-title">회원 삭제</h2>
      <p>삭제하시겠습니까?</p>

      <button type="button" @click="open = false">취소</button>
    </section>
  </Teleport>
</template>
```

### Suspense
- 하위 컴포넌트의 비동기 의존성이 해결될 때까지 임시 화면을 표시하는 기능
    - async setup(), `<script setup>`의 최상위 await, 비동기 컴포넌트 등을 감지한다.
    - onMounted() 내부의 일반적인 API 요청은 자동으로 감지하지 않는다.
    - Experimental Feature(실험 단계의 기능)이므로 필수 구조로 사용하지 않는다.
```html
<Suspense>
    <!-- 비동기 작업이 완료되면 표시 -->
    <MemberDashboard />

    <!-- 비동기 작업을 기다리는 동안 표시 -->
    <template #fallback>
        <p>불러오는 중입니다.</p>
    </template>
</Suspense>
```

### Custom Directive
- DOM 요소를 직접 조작하는 동작을 v- 문법으로 만들어 재사용하는 기능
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
- vFocus: 사용자 정의 Directive 선언
- mounted(element): 해당 요소가 DOM에 연결되면 실행
- element: Directive가 적용된 실제 DOM 요소
- v-focus: Template에서 Directive 적용
---
---
<br><br>

### 공통 화면 만들기
- [BasePanel.vue](../frontend/src/components/BasePanel.vue)
    - 제목, 본문, 하단의 위치를 정하고 부모 View는 각 위치에 표시할 내용을 작성
- [MemberDetailView.vue](../frontend/src/views/MemberDetailView.vue)
    - import 추가 및 Template 교체
    ```html
    <script setup>
    import BasePanel from '../components/BasePanel.vue'
    </script>

    <template>
        <BasePanel aria-labelledby="member-detail-title">
            <!-- 제목을 header Slot에 전달한다. -->
            <template #header>
                <h2 id="member-detail-title">회원 상세</h2>
            </template>

            <!-- 이름을 지정하지 않은 내용은 기본 Slot에 표시된다. -->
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

            <!-- 이동 링크를 footer Slot에 전달한다. -->
            <template #footer>
                <RouterLink v-if="member" :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>
                <RouterLink to="/members">목록</RouterLink>
            </template>
        </BasePanel>
    </template>
    ```

### Teleport로 삭제 확인 Modal 만들기
- [ConfirmModal.vue](../frontend/src/components/ConfirmModal.vue)
    - 자식은 회원 이름을 Prop으로 받고 확인과 취소만 부모에게 알린다.
    ```html
    <script setup>
    import { onMounted, ref } from 'vue'

    defineProps({
        memberName: { type: String, required: true }
    })

    const emit = defineEmits(['confirm', 'cancel'])
    const dialog = ref(null)

    // 실제 dialog 요소가 준비되면 모달로 열어 배경 조작을 막는다.
    onMounted(() => {
        dialog.value.showModal()
    })
    </script>

    <template>
        <!-- 실제 DOM은 body 바로 아래에 배치한다. Esc도 취소로 처리한다. -->
        <Teleport to="body">
            <dialog ref="dialog" aria-labelledby="delete-title" @cancel.prevent="emit('cancel')">
                <h2 id="delete-title">회원 삭제</h2>
                <p>{{ memberName }} 회원을 삭제하시겠습니까?</p>
                <button type="button" autofocus @click="emit('cancel')">취소</button>
                <button type="button" @click="emit('confirm')">삭제</button>
            </dialog>
        </Teleport>
    </template>
    ```
- [MemberListView.vue](../frontend/src/views/MemberListView.vue)
    - BasePanel을 사용하여 제목, 회원 목록, 전체 회원 수를 Slot에 전달한다.
    - 기존 confirm()을 ConfirmModal Component로 교체한다.
    - 삭제 버튼을 클릭하면 deleteTarget에 선택한 회원 객체를 저장하고 Modal을 표시한다.
    - 취소하면 deleteTarget을 null로 초기화하고 Modal을 닫는다.
    - 삭제를 확정하면 Store의 removeMember() Action을 실행한다.
    - deleting 상태를 이용하여 중복 삭제 요청을 방지한다.

### Custom Directive로 회원 이름 입력창에 포커스 주기
[MemberForm.vue](../frontend/src/components/MemberForm.vue)
- vFocus Directive를 선언하고 회원 이름 입력 요소에 v-focus를 적용한다.
- 회원 등록 및 수정 화면에서 입력 요소가 Mount되면 자동으로 포커스를 이동한다.
```html
<script setup>
// v-focus가 적용된 요소가 DOM에 연결되면 포커스를 이동한다.
const vFocus = {
    mounted(element) {
        element.focus()
    }
}
</script>
<template>
    <!-- 이름 입력 input 교체 -->
    <input id="member-name" v-focus v-model.trim="form.name" type="text" required>
</template>
```