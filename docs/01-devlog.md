# 01. 프로그램 시작 화면 [App.vue](../src/App.vue)
1. App.vue에 기본 예제 Component를 import하는 코드와 예제 Template가 있다면 제거
2. 사용하지 않는 src/components의 예제 Component와 src/assets의 예제 Resource가 있다면 삭제
3. `<template>` 에 Semantic HTML 구조만 작성
    ```html
    <template>
        <header>
            <h1>회원 관리 프로그램</h1>
            <nav aria-label="주요 메뉴">
                <ul>
                    <li><a href="#member-list">회원 목록</a></li>
                    <li><a href="#member-form">회원 등록</a></li>
                </ul>
            </nav>
        </header>
        <main>
            <section id="member-list">
                <h2>회원 목록</h2>
                <p>등록된 회원을 표시할 영역입니다.</p>
            </section>
            <section id="member-form">
                <h2>회원 등록</h2>
                <p>회원 등록 Form을 작성할 영역입니다.</p>
            </section>
        </main>
        <footer>
            <p>Member Management</p>
        </footer>
    </template>
    ```
4. `npm run dev` 실행 확인
<br><br>

# 02. 회원 입력 Form과 반응형 상태 [App.vue](../src/App.vue)
- 사용자의 입력을 상태에 저장하고, Event에 따라 상태를 변경하며, 현재 입력값을 화면에서 확인하는 것까지 구현
1. 상태와 함수 작성 및 Template 작성
    ```html
    <script setup>
    import { reactive, ref } from 'vue'

    const statusMessage = ref('회원 정보를 입력하세요.')

    const member = reactive({
        name: '',
        age: null,
        gender: '남성',
        region: '대구'
    })

    function submitMember() {
        statusMessage.value = `${member.name} 회원 정보를 확인했습니다.`
    }

    function resetForm() {
        member.name = ''
        member.age = null
        member.gender = '남성'
        member.region = '대구'

        statusMessage.value = '회원 정보를 입력하세요.'
    }
    </script>

    <template>
        <header>
            <h1>회원 관리 프로그램</h1>
        </header>

        <main>
            <section aria-labelledby="member-form-title">
                <h2 id="member-form-title">회원 등록</h2>
                <form @submit.prevent="submitMember">
                    <fieldset>
                        <legend>회원 정보</legend>
                        <p>
                            <label for="member-name">회원 이름</label>
                            <input id="member-name" v-model.trim="member.name" type="text" required>
                        </p>
                        <p>
                            <label for="member-age">나이</label>
                            <input id="member-age" v-model.number="member.age" type="number" required>
                        </p>

                        <p>
                            <label for="member-gender">성별</label>
                            <select id="member-gender" v-model="member.gender">
                                <option value="남성">남성</option>
                                <option value="여성">여성</option>
                            </select>
                        </p>

                        <p>
                            <label for="member-region">지역</label>
                            <select id="member-region" v-model="member.region">
                                <option value="서울">서울</option>
                                <option value="대구">대구</option>
                                <option value="대전">대전</option>
                            </select>
                        </p>
                    </fieldset>

                    <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
                        입력 확인
                    </button>
                    <button type="button" @click="resetForm">초기화</button>
                </form>
                <p>{{ statusMessage }}</p>
            </section>

            <section aria-labelledby="member-preview-title">
                <h2 id="member-preview-title">입력 내용</h2>
                <dl>
                    <dt>회원 이름</dt>
                    <dd>{{ member.name }}</dd>
                    <dt>나이</dt>
                    <dd>{{ member.age }}</dd>
                    <dt>성별</dt>
                    <dd>{{ member.gender }}</dd>
                    <dt>지역</dt>
                    <dd>{{ member.region }}</dd>
                </dl>
            </section>
        </main>
    </template>
    ```
    - 코드에서 사용한 Vue 문법 확인
        ```text
        ref()       → statusMessage
        reactive()  → member Object
        {{ }}       → 상태를 화면에 출력
        v-model / v-model.number    → Form 입력값과 상태 연결
        :disabled                   → 상태에 따라 HTML Attribute 변경
        @submit.prevent             → Submit Event 처리와 기본 동작 방지
        @click      → 초기화 Button Event 처리
        ```
2. `npm run dev` 실행 확인
<br><br>

# 03. 회원 목록과 CRUD [App.vue](../src/App.vue)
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
<br><br>

# 04. 회원 Form과 Table Component 분리
- src/components
    ```text
    src/
    ├── components/
    │   ├── MemberForm.vue
    │   └── MemberTable.vue
    └── App.vue
    ```

- [MemberTable.vue](../src/components/MemberTable.vue)
    - 부모에게서 회원 목록을 Props로 받고 수정과 삭제 동작을 Event로 전달한다.
    ```html
    <script setup>
    // 부모 컴포넌트에서 전달받을 Props 선언
    defineProps({
        members: {
            type: Array,
            required: true
        }
    })

    // 부모 컴포넌트에 전달할 이벤트 선언
    const emit = defineEmits(['edit', 'delete'])
    </script>

    <template>
        <!-- Props로 전달받은 회원 목록이 비어 있으면 안내 메시지 출력 -->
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
                <!-- Props로 전달받은 members 배열을 반복하여 출력 -->
                <tr v-for="member in members" :key="member.id">
                    <td>{{ member.id }}</td>
                    <td>{{ member.name }}</td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.gender }}</td>
                    <td>{{ member.region }}</td>
                    <td>
                        <!-- 부모에게 edit 이벤트와 선택한 회원 객체 전달 -->
                        <button type="button" @click="emit('edit', member)">수정</button>

                        <!-- 부모에게 delete 이벤트와 선택한 회원 번호 전달 -->
                        <button type="button" @click="emit('delete', member.id)">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </template>
    ```

- [MemberForm.vue](../src/components/MemberForm.vue)
    - 수정 대상 회원을 Prop으로 받는다.
    ```html
    <script setup>
    import { onMounted, reactive, ref, watch } from 'vue'

    // 부모 컴포넌트에서 전달받을 Props 선언
    const props = defineProps({
        member: {
            type: Object, // 수정할 회원 객체
            default: null // 전달받은 값이 없으면 등록 상태
        }
    })

    // 부모 컴포넌트에 전달할 이벤트 선언
    const emit = defineEmits(['submit', 'cancel'])

    // Template Ref로 회원 이름 입력 요소를 참조할 변수 선언
    const nameInput = ref(null)

    // 부모의 Props를 직접 변경하지 않도록 별도의 Form 입력 상태 관리
    const form = reactive({
        name: '',
        age: null,
        gender: '남성',
        region: '대구'
    })

    watch(
        () => props.member,
        (value) => {
            // 회원 객체가 있으면 해당 정보를 복사하고 없으면 기본값 설정
            form.name = value?.name ?? ''
            form.age = value?.age ?? null
            form.gender = value?.gender ?? '남성'
            form.region = value?.region ?? '대구'
        },
        { immediate: true } // 초기 Render 시에도 Prop값을 Form에 반영한다.
    )

    // Lifecycle Hook: 컴포넌트가 DOM에 마운트된 후 실행
    onMounted(() => {
        nameInput.value?.focus() // 회원 이름 입력창으로 포커스 이동
    })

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
    }
    </script>

    <template>
        <!-- Form의 기본 Submit 동작을 막고 submitForm 함수 실행 -->
        <form @submit.prevent="submitForm">
            <fieldset>
                <!-- Props로 전달받은 회원 객체 존재 여부에 따라 제목 변경 -->
                <legend>{{ member ? '회원 수정' : '회원 등록' }}</legend>

                <p>
                    <!-- ref="nameInput"으로 실제 DOM 요소와 변수 연결 -->
                    <label for="member-name">회원 이름</label>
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
            <button type="submit">{{ member ? '수정' : '등록' }}</button>

            <!-- 수정 상태에서만 표시하며 클릭하면 부모에게 cancel 이벤트 전달 -->
            <button v-if="member" type="button" @click="emit('cancel')">수정 취소</button>
        </form>
    </template>
    ```

- [App.vue](../src/App.vue)
    - 회원 목록과 수정 대상을 관리한다.
    ```html
    <script setup>
    import { computed, ref } from 'vue'

    import MemberForm from './components/MemberForm.vue'
    import MemberTable from './components/MemberTable.vue'

    // 회원 목록을 관리하는 반응형 상태
    const members = ref([
        { id: 1, name: '홍길동', age: 28, gender: '남성', region: '대구' },
        { id: 2, name: '김철수', age: 31, gender: '남성', region: '대전' }
    ])

    const nextId = ref(3)           // 새 회원에게 부여할 번호
    const editingMember = ref(null) // 수정 중인 회원 객체, null이면 등록 상태
    const keyword = ref('')         // 검색어

    // 검색어에 따라 자식 컴포넌트에 전달할 회원 목록 계산
    const filteredMembers = computed(() => {
        const value = keyword.value.trim()

        // 검색어가 없으면 전체 회원 반환
        if (value === '') {
            return members.value
        }

        // 이름에 검색어가 포함된 회원만 반환
        return members.value.filter(member => member.name.includes(value))
    })

    // MemberForm에서 submit 이벤트로 전달받은 회원 정보 저장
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

    // MemberTable에서 edit 이벤트로 전달받은 회원 객체 저장
    function startEdit(member) {
        editingMember.value = member
    }

    // MemberTable에서 delete 이벤트로 전달받은 회원 번호로 삭제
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
            <!-- 회원 등록 및 수정 영역 -->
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

            <!-- 회원 목록 및 검색 영역 -->
            <section aria-labelledby="member-list-title">
                <h2 id="member-list-title">회원 목록</h2>

                <p>
                    <label for="member-search">이름 검색</label>
                    <input id="member-search" v-model="keyword" type="search">
                </p>

                <!--
                    :members → 검색 결과를 Props로 전달
                    @edit → 자식의 edit 이벤트를 받아 startEdit 실행
                    @delete → 자식의 delete 이벤트를 받아 removeMember 실행
                -->
                <MemberTable
                    :members="filteredMembers"
                    @edit="startEdit"
                    @delete="removeMember"
                />
            </section>
        </main>
    </template>
    ```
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
- [index.js](../src/router/index.js)
    - Router 설정
- [main.js](../src/main.js)
    - Router 등록
    - `use(router)`를 통해 애플리케이션 전체에서 Router 기능을 사용할 수 있다.
- [App.vue](../src/App.vue)
    - 공통 화면 구조와 메뉴를 제공하고, URL에 따라 각 View를 표시하는 역할만 담당하도록 단순화한다.
- [MemberListView.vue](../src/views/MemberListView.vue)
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
- [MemberCreateView.vue](../src/views/MemberCreateView.vue)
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

- [MemberDetailView.vue](../src/views/MemberDetailView.vue)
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

- [MemberEditView.vue](../src/views/MemberEditView.vue)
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

- [NotFoundView.vue](../src/views/NotFoundView.vue)
    - 정의되지 않은 URL에 대한 404 화면