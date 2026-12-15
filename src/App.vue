<script setup>
import {
  computed,
  ref
} from 'vue'

import MemberForm
  from './components/MemberForm.vue'
import MemberTable
  from './components/MemberTable.vue'

const members = ref([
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
])

const nextId = ref(3)
const editingMember = ref(null)
const keyword = ref('')

const filteredMembers = computed(() => {
  const value = keyword.value.trim()

  if (value === '') {
    return members.value
  }

  return members.value.filter(
    member => member.name.includes(value)
  )
})

function saveMember(form) {
  if (editingMember.value === null) {
    members.value.push({
      id: nextId.value++,
      ...form
    })
  } else {
    Object.assign(
      editingMember.value,
      form
    )
  }

  editingMember.value = null
}

function startEdit(member) {
  editingMember.value = member
}

function removeMember(id) {
  if (!confirm('삭제하시겠습니까?')) {
    return
  }

  members.value = members.value.filter(
    member => member.id !== id
  )

  if (editingMember.value?.id === id) {
    editingMember.value = null
  }
}
</script>

<template>
  <header>
    <h1>회원 관리 프로그램</h1>
  </header>

  <main>
    <section aria-labelledby="member-form-title">
      <h2 id="member-form-title">회원 정보</h2>

      <MemberForm :member="editingMember" @submit="saveMember" @cancel="editingMember = null" />
    </section>

    <section aria-labelledby="member-list-title">
      <h2 id="member-list-title">회원 목록</h2>

      <p>
        <label for="member-search">이름 검색</label>
        <input id="member-search" v-model="keyword" type="search">
      </p>

      <MemberTable :members="filteredMembers" @edit="startEdit" @delete="removeMember" />
    </section>
  </main>
</template>