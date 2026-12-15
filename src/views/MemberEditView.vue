<script setup>
import { useRoute } from 'vue-router'
import MemberForm from '../components/MemberForm.vue'

const route = useRoute()
</script>

<template>
    <section>
        <h2>회원 수정</h2>
        <p>수정할 회원 번호: {{ route.params.id }}</p>

        <MemberForm />
    </section>
</template>