# 03. 조건·반복 렌더링과 상태 처리
### 조건부 렌더링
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

### 반복 렌더링과 v-for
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
#### Array 변경과 화면 갱신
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

### 계산된 상태와 computed()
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

### 상태 변화를 감지하는 watch()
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

# 03. 회원 목록과 CRUD [App.vue](../frontend/src/App.vue)
- 회원 입력 Form을 회원 Array와 연결
- 아직 Server나 Database를 사용하지 않는다.
```html
<script setup>
import { computed, reactive, ref, watch } from 'vue'

// 1. 상태 작성

// 여러 회원 정보를 관리하는 배열
const members = ref([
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
const memberCount = computed(() => {
    return members.value.length
})

// 원본 members를 변경하지 않고 검색 결과 계산
const filteredMembers = computed(() => {
    const value = keyword.value.trim() // 검색어 앞뒤 공백 제거

    // 검색어가 비어 있으면 전체 회원 반환
    if (value === '') {
        return members.value
    }

    // 이름에 검색어가 포함된 회원만 새로운 배열로 반환
    return members.value.filter(
        member => member.name.includes(value)
    )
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
    const target = members.value.find(
        member => member.id === editingId.value
    )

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
    members.value = members.value.filter(
        member => member.id !== id
    )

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
                        <input
                            id="member-name"
                            v-model.trim="member.name"
                            type="text"
                            required
                        >
                    </p>
                    <!-- 나이 입력 및 숫자 타입 변환 -->
                    <p>
                        <label for="member-age">나이</label>
                        <input
                            id="member-age"
                            v-model.number="member.age"
                            type="number"
                            required
                        >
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
                <button type="submit">
                    {{ editingId === null ? '등록' : '수정' }}
                </button>
                <!-- 수정 상태에서만 수정 취소 Button 렌더링 -->
                <button v-if="editingId !== null" type="button" @click="cancelEdit">
                    수정 취소
                </button>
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
            <!-- 검색 결과가 없으면 안내 메시지 출력 -->
            <p v-if="filteredMembers.length === 0">
                검색 결과가 없습니다.
            </p>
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
                            <button type="button" @click="startEdit(member)">
                                수정
                            </button>
                            <!-- 선택한 회원 번호를 전달 -->
                            <button type="button" @click="removeMember(member.id)">
                                삭제
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
    </main>
</template>
```
- CRUD 상태 변경
    ```text
    Create  members Array에 Object 추가
    Read    members 또는 filteredMembers를 v-for로 출력
    Update  선택한 회원 Object의 Property 변경
    Delete  filter() 결과로 members Array 교체
    ```