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