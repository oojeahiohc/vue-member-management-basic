<template>
  <header>
    <h1>회원 관리 프로그램</h1>

    <nav aria-label="주요 메뉴">
      <ul>
        <li>
          <RouterLink to="/members">회원 목록</RouterLink>
        </li>
        <li>
          <RouterLink to="/members/new">회원 등록</RouterLink>
        </li>
      </ul>
    </nav>
  </header>

  <main>
    <RouterView />
  </main>
</template>