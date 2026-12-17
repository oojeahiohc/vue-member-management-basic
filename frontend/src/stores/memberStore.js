import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

import { deleteMember, getMembers } from '../api/memberApi'

// 여러 화면이 공유할 회원 목록과 액션을 정의한다.
export const useMemberStore =
    defineStore('member', () => {
        const members = ref([])
        const loading = ref(false)
        const errorMessage = ref('')

        const memberCount = computed(() => {
            return members.value.length
        })

        async function loadMembers() {
            loading.value = true
            errorMessage.value = ''

            try {
                const response = await getMembers()
                members.value = response.data
            } catch (error) {
                console.error(error)
                errorMessage.value = '회원 목록을 불러오지 못했습니다.'
            } finally {
                loading.value = false
            }
        }

        async function removeMember(id) {
            await deleteMember(id)
            await loadMembers()
        }

        return {
            members,
            memberCount,
            loading,
            errorMessage,
            loadMembers,
            removeMember
        }
    })