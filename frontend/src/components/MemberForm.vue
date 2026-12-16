<script setup>
import { reactive, watch } from 'vue'

// 등록과 수정에서 같은 입력 폼을 사용한다.
const props = defineProps({
    member: {
        type: Object,
        default: null
    },
    submitText: {
        type: String,
        default: '저장'
    }
})

const emit = defineEmits(['submit'])

// const nameInput = ref(null)

const form = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})


// 수정 대상이 바뀌면 원본을 직접 편집하지 않도록 값을 복사한다.
watch(
    () => props.member,
    (value) => {
        form.name = value?.name ?? ''
        form.age = value?.age ?? null
        form.gender = value?.gender ?? '남성'
        form.region = value?.region ?? '대구'
    },
    { immediate: true } // 초기 Render 시에도 Prop값을 Form에 반영한다.
)

/* onMounted(() => {
    nameInput.value?.focus()
}) */

function submitForm() {
    // 공백만 입력한 경우 등록 및 수정 방지
    if (form.name === '') {
        alert('회원 이름을 입력하세요.')
        // nameInput.value?.focus()
        return
    }

    emit('submit', {
        name: form.name,
        age: form.age,
        gender: form.gender,
        region: form.region
    })
}
</script>

<template>
    <form @submit.prevent="submitForm">
        <fieldset>
            <legend>
                <!-- {{ member ? '회원 수정' : '회원 등록' }} -->
                회원 정보
            </legend>

            <p>
                <label for="member-name">회원 이름</label>
                <input id="member-name" v-model.trim="form.name" type="text" required>
            </p>

            <p>
                <label for="member-age">나이</label>
                <input id="member-age" v-model.number="form.age" type="number" required>
            </p>

            <p>
                <label for="member-gender">성별</label>
                <select id="member-gender" v-model="form.gender">
                    <option value="남성">남성</option>
                    <option value="여성">여성</option>
                </select>
            </p>

            <p>
                <label for="member-region">지역</label>
                <select id="member-region" v-model="form.region">
                    <option value="서울">서울</option>
                    <option value="대구">대구</option>
                    <option value="대전">대전</option>
                </select>
            </p>
        </fieldset>

        <button type="submit">
            <!-- {{ member ? '수정' : '등록' }} -->
            {{ submitText }}
        </button>
        <!-- 
        <button v-if="member" type="button" @click="emit('cancel')">
            수정 취소
        </button> -->
    </form>
</template>