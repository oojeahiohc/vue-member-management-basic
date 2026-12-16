<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'

import { getMember } from '../api/memberApi'

const route = useRoute()

const member = ref(null)
const loading = ref(false)
const errorMessage = ref('')

// URL의 id로 회원 한 명을 조회한다.
async function loadMember() {
    loading.value = true
    errorMessage.value = ''

    try {
        const response = await getMember(
            route.params.id
        )

        member.value = response.data
    } catch (error) {
        console.error(error)
        errorMessage.value = '회원 정보를 불러오지 못했습니다.'
    } finally {
        loading.value = false
    }
}

onMounted(loadMember)
</script>

<template>
    <article>
        <h2>회원 상세</h2>

        <p v-if="loading">회원 정보를 불러오는 중입니다.</p>

        <p v-else-if="errorMessage" role="alert">{{ errorMessage }}</p>

        <dl v-else-if="member">
            <dt>번호</dt>
            <dd>{{ member.member_id }}</dd>
            <dt>회원 이름</dt>
            <dd>{{ member.name }}</dd>
            <dt>나이</dt>
            <dd>{{ member.age }}</dd>
            <dt>성별</dt>
            <dd>{{ member.gender }}</dd>
            <dt>지역</dt>
            <dd>{{ member.region }}</dd>
        </dl>

        <RouterLink v-if="member" :to="'/members/' + member.member_id + '/edit'">수정</RouterLink>

        <RouterLink to="/members">목록</RouterLink>
    </article>
</template>