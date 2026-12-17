<script setup>
import { computed, onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useMemberStore } from '../stores/memberStore'
import BasePanel from '../components/BasePanel.vue'
import ConfirmModal from '../components/ConfirmModal.vue'

// 목록은 Store에서 읽고 검색어는 화면에서 관리한다.
const store = useMemberStore()
const { members, memberCount, loading, errorMessage } = storeToRefs(store)
const keyword = ref('')
const deleteErrorMessage = ref('')

// 삭제 대상을 선택하면 Modal을 표시한다.
const deleteTarget = ref(null)
const deleting = ref(false)

// 검색은 이미 받아 온 목록에서 computed()로 처리한다.
const filteredMembers = computed(() => {
    const value = keyword.value.trim()

    if (value === '') {
        return members.value
    }

    return members.value.filter(member => member.name.includes(value))
})

// 삭제를 확정하면 Modal을 닫고 선택한 회원 번호로 삭제한다.
async function removeMember() {
    if (!deleteTarget.value || deleting.value) {
        return
    }

    const id = deleteTarget.value.member_id
    deleteTarget.value = null
    deleteErrorMessage.value = ''
    deleting.value = true

    try {
        // Store에서 삭제 후 최신 회원 목록을 다시 조회한다.
        await store.removeMember(id)
    } catch (error) {
        console.error(error)
        deleteErrorMessage.value = '회원을 삭제하지 못했습니다.'
    } finally {
        deleting.value = false
    }
}

onMounted(store.loadMembers)
</script>

<template>
    <BasePanel aria-labelledby="member-list-title">
        <template #header>
            <h2 id="member-list-title">회원 목록</h2>
        </template>

        <p>
            <label for="member-search">이름 검색</label>
            <input id="member-search" v-model="keyword" type="search">
        </p>

        <!-- 삭제 실패 시 기존 목록을 유지한다. -->
        <p v-if="deleteErrorMessage" role="alert">{{ deleteErrorMessage }}</p>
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
                <tr v-for="member in filteredMembers" :key="member.member_id">
                    <td>{{ member.member_id }}</td>
                    <td>
                        <RouterLink :to="'/members/' + member.member_id">{{ member.name }}</RouterLink>
                    </td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.gender }}</td>
                    <td>{{ member.region }}</td>
                    <td>
                        <RouterLink :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>
                        <button type="button" :disabled="deleting" @click="deleteTarget = member">삭제</button>
                    </td>
                </tr>
            </tbody>
        </table>

        <template #footer>
            <p v-if="!loading && !errorMessage">전체 회원 {{ memberCount }}명</p>
        </template>
    </BasePanel>

    <!-- 취소하면 선택만 해제하고, 확인하면 삭제 함수를 실행한다. -->
    <ConfirmModal
        v-if="deleteTarget"
        :member-name="deleteTarget.name"
        @cancel="deleteTarget = null"
        @confirm="removeMember"
    />
</template>