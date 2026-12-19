<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import { login } from '../api/authApi'
import { useAuthStore } from '../stores/authStore'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const form = reactive({
    username: '',
    password: ''
})

const errorMessage = ref('')

// 로그인에 성공하면 원래 요청한 화면이나 회원 목록으로 이동한다.
async function submitLogin() {
    const body = new URLSearchParams()

    body.set('username', form.username)
    body.set('password', form.password)

    try {
        const response = await login(body)

        authStore.setToken(
            response.data.access_token
        )

        const path = route.query.redirect
        const valid = typeof path === 'string' && /^\/members(?:\/new|\/\d+(?:\/edit)?)?$/.test(path)
        await router.replace(valid ? path : '/members')
    } catch {
        errorMessage.value = '로그인하지 못했습니다.'
    }
}
</script>

<template>
    <!-- 제출 시 입력값을 로그인 함수에 전달한다. -->
    <form @submit.prevent="submitLogin">
        <label for="username">아이디</label>
        <input id="username" v-model="form.username" autocomplete="username" required>
        <label for="password">비밀번호</label>
        <input id="password" v-model="form.password" type="password" autocomplete="current-password" required>
        <button type="submit">로그인</button>
        <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    </form>
</template>