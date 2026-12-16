# 06. REST API
- 모든 API 함수에서 Server 주소를 반복하지 않도록 Axios 인스턴스를 만든다.
    - [http.js](../src/api/http.js)
    ```javascript
    // 공통 API 주소로 Axios 인스턴스를 만든다.
    import axios from 'axios'

    // axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스를 만들 수 있다.
    const http = axios.create({
        baseURL: import.meta.env.VITE_API_BASE_URL
    })

    export default http
    ```
- Vite Environment Variable
    - [.env](../.env)
    ```text
    VITE_API_BASE_URL=서버 주소
    ```
- API Module 분리
    - 회원과 관련된 HTTP Request를 memberApi.js에 모은다.
    ```text
    src/
    ├── api/
    │   ├── http.js
    │   └── memberApi.js
    ├── components/
    ├── views/
    ├── router/
    ├── App.vue
    └── main.js
    ```
    - [memberApi.js](../src/api/memberApi.js)
    ```javascript
    // 회원 요청을 함수로 나눈다. 서버에서 받은 회원 번호는 member_id로 읽는다.
    import http from './http'

    export function getMembers() {
        return http.get('/members')
    }

    export function getMember(id) {
        return http.get('/members/' + id)
    }

    export function createMember(member) {
        return http.post('/members', member)
    }

    export function updateMember(id, member) {
        return http.put('/members/' + id, member)
    }

    export function deleteMember(id) {
        return http.delete('/members/' + id)
    }
    ```
    - View에서는 Axios를 직접 호출하지 않고 회원 기능 이름으로 정의한 API 함수를 사용한다.
- Loading, Error, Empty 상태
    - HTTP Request의 진행 상태와 처리 결과에 따라 구분할 화면 상태
    ```text
    Loading  Request 처리 중
    Error    Request 실패
    Empty    Request 성공, Data 없음
    ```
    - [MemberListView.vue](../src/views/MemberListView.vue)
    ```html
    <script setup>
    import { onMounted, ref } from 'vue'

    // 1. 회원 목록 조회 및 삭제 API 함수 불러오기
    import { deleteMember, getMembers } from '../api/memberApi'

    // 2. 회원 목록, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
    const members = ref([])
    const loading = ref(false)
    const errorMessage = ref('')

    // 3. 회원 목록 조회 함수 작성
    async function loadMembers() {
        loading.value = true    // 로딩 시작
        errorMessage.value = '' // 기존 오류 메시지 초기화

        try {
            // 회원 목록 조회 API 호출 및 응답 대기
            const response = await getMembers()

            // 서버에서 응답받은 회원 목록을 상태에 저장
            members.value = response.data
        } catch (error) {
            // 요청 실패 시 오류 출력 및 안내 메시지 설정
            console.error(error)
            errorMessage.value = '회원 목록을 불러오지 못했습니다.'
        } finally {
            // 요청 성공 여부와 관계없이 로딩 종료
            loading.value = false
        }
    }

    // 4. Component가 Mount되면 회원 목록 조회 함수 실행
    onMounted(loadMembers)

    // 6. 회원 삭제 함수 작성
    async function removeMember(id) {
        // 삭제 확인창에서 취소를 선택하면 함수 종료
        if (!confirm('삭제하시겠습니까?')) {
            return
        }

        try {
            await deleteMember(id) // 회원 삭제 API 호출
            await loadMembers()    // 삭제 완료 후 최신 회원 목록 조회
        } catch (error) {
            console.error(error)
            errorMessage.value = '회원을 삭제하지 못했습니다.'
        }
    }
    </script>

    <template>
        <section aria-labelledby="member-list-title">
            <h2 id="member-list-title">회원 목록</h2>

            <!-- 5. 로딩, 오류, 빈 목록, 조회 결과 순으로 조건부 렌더링 -->
            <p v-if="loading">회원 목록을 불러오는 중입니다.</p>
            <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>
            <p v-else-if="members.length === 0">등록된 회원이 없습니다.</p>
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
                    <!-- 서버에서 응답받은 회원 목록 반복 출력 -->
                    <tr v-for="member in members" :key="member.member_id">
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

                            <!-- 7. 삭제 버튼과 회원 삭제 함수 연결 -->
                            <button type="button" @click="removeMember(member.member_id)">삭제</button>
                        </td>
                    </tr>
                </tbody>
            </table>
        </section>
    </template>
    ```
    - 아직 Backend가 만들어지지 않았기 때문에 Request는 실패한다.
- 상세 화면 API 구조
    - Route Parameter를 이용해 한 명의 회원을 조회한다.
    - [MemberDetailView.vue](../src/views/MemberDetailView.vue)
    ```html
    <script setup>
    import { onMounted, ref } from 'vue'

    // 1. 현재 Route 정보와 회원 상세 조회 API 함수 불러오기
    import { useRoute } from 'vue-router'
    import { getMember } from '../api/memberApi'

    // 2. 현재 Route 정보 가져오기
    const route = useRoute()

    // 3. 회원 정보, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
    const member = ref(null)
    const loading = ref(false)
    const errorMessage = ref('')

    // 4. 회원 상세 조회 함수 작성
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
        <article>
            <h2>회원 상세</h2>

            <!-- 6. 로딩, 오류, 조회 결과 순으로 조건부 렌더링 -->
            <p v-if="loading">회원 정보를 불러오는 중입니다.</p>
            <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

            <dl v-else-if="member">
                <dt>번호</dt>
                <dd>{{ member.member_id }}</dd>

                <dt>이름</dt>
                <dd>{{ member.name }}</dd>

                <dt>나이</dt>
                <dd>{{ member.age }}</dd>

                <dt>성별</dt>
                <dd>{{ member.gender }}</dd>

                <dt>지역</dt>
                <dd>{{ member.region }}</dd>
            </dl>
        </article>
    </template>
    ```
- `npm run dev` 실행 확인