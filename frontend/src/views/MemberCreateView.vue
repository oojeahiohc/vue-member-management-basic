<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

import MemberForm from '../components/MemberForm.vue'
import { createMember } from '../api/memberApi'

const router = useRouter()

const saving = ref(false)
const errorMessage = ref('')

// 폼으로 받은 값을 등록하고 목록으로 돌아간다.
async function saveMember(form) {
    // 중복 등록 방지
    if (saving.value) {
        return
    }

    saving.value = true
    errorMessage.value = ''

    try {
        await createMember(form)
        router.push('/members')
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원을 등록하지 못했습니다.'
    } finally {
        saving.value = false
    }
}
</script>

<template>
    <section aria-labelledby="member-create-title">
        <h2 id="member-create-title">회원 등록</h2>

        <MemberForm submit-text="등록" @submit="saveMember" />

        <p v-if="saving">저장 중입니다.</p>

        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </section>
</template>