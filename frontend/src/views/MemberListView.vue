<script setup>
import { computed, onMounted, ref } from 'vue'
// 회원 목록 조회 및 삭제 API 함수 불러오기
import { deleteMember, getMembers } from '../api/memberApi'

// 회원 목록, 로딩 상태, 오류 메시지를 관리할 반응형 상태 선언
const members = ref([])
const loading = ref(false)
const errorMessage = ref('')

// 검색은 이미 받아 온 목록에서 computed()로 처리
const keyword = ref('')
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    if (value === '') {
        return members.value
    }

    return members.value.filter(member => member.name.includes(value))
})

// 목록을 불러오고 화면에서 검색 결과를 계산한다.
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

// 삭제 후 서버의 최신 목록을 다시 조회한다.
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

// Component가 Mount되면 회원 목록 조회 함수 실행
onMounted(loadMembers)
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>
        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>
        <!-- 로딩, 오류, 빈 목록, 조회 결과 순으로 조건부 렌더링 -->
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
                <!-- 서버에서 응답받은 회원 목록 반복 출력 -->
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

                        <!-- 삭제 버튼과 회원 삭제 함수 연결 -->
                        <button type="button" @click="removeMember(member.member_id)">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>