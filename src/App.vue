<script setup>
import { computed, reactive, ref, watch } from 'vue'

// 상태 작성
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
const editingId = ref(null)
const keyword = ref('')
const statusMessage = ref(
  '회원 정보를 입력하세요.'
)

const member = reactive({
  name: '',
  age: null,
  gender: '남성',
  region: '대구'
})

// 계산된 상태 작성(전체 회원 수와 검색 결과)
const memberCount = computed(() => {
  return members.value.length
})

const filteredMembers = computed(() => {
  const value = keyword.value.trim()

  if (value === '') {
    return members.value
  }

  return members.value.filter(
    member => member.name.includes(value)
  )
})

// watch() 동작 확인
watch(keyword, (newValue, oldValue) => {
  console.log(
    `검색어 변경: ${oldValue} → ${newValue}`
  )
})

// Form 초기화
function resetForm() {
  member.name = ''
  member.age = null
  member.gender = '남성'
  member.region = '대구'
  editingId.value = null
}

// 회원 등록
function createMember() {
  members.value.push({
    id: nextId.value,
    name: member.name,
    age: member.age,
    gender: member.gender,
    region: member.region
  })

  nextId.value += 1
  statusMessage.value =
    '회원이 등록되었습니다.'
  resetForm()
}

// 회원 수정 시작
function startEdit(target) {
  editingId.value = target.id
  member.name = target.name
  member.age = target.age
  member.gender = target.gender
  member.region = target.region

  statusMessage.value =
    `${target.name} 회원 정보를 수정합니다.`
}

// 회원 수정
function updateMember() {
  const target = members.value.find(
    member => member.id === editingId.value
  )

  if (!target) {
    return
  }

  target.name = member.name
  target.age = member.age
  target.gender = member.gender
  target.region = member.region

  statusMessage.value =
    '회원 정보가 수정되었습니다.'

  resetForm()
}

// 등록과 수정 Submit 구분
function submitMember() {
  if (
    member.name === '' ||
    member.age === null
  ) {
    statusMessage.value =
      '회원 이름과 나이를 입력하세요.'
    return
  }

  if (editingId.value === null) {
    createMember()
    return
  }

  updateMember()
}

// 회원 삭제
function removeMember(id) {
  if (!confirm('삭제하시겠습니까?')) {
    return
  }

  members.value = members.value.filter(
    member => member.id !== id
  )

  if (editingId.value === id) {
    resetForm()
  }

  statusMessage.value =
    '회원이 삭제되었습니다.'
}
</script>

<template>
  <header>
    <h1>회원 관리 프로그램</h1>
  </header>

  <main>
    <section aria-labelledby="member-form-title">
      <h2 id="member-form-title">
        {{ editingId === null ? '회원 등록' : '회원 수정' }}
      </h2>

      <form @submit.prevent="submitMember">
        <fieldset>
          <legend>회원 정보</legend>

          <p>
            <label for="member-name">회원 이름</label>
            <input id="member-name" v-model.trim="member.name" type="text" required>
          </p>

          <p>
            <label for="member-age">나이</label>
            <input id="member-age" v-model.number="member.age" type="number" required>
          </p>

          <p>
            <label for="member-gender">성별</label>
            <select id="member-gender" v-model="member.gender">
              <option value="남성">남성</option>
              <option value="여성">여성</option>
            </select>
          </p>

          <p>
            <label for="member-region">지역</label>
            <select id="member-region" v-model="member.region">
              <option value="서울">서울</option>
              <option value="대구">대구</option>
              <option value="대전">대전</option>
            </select>
          </p>
        </fieldset>

        <button type="submit">
          {{ editingId === null ? '등록' : '수정' }}
        </button>

        <button v-if="editingId !== null" type="button" @click="resetForm">
          수정 취소
        </button>
      </form>

      <p>{{ statusMessage }}</p>
    </section>

    <section aria-labelledby="member-list-title">
      <h2 id="member-list-title">회원 목록</h2>

      <p>전체 회원: {{ memberCount }}명</p>

      <p>
        <label for="member-search">이름 검색</label>
        <input id="member-search" v-model="keyword" type="search">
      </p>

      <p v-if="filteredMembers.length === 0">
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
          <tr v-for="member in filteredMembers" :key="member.id">
            <td>{{ member.id }}</td>
            <td>{{ member.name }}</td>
            <td>{{ member.age }}</td>
            <td>{{ member.gender }}</td>
            <td>{{ member.region }}</td>
            <td>
              <button type="button" @click="startEdit(member)">
                수정
              </button>

              <button type="button" @click="removeMember(member.id)">
                삭제
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </section>
  </main>
</template>

<style scoped></style>
