# 09. Composable과 전역 상태 관리

### Local State와 공유 상태
```text
Component 내부에서만 사용하는 상태는 ref(), reactive()로 관리하고, 여러 View에서 공유하거나 화면 이동 후에도 유지해야 하는 상태는 Store로 관리한다.

Local State      하나의 Component에서만 사용
Composable       재사용할 Stateful Logic
Pinia            Application 여러 영역에서 공유할 State
Provide/Inject   Component Tree의 상위 컴포넌트가 하위 컴포넌트에 Dependency 전달
```

### Composable
- Composition API를 이용해 상태가 있는 Logic을 재사용하는 함수
    - 전역 상태를 만들기 위한 문법이 아니라 재사용할 Logic을 분리하는 방법이다.
- 예를 들어 Loading과 Error 처리가 여러 View에서 반복된다면 Composable로 분리할 수 있다.
    ```javascript
    // 비동기 작업의 결과와 로딩, 오류 상태를 묶는다.
    // src/composables/useAsyncState.js
    import { ref } from 'vue'

    export function useAsyncState() {
        const loading = ref(false)
        const errorMessage = ref('')

        async function run(task) {
            loading.value = true
            errorMessage.value = ''

            try {
                return await task()
            } catch (error) {
                console.error(error)
                errorMessage.value = '요청을 처리하지 못했습니다.'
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

### Pinia
- Vue Application의 Store를 구성하기 위한 상태 관리 라이브러리
    - Store: 여러 Component와 View에서 접근해야 하는 상태와 그 상태를 다루는 동작을 모을 수 있다.

#### Store 구성 요소
- State: Store에서 관리하는 반응형 상태
- Getter: State를 기반으로 계산된 값
- Action: 상태를 변경하거나 특정 작업을 수행하는 함수
- Setup Store에서는 ref(), reactive()가 State, computed()가 Getter, 함수가 Action 역할을 한다.
    - Setup Store: Composition API 문법을 사용하여 Pinia Store를 정의하는 방식

#### 설치
```bash
cd frontend
npm install pinia
```

### Pinia 등록
- [main.js](../frontend/src/main.js)
```javascript
import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'

createApp(App).use(createPinia()).use(router).mount('#app')
```

### Member Store 만들기
- [memberStore.js](../frontend/src/stores/memberStore.js)
```javascript
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { deleteMember, getMembers } from '../api/memberApi'

// 여러 화면이 공유할 회원 목록과 액션을 정의한다.
export const useMemberStore =
    defineStore('member', () => {
        const members = ref([])
        const loading = ref(false)
        const errorMessage = ref('')

        const memberCount = computed(() => {
            return members.value.length
        })

        async function loadMembers() {
            loading.value = true
            errorMessage.value = ''

            try {
                const response = await getMembers()
                members.value = response.data
            } catch (error) {
                console.error(error)
                errorMessage.value = '회원 목록을 불러오지 못했습니다.'
            } finally {
                loading.value = false
            }
        }

        async function removeMember(id) {
            await deleteMember(id)
            await loadMembers()
        }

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

### Store 사용과 storeToRefs()
- Pinia Store는 값의 변경을 자동으로 감지하는 반응형 객체이다.
- State와 Getter를 개별 변수로 꺼낼 때 반응성을 유지하기 위해 `storeToRefs()`를 사용한다.
- Action은 Store에서 직접 호출한다.
```html
<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'

const memberStore = useMemberStore()

// 상태와 Getter는 storeToRefs로 꺼낸다.
const { members, memberCount, loading, errorMessage } = storeToRefs(memberStore)

// Action은 Store에서 호출한다.
onMounted(memberStore.loadMembers)
</script>
```

#### Store에 둘 것과 두지 않을 것
- 여러 화면에서 공유하거나 화면 이동 후 유지할 필요가 있는 상태는 Store 후보가 된다.
    - 로그인 사용자 정보
    - 인증 상태
    - 여러 View에서 공유하는 회원 Cache
    - Application 전역 설정
- 반면 특정 Modal 열림 여부, 한 Form의 입력값, 한 View의 검색어처럼 화면에만 필요한 값은 Local State가 자연스럽다.

### Provide/Inject
- 상위 컴포넌트의 데이터나 함수를 중간 컴포넌트를 거치지 않고 하위 컴포넌트에서 사용할 수 있도록 하는 기능
    ```text
    App.vue
    └── MemberListView.vue
        └── MemberTable.vue
            └── MemberButton.vue
    ```
    - 예를 들어 App.vue에 있는 언어 설정을 MemberButton.vue에서 사용하려고 한다면
    - 기존 Props 방식
        - 중간 컴포넌트에서도 사용하지 않는 데이터를 계속 전달해야 한다.( Props Drilling)
    - Provide / Inject 방식
        - App.vue에서 데이터를 제공하면 MemberButton.vue에서 직접 받아 사용한다.
```html
<!-- 상위 컴포넌트 -->
<script setup>
import { provide, ref } from 'vue'

const locale = ref('ko')

// locale이라는 이름으로 언어 설정 제공
provide('locale', locale)
</script>
```
```html
<!-- 하위 컴포넌트 -->
<script setup>
import { inject } from 'vue'

// locale이라는 이름으로 제공된 데이터 가져오기
const locale = inject('locale')
</script>

<template>
    <p>현재 언어: {{ locale }}</p>
</template>
 ```
 - 부모 컴포넌트에서 locale.value를 변경하면 하위 컴포넌트의 화면도 자동으로 갱신된다.

### 목록 상태를 Pinia로 이동
- [MemberListView.vue](../frontend/src/views/MemberListView.vue)에서 members, loading, errorMessage, 목록 조회와 삭제 Logic을 Store로 이동한다.
- Server Data의 소유 위치는 Store이고 검색 Input은 View의 Local State다.