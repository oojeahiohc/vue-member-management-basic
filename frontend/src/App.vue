<script setup>
import { useAuthStore } from './stores/authStore'

const auth = useAuthStore()

function logout() {
  auth.logout()
  location.replace('/login')
}
</script>

<template>
  <header>
    <h1>회원 관리 프로그램</h1>

    <nav v-if="auth.isAuthenticated" aria-label="주요 메뉴">
      <ul>
        <li>
          <RouterLink to="/members">회원 목록</RouterLink>
        </li>
        <li>
          <RouterLink to="/members/new">회원 등록</RouterLink>
        </li>
        <li><button type="button" @click="logout">로그아웃</button></li>
      </ul>
    </nav>
  </header>

  <main>
    <RouterView />
  </main>
</template>