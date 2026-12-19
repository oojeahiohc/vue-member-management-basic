// src/stores/authStore.js
import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

// 로그인 상태와 토큰 저장·삭제를 한곳에서 관리한다.
export const useAuthStore =
    defineStore('auth', () => {
        const accessToken = ref(
            sessionStorage.getItem(
                'accessToken'
            ) ?? ''
        )

        const isAuthenticated = computed(() => {
            return accessToken.value !== ''
        })

        function setToken(token) {
            accessToken.value = token

            sessionStorage.setItem(
                'accessToken',
                token
            )
        }

        function logout() {
            accessToken.value = ''
            sessionStorage.removeItem(
                'accessToken'
            )
        }

        return {
            accessToken,
            isAuthenticated,
            setToken,
            logout
        }
    })