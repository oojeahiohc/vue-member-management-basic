# 03. 조건·반복 렌더링과 상태 처리

### 조건부 렌더링
- Vue에서는 상태에 따라 Element를 렌더링하거나 숨길 수 있다.
- `v-if`: 조건식이 참일 때만 요소를 렌더링한다.
- `v-else-if`와 `v-else`를 사용하면 여러 조건을 연결할 수 있다.
    - 각 조건은 앞선 조건 요소 바로 뒤에 작성한다.

    ```html
    <p v-if="members.length === 0">등록된 회원이 없습니다.</p>
    <p v-else-if="members.length === 1">회원이 1명 등록되어 있습니다.</p>
    <p v-else>여러 회원이 등록되어 있습니다.</p>
    ```

- `v-show`: `v-if`와 달리 요소를 DOM에 유지하고 CSS `display` 속성을 변경하여 화면 표시 여부를 제어한다.

    ```html
    <p v-show="members.length > 0">등록된 회원이 있습니다.</p>
    ```

### 반복 렌더링과 v-for
- `v-for`는 Array의 각 데이터를 같은 구조로 반복해서 표시할 때 사용할 수 있다.
- `:key`로 각 Item을 구분할 수 있는 고유한 key를 지정한다.
    - Vue가 목록을 갱신할 때 각 DOM Node가 어떤 데이터에 해당하는지 추적할 수 있다.

    ```html
    <script setup>
    import { ref } from 'vue'

    const members = ref([
        { id: 1, name: '홍길동', age: 28, region: '대구' },
        { id: 2, name: '김철수', age: 31, region: '대전' }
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

#### Array 변경과 화면 갱신
- `members`는 Array를 담고 있는 Ref 객체이므로 JavaScript에서 Array에 접근할 때 `.value`를 사용한다.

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
   <tr>을 직접 찾아 삭제하지 않고 회원 Array를 변경하면 Vue가 화면을 갱신한다. */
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
                    <button type="button" @click="removeMember(member.id)">삭제</button>
                </td>
            </tr>
        </tbody>
    </table>
</template>
```

### 계산된 상태와 computed()
- 기존 반응형 상태를 기반으로 계산된 값을 만들 때 사용한다.
- 참조하는 반응형 상태가 변경되면 다음에 값이 필요할 때 다시 계산한다.
- JavaScript에서는 `.value`로 접근하며 Template에서는 생략한다.
- 참조하는 상태가 변경되지 않으면 기존 계산 결과를 재사용(캐싱)한다.

    ```html
    <script setup>
    import { computed, ref } from 'vue'

    const members = ref([
        { id: 1, name: '홍길동', age: 28, region: '대구' },
        { id: 2, name: '김철수', age: 31, region: '대전' },
        { id: 3, name: '이영희', age: 25, region: '서울' }
    ])

    // 검색어 상태
    const keyword = ref('')

    /* 전체 회원 수
       memberCount는 members에 의존한다.
       회원이 추가되거나 삭제되어 members의 길이가 변경되면 계산 결과도 갱신된다. */
    const memberCount = computed(() => members.value.length)

    // 회원 검색 결과는 원본 members를 직접 변경하지 않고 computed()로 계산한다.
    const filteredMembers = computed(() => {
        const value = keyword.value.trim()

        if (value === '') {
            return members.value
        }

        return members.value.filter(member => member.name.includes(value))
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

### 상태 변화를 감지하는 watch()
- 특정 반응형 상태의 변경을 감지하여 추가 작업을 실행할 때 사용한다.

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

- `keyword`가 변경되면 콜백 함수가 실행되며 `newValue`는 변경 후 값, `oldValue`는 변경 전 값을 의미한다.
- 주로 상태 변경에 따른 API 호출, 로그 출력, 데이터 저장 등에 사용한다.

#### computed()와 watch()의 차이

| 구분 | computed() | watch() |
|---|---|---|
| 목적 | 기존 상태를 기반으로 새로운 값 계산 | 상태 변경에 따른 추가 작업 실행 |
| 사용 예시 | 전체 회원 수, 회원 검색 결과 | API 호출, 로그 출력, 데이터 저장 |

---
---
<br><br>

# 03. 회원 목록과 CRUD

- 02단계에서 작성한 회원 입력 Form을 회원 Array와 연결한다.
- 회원 등록, 조회, 수정, 삭제 및 이름 검색 기능을 구현한다.
- 회원 정보를 Browser 메모리에서 관리하며 아직 Server나 Database를 사용하지 않는다.
- `src/App.vue`의 기존 내용을 교체한다.
- `index.html`과 `src/main.js`는 기존 코드를 유지한다.
- 02단계의 입력 내용 미리보기 영역을 회원 목록과 이름 검색 영역으로 교체한다.

### 1. 상태 작성

- `ref()`를 사용하여 회원 목록, 회원 번호, 수정 상태, 검색어, 안내 메시지를 관리한다.
- `reactive()`를 사용하여 등록과 수정 Form의 입력값을 관리한다.

| 상태 | 초기값 | 역할 |
|---|---|---|
| members | 홍길동, 김철수 | 전체 회원 Array |
| nextId | `3` | 새 회원에게 부여할 번호 |
| editingId | `null` | 수정 중인 회원 번호, null이면 등록 상태 |
| keyword | `''` | 이름 검색어 |
| statusMessage | 회원 정보를 입력하세요. | 상태 안내 메시지 |
| member.name | `''` | 회원 이름 |
| member.age | `null` | 나이 |
| member.gender | 남성 | 성별 |
| member.region | 대구 | 지역 |

- `nextId`는 직접 선언한 변수이다.
    - 기존 회원 번호가 1과 2이므로 3부터 시작한다.
    - 회원을 등록할 때마다 1씩 증가시킨다.

### 2. 계산된 상태 작성

- `computed()`를 이용하여 전체 회원 수와 검색 결과를 계산한다.
- `memberCount`
    - `members.value.length`를 이용하여 전체 회원 수를 계산한다.
    - 검색어와 관계없이 전체 회원 수를 표시한다.
- `filteredMembers`
    - 검색어가 비어 있으면 전체 회원을 반환한다.
    - 검색어가 있으면 `filter()`와 `includes()`를 이용하여 이름에 검색어가 포함된 회원만 반환한다.
    - 원본 `members`를 직접 변경하지 않는다.

### 3. watch() 동작 확인

- `watch()`를 이용하여 검색어 상태인 `keyword`의 변경을 감지한다.
- 검색어가 변경되면 이전 값과 변경된 값을 Console에 출력한다.
- 실제 회원 검색 결과는 `computed()`에서 계산한다.

### 4. Form 초기화

- `resetForm()`
    - 회원 입력값을 초기값으로 변경한다.
    - `editingId.value`를 `null`로 변경하여 등록 상태로 전환한다.
- `cancelEdit()`
    - 수정 취소 Button을 누르면 실행한다.
    - `resetForm()`을 실행하고 안내 메시지도 초기값으로 변경한다.

### 5. 회원 등록

- `createMember()`
    - 입력한 회원 정보와 `nextId.value`를 이용하여 새로운 회원 객체를 생성한다.
    - `push()`를 이용하여 `members` Array의 마지막에 추가한다.
    - `nextId.value`를 1 증가시킨다.
    - 등록 완료 메시지를 출력하고 Form을 초기화한다.

### 6. 회원 수정 시작

- `startEdit(target)`
    - 회원 목록에서 수정 Button을 누르면 선택한 회원 객체를 전달받는다.
    - 선택한 회원 번호를 `editingId.value`에 저장한다.
    - 선택한 회원 정보를 Form의 입력 상태인 `member`에 복사한다.
    - 수정 완료 전까지 원본 회원 정보가 변경되지 않도록 한다.

### 7. 회원 수정

- `updateMember()`
    - `find()`를 이용하여 `editingId.value`와 회원 번호가 일치하는 회원 객체를 찾는다.
    - 기존 회원 객체의 Property를 Form 입력값으로 변경한다.
    - 수정 완료 메시지를 출력하고 Form을 초기화한다.

### 8. 등록과 수정 Submit 구분

- `submitMember()`
    - 회원 이름과 나이 입력 여부를 확인한다.
    - `editingId.value`에 따라 등록과 수정을 구분한다.

| 조건 | 실행 함수 | 동작 |
|---|---|---|
| `editingId.value === null` | `createMember()` | 회원 등록 |
| `editingId.value !== null` | `updateMember()` | 회원 수정 |

### 9. 회원 삭제

- `removeMember(id)`
    - 삭제 Button을 누르면 선택한 회원 번호를 전달받는다.
    - `confirm()`을 이용하여 삭제 여부를 확인한다.
    - 취소를 선택하면 함수를 종료한다.
    - `filter()`를 이용하여 삭제할 회원을 제외한 새로운 Array로 `members.value`를 교체한다.
    - 현재 수정 중인 회원을 삭제했다면 Form을 초기화한다.

### 10. Template 작성

- `editingId`에 따라 회원 등록과 회원 수정 제목을 변경한다.
- `editingId`에 따라 Submit Button의 문구를 변경한다.
- `v-if`를 이용하여 수정 상태에서만 수정 취소 Button을 표시한다.
- `v-model`을 이용하여 검색 Input과 `keyword`를 연결한다.
- `v-if`, `v-else-if`, `v-else`를 이용하여 회원 목록과 안내 메시지를 조건부 렌더링한다.
- `v-for`를 이용하여 `filteredMembers`를 반복하고 회원 번호를 `:key`로 사용한다.
- 수정 Button에는 회원 객체를 전달하고 삭제 Button에는 회원 번호를 전달한다.
- `v-for`에서 사용하는 `member`는 현재 반복 중인 회원 객체이며 Form에서 사용하는 `member`와는 별개의 변수이다.

<details>
<summary>src/App.vue 전체 코드</summary>

```html
<script setup>
import { computed, reactive, ref, watch } from 'vue'

// 1. 상태 작성

// 여러 회원 정보를 관리하는 배열
const members = ref([
    { id: 1, name: '홍길동', age: 28, gender: '남성', region: '대구' },
    { id: 2, name: '김철수', age: 31, gender: '남성', region: '대전' }
])

const nextId = ref(3)       // 새 회원에게 부여할 번호
const editingId = ref(null) // 수정 중인 회원 번호, null이면 등록 상태
const keyword = ref('')     // 검색어
const statusMessage = ref('회원 정보를 입력하세요.') // 상태 안내 메시지

// 등록과 수정 Form에서 사용하는 입력 상태
const member = reactive({
    name: '',
    age: null,
    gender: '남성', // 성별 기본값
    region: '대구'  // 지역 기본값
})

// 2. 계산된 상태 작성

// 전체 회원 수 계산
const memberCount = computed(() => members.value.length)

// 원본 members를 변경하지 않고 검색 결과 계산
const filteredMembers = computed(() => {
    const value = keyword.value.trim() // 검색어 앞뒤 공백 제거

    // 검색어가 비어 있으면 전체 회원 반환
    if (value === '') {
        return members.value
    }

    // 이름에 검색어가 포함된 회원만 새로운 배열로 반환
    return members.value.filter(member => member.name.includes(value))
})

// 3. watch() 동작 확인

// 검색어가 변경되면 콜백 함수 실행
watch(keyword, (newValue, oldValue) => {
    console.log(`검색어 변경: ${oldValue} → ${newValue}`)
})

// 4. Form 초기화

function resetForm() {
    member.name = ''
    member.age = null
    member.gender = '남성'
    member.region = '대구'
    editingId.value = null // 등록 상태로 전환
}

// 회원 수정 취소
function cancelEdit() {
    resetForm()
    statusMessage.value = '회원 정보를 입력하세요.'
}

// 5. 회원 등록

function createMember() {
    // 입력한 회원 정보를 새로운 객체로 만들어 배열 마지막에 추가
    members.value.push({
        id: nextId.value,
        name: member.name,
        age: member.age,
        gender: member.gender,
        region: member.region
    })

    nextId.value += 1 // 다음 회원에게 부여할 번호 증가

    statusMessage.value = '회원이 등록되었습니다.'

    resetForm() // 등록 후 Form 초기화
}

// 6. 회원 수정 시작

function startEdit(target) {
    editingId.value = target.id // 수정할 회원 번호 저장

    // 선택한 회원 정보를 Form 입력 상태에 복사
    member.name = target.name
    member.age = target.age
    member.gender = target.gender
    member.region = target.region

    statusMessage.value = `${target.name} 회원 정보를 수정합니다.`
}

// 7. 회원 수정

function updateMember() {
    // 수정 중인 회원 번호와 일치하는 회원 객체 검색
    const target = members.value.find(member => member.id === editingId.value)

    // 해당 회원이 존재하지 않으면 함수 종료
    if (!target) {
        return
    }

    // 기존 회원 객체의 값을 Form 입력값으로 변경
    target.name = member.name
    target.age = member.age
    target.gender = member.gender
    target.region = member.region

    statusMessage.value = '회원 정보가 수정되었습니다.'

    resetForm() // 수정 후 Form 초기화
}

// 8. 등록과 수정 Submit 구분

function submitMember() {
    // 회원 이름과 나이 입력 여부 확인
    if (member.name === '' || member.age === null || member.age === '') {
        statusMessage.value = '회원 이름과 나이를 입력하세요.'
        return
    }

    // 수정 중인 회원 번호가 없으면 회원 등록
    if (editingId.value === null) {
        createMember()
        return
    }

    // 수정 중인 회원 번호가 있으면 회원 수정
    updateMember()
}

// 9. 회원 삭제

function removeMember(id) {
    // 삭제 확인창에서 취소를 선택하면 함수 종료
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    // 삭제할 회원을 제외한 새로운 배열을 members에 재할당
    members.value = members.value.filter(member => member.id !== id)

    // 현재 수정 중인 회원을 삭제했다면 Form 초기화
    if (editingId.value === id) {
        resetForm()
    }

    statusMessage.value = '회원이 삭제되었습니다.'
}
</script>

<template>
    <header>
        <h1>회원 관리 프로그램</h1>
    </header>

    <main>
        <!-- 회원 등록 및 수정 Form -->
        <section aria-labelledby="member-form-title">
            <!-- editingId에 따라 제목 변경 -->
            <h2 id="member-form-title">
                {{ editingId === null ? '회원 등록' : '회원 수정' }}
            </h2>

            <!-- Form의 기본 Submit 동작을 막고 submitMember 함수 실행 -->
            <form @submit.prevent="submitMember">
                <fieldset>
                    <legend>회원 정보</legend>

                    <!-- 회원 이름 입력 및 앞뒤 공백 제거 -->
                    <p>
                        <label for="member-name">회원 이름</label>
                        <input id="member-name" v-model.trim="member.name" type="text" required>
                    </p>

                    <!-- 나이 입력 및 숫자 타입 변환 -->
                    <p>
                        <label for="member-age">나이</label>
                        <input id="member-age" v-model.number="member.age" type="number" required>
                    </p>

                    <!-- 성별 선택 -->
                    <p>
                        <label for="member-gender">성별</label>
                        <select id="member-gender" v-model="member.gender">
                            <option value="남성">남성</option>
                            <option value="여성">여성</option>
                        </select>
                    </p>

                    <!-- 지역 선택 -->
                    <p>
                        <label for="member-region">지역</label>
                        <select id="member-region" v-model="member.region">
                            <option value="서울">서울</option>
                            <option value="대구">대구</option>
                            <option value="대전">대전</option>
                        </select>
                    </p>
                </fieldset>

                <!-- editingId에 따라 Button 문구 변경 -->
                <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
                    {{ editingId === null ? '등록' : '수정' }}
                </button>

                <!-- 수정 상태에서만 수정 취소 Button 렌더링 -->
                <button v-if="editingId !== null" type="button" @click="cancelEdit">수정 취소</button>
            </form>

            <!-- 상태 안내 메시지 출력 -->
            <p>{{ statusMessage }}</p>
        </section>

        <!-- 회원 목록 및 검색 -->
        <section aria-labelledby="member-list-title">
            <h2 id="member-list-title">회원 목록</h2>

            <!-- computed()로 계산한 전체 회원 수 출력 -->
            <p>전체 회원: {{ memberCount }}명</p>

            <!-- 검색어와 keyword 상태의 양방향 바인딩 -->
            <p>
                <label for="member-search">이름 검색</label>
                <input id="member-search" v-model="keyword" type="search">
            </p>

            <!-- 등록된 회원이 없는 경우와 검색 결과가 없는 경우를 구분 -->
            <p v-if="members.length === 0">등록된 회원이 없습니다.</p>
            <p v-else-if="filteredMembers.length === 0">검색 결과가 없습니다.</p>

            <!-- 검색 결과가 있으면 회원 목록 렌더링 -->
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
                    <!-- 검색 결과를 반복하며 회원 번호를 고유 식별자로 사용 -->
                    <tr v-for="member in filteredMembers" :key="member.id">
                        <td>{{ member.id }}</td>
                        <td>{{ member.name }}</td>
                        <td>{{ member.age }}</td>
                        <td>{{ member.gender }}</td>
                        <td>{{ member.region }}</td>
                        <td>
                            <!-- 선택한 회원 객체를 전달 -->
                            <button type="button" @click="startEdit(member)">수정</button>

                            <!-- 선택한 회원 번호를 전달 -->
                            <button type="button" @click="removeMember(member.id)">삭제</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
    </main>
</template>

<style scoped></style>
```

</details>

### 11. CRUD 상태 변경

| 구분 | 함수 및 상태 | 처리 방법 |
|---|---|---|
| Create | `createMember()` | `push()`를 이용하여 members Array에 새로운 회원 Object 추가 |
| Read | `filteredMembers` | 검색 결과를 `v-for`로 출력 |
| Update | `updateMember()` | `find()`로 회원 Object를 찾아 Property 변경 |
| Delete | `removeMember(id)` | `filter()` 결과로 members Array 교체 |

### 12. 코드에서 사용한 Vue 문법 확인

| Vue 문법 | 적용 대상 및 역할 |
|---|---|
| `ref()` | 회원 목록, 회원 번호, 검색어 등 반응형 상태 관리 |
| `reactive()` | 회원 입력 객체 관리 |
| `computed()` | 전체 회원 수 및 검색 결과 계산 |
| `watch()` | 검색어 변경 감지 및 로그 출력 |
| `{{ }}` | 상태와 계산 결과를 화면에 출력 |
| `v-model` | Form 입력값 및 검색어와 상태 연결 |
| `v-model.trim` | 회원 이름의 앞뒤 공백 제거 |
| `v-model.number` | 나이 입력값을 숫자로 변환 |
| `:disabled` | 입력 상태에 따라 Button 활성화 여부 변경 |
| `v-if` | 수정 취소 Button 및 안내 메시지 조건부 렌더링 |
| `v-else-if` | 검색 결과가 없는 경우 안내 메시지 출력 |
| `v-else` | 회원 목록 Table 렌더링 |
| `v-for` | 회원 목록 반복 출력 |
| `:key` | 회원 번호를 이용하여 각 회원 구분 |
| `@submit.prevent` | 등록 및 수정 Submit Event 처리와 기본 동작 방지 |
| `@click` | 수정, 수정 취소, 삭제 Button Event 처리 |

### 13. 실행 결과 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- 초기 회원 목록에 홍길동과 김철수가 표시된다.
- 전체 회원 수가 2명으로 표시된다.
- 회원 이름이나 나이가 비어 있으면 등록 Button이 비활성화된다.
- 이영희, 25세, 여성, 서울로 등록하면 3번 회원이 추가되고 전체 회원 수가 3명으로 변경된다.
- 회원 등록 후 Form이 초기화되고 성별은 남성, 지역은 대구로 돌아간다.
- 이름 검색에 이영희를 입력하면 해당 회원만 표시되고 전체 회원 수는 3명으로 유지된다.
- 검색어를 변경하면 브라우저 개발자 도구의 Console에 변경 전후 검색어가 출력된다.
- 일치하는 회원이 없으면 검색 결과가 없습니다. 메시지가 표시된다.
- 검색어를 지우면 전체 회원 목록이 다시 표시된다.
- 수정 Button을 누르면 선택한 회원 정보가 Form에 표시된다.
- 입력값을 변경한 후 수정 취소 Button을 누르면 기존 회원 정보가 유지된다.
- 수정 완료 시 해당 회원 정보가 변경되고 등록 상태로 돌아간다.
- 삭제 확인창에서 취소를 선택하면 해당 회원이 유지된다.
- 삭제 확인창에서 확인을 선택하면 해당 회원이 삭제되고 전체 회원 수가 감소한다.
- 수정 중인 회원을 삭제하면 Form이 초기화된다.
- 모든 회원을 삭제하면 등록된 회원이 없습니다. 메시지가 표시된다.
- Page를 새로고침하면 Browser 메모리에서 변경한 데이터가 사라지고 초기 회원 목록으로 돌아간다.
- 브라우저 개발자 도구의 Console에 오류가 발생하지 않는다.