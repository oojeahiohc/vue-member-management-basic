<script setup>
const members = [
    {
        id: 1,
        name: '홍길동',
        age: 28,
        gender: '남성',
        region: '대구'
    },
    {
        id: 2,
        name: '김철수',
        age: 31,
        gender: '남성',
        region: '대전'
    }
]
</script>

<template>
    <section aria-labelledby="member-list-title">
        <h2 id="member-list-title">회원 목록</h2>

        <table>
            <caption>회원 목록</caption>
            <thead>
                <tr>
                    <th scope="col">번호</th>
                    <th scope="col">이름</th>
                    <th scope="col">나이</th>
                    <th scope="col">성별</th>
                    <th scope="col">지역</th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="member in members" :key="member.id">
                    <td>{{ member.id }}</td>
                    <td>
                        <RouterLink :to="'/members/' + member.id">
                            {{ member.name }}
                        </RouterLink>
                    </td>
                    <td>{{ member.age }}</td>
                    <td>{{ member.gender }}</td>
                    <td>{{ member.region }}</td>
                </tr>
            </tbody>
        </table>
    </section>
</template>