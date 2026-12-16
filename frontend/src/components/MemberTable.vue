<script setup>
defineProps({
    members: {
        type: Array,
        required: true
    }
})

const emit = defineEmits([
    'edit',
    'delete'
])
</script>

<template>
    <p v-if="members.length === 0">
        검색 결과가 없습니다.
    </p>

    <table v-else>
        <caption>회원 목록</caption>
        <thead>
            <tr>
                <th scope="col">번호</th>
                <th scope="col">회원 이름</th>
                <th scope="col">나이</th>
                <th scope="col">성별</th>
                <th scope="col">지역</th>
                <th scope="col">관리</th>
            </tr>
        </thead>
        <tbody>
            <tr v-for="member in members" :key="member.id">
                <td>{{ member.id }}</td>
                <td>{{ member.name }}</td>
                <td>{{ member.age }}</td>
                <td>{{ member.gender }}</td>
                <td>{{ member.region }}</td>
                <td>
                    <button type="button" @click="emit('edit', member)">
                        수정
                    </button>

                    <button type="button" @click="emit('delete', member.id)">
                        삭제
                    </button>
                </td>
            </tr>
        </tbody>
    </table>
</template>