# 1. 프로그램 시작 화면 [App.vue](../src/App.vue)
1. App.vue에서 기본 예제 Component를 import하는 코드와 예제 Template을 제거
2. 사용하지 않는 src/components의 예제 Component와 src/assets의 예제 Resource 삭제
3. `<template>` 에 Semantic HTML 구조만 작성
4. `npm run dev` 실행 확인
<br><br>

# 2. 회원 입력 Form과 반응형 상태 [App.vue](../src/App.vue)
1. 상태와 함수 작성
    ```
    ref()       → statusMessage
    reactive()  → member Object
    {{ }}       → 상태를 화면에 출력
    v-model / v-model.number    → Form 입력값과 상태 연결
    :disabled                   → 상태에 따라 HTML Attribute 변경
    @submit.prevent             → Submit Event 처리와 기본 동작 방지
    @click      → 초기화 Button Event 처리
    ```
2. `npm run dev` 실행 확인

# 3. 회원 목록과 메모리 CRUD [App.vue](../src/App.vue)
```text
Create  members Array에 Object 추가
Read    members 또는 filteredMembers를 v-for로 출력
Update  선택한 회원 Object의 Property 변경
Delete  filter() 결과로 members Array 교체
```

# 4. 회원 Form과 Table Component 분리
```text
src/
├── components/
│   ├── MemberForm.vue
│   └── MemberTable.vue
└── App.vue
```

- [MemberTable.vue](../src/components/MemberTable.vue)
    - 부모에게서 회원 목록을 Props로 받고 수정과 삭제 동작을 Event로 전달한다.

- [MemberForm.vue](../src/components/MemberForm.vue)
    - 수정 대상 회원을 Prop으로 받는다.

- [App.vue](../src/App.vue)
    - 회원 목록과 수정 대상을 관리한다.