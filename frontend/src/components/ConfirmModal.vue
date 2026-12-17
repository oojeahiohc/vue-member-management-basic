<script setup>
import { onMounted, ref } from 'vue'

defineProps({
    memberName: { type: String, required: true }
})

const emit = defineEmits(['confirm', 'cancel'])
const dialog = ref(null)

// 실제 dialog 요소가 준비되면 모달로 열어 배경 조작을 막는다.
onMounted(() => {
    dialog.value.showModal()
})
</script>

<template>
    <!-- 실제 DOM은 body 바로 아래에 배치한다. Esc도 취소로 처리한다. -->
    <Teleport to="body">
        <dialog ref="dialog" aria-labelledby="delete-title" @cancel.prevent="emit('cancel')">
            <h2 id="delete-title">회원 삭제</h2>
            <p>{{ memberName }} 회원을 삭제하시겠습니까?</p>
            <button type="button" autofocus @click="emit('cancel')">취소</button>
            <button type="button" @click="emit('confirm')">삭제</button>
        </dialog>
    </Teleport>
</template>