<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
    <article>
        <h2>회원 상세</h2>
        <p>회원 번호: {{ route.params.id }}</p>

        <RouterLink :to="'/members/' + route.params.id + '/edit'">
            수정
        </RouterLink>
    </article>
</template>