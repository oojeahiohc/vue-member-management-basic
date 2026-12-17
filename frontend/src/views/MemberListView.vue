<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'

// 목록은 Store에서 읽고 검색어는 화면에서 관리한다.
const store = useMemberStore()

// Store의 회원 목록, 로딩 상태, 오류 메시지를 반응성을 유지하면서 가져오기
const { members, loading, errorMessage } = storeToRefs(store)

// 검색어는 현재 화면에서만 사용하는 Local State로 관리
const keyword = ref('')
const deleteErrorMessage = ref('') // 삭제 오류 메시지

// 검색은 이미 받아 온 목록에서 computed()로 처리
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    if (value === '') {
        return members.value
    }

    return members.value.filter(member => member.name.includes(value))
})

// 삭제는 Store에 요청하고 결과를 같은 목록에 반영한다.
async function removeMember(id) {
    // 삭제 확인창에서 취소를 선택하면 함수 종료
    if (!confirm('삭제하시겠습니까?')) {
        return
    }

    deleteErrorMessage.value = '' // 기존 삭제 오류 메시지 초기화

    try {
        // Store의 회원 삭제 Action 실행 및 최신 회원 목록 조회
        await store.removeMember(id)
    } catch (error) {
        console.error(error)
        deleteErrorMessage.value = '회원을 삭제하지 못했습니다.'
    }
}

// Component가 Mount되면 Store의 회원 목록 조회 Action 실행
onMounted(store.loadMembers)
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>

        <!-- 삭제 실패 시 회원 목록을 유지하면서 오류 메시지 출력 -->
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

                        <!-- 삭제 버튼과 회원 삭제 함수 연결 -->
                        <button type="button" @click="removeMember(member.member_id)">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>
    </section>
</template>