<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import MemberForm from '../components/MemberForm.vue'
import { getMember, updateMember } from '../api/memberApi'

const route = useRoute()
const router = useRouter()

const member = ref(null)
const loading = ref(false)
const saving = ref(false)
const errorMessage = ref('')

// 기존 정보를 조회해 수정 폼을 채운다.
async function loadMember() {
    loading.value = true
    errorMessage.value = ''

    try {
        const response = await getMember(route.params.id)

        member.value = response.data
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 불러오지 못했습니다.'
    } finally {
        loading.value = false
    }
}

// 변경한 값을 같은 회원 번호로 저장한다.
async function saveMember(form) {
    // 중복 수정 요청 방지
    if (saving.value) {
        return
    }

    saving.value = true
    errorMessage.value = ''

    try {
        await updateMember(route.params.id, form)

        router.push('/members/' + route.params.id)
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 수정하지 못했습니다.'
    } finally {
        saving.value = false
    }
}

onMounted(loadMember)
</script>

<template>
    <section aria-labelledby="member-edit-title">
        <h2 id="member-edit-title">회원 수정</h2>
        <p v-if="loading">회원 정보를 불러오는 중입니다.</p>
        <MemberForm v-else-if="member" :member="member" submit-text="수정" @submit="saveMember" />
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
        <p v-if="saving">저장 중입니다.</p>
    </section>
</template>