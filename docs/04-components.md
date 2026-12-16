# 04. Component와 데이터 흐름
- 기능이 늘어나면 하나의 SFC가 여러 역할을 담당하게 되므로 화면의 책임을 Component 단위로 나눌 수 있다.

### Props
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

### Component Event와 Emit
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

### Lifecycle과 Template Ref
#### Lifecycle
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

#### Template Ref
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
---
---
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

- [MemberTable.vue](../frontend/src/components/MemberTable.vue)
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

- [MemberForm.vue](../frontend/src/components/MemberForm.vue)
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

- [App.vue](../frontend/src/App.vue)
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