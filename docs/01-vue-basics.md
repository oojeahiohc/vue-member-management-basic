# 01. Vue의 기본 개념과 Vite 프로젝트 구조

### Vue
```text
웹 사용자 인터페이스를 만들기 위한 JavaScript Framework
HTML, CSS, JavaScript를 기반으로 화면을 구성하고, 화면에서 사용하는 데이터를 상태(State)로 관리한다.
상태와 화면의 관계를 미리 정의해 두면 상태가 변경될 때 Vue가 이를 추적하여 필요한 화면을 갱신한다.
이러한 동작을 Reactivity(반응성)라고 한다.
```
- 상태: 화면이나 애플리케이션의 동작에 영향을 주는 데이터
- 반응성: 데이터의 변경을 Vue가 감지하여 관련 화면을 자동으로 갱신하는 기능

### Component
- 화면의 특정 부분과 그 부분에서 사용하는 데이터와 동작을 하나의 단위로 묶은 것

### Vue 구조
- Vue 프로젝트에서는 일반적으로 `.vue` 확장자를 사용하는 Single-File Component(SFC)를 사용한다.
    - SFC: 하나의 Component에 필요한 JavaScript Logic, HTML 기반 화면 구조, CSS를 하나의 `.vue` 파일에 작성하는 형식
- `.vue` 구조
    ```html
    <script setup>
    // JavaScript Logic
    </script>

    <template>
        <!-- 화면 구조 -->
    </template>

    <style>
    /* CSS */
    </style>
    ```
- `<template>`
    - 브라우저 화면에 표시할 구조를 작성하는 영역
    - HTML을 기반으로 작성하며 일반 HTML Tag와 함께 Vue 전용 Template 문법을 사용할 수 있다.
- `<script setup>`
    - JavaScript Logic을 작성하는 영역
    - SFC에서 Composition API를 간결하게 작성하기 위한 문법
- `<style>`
    - CSS를 작성하는 영역
    - `scoped`를 사용하면 해당 Component에 CSS 적용 범위를 제한할 수 있다.

#### Composition API
- Vue에서는 Component Logic을 작성하는 방법으로 Options API와 Composition API를 제공한다.
- Composition API는 Vue Component의 상태와 동작을 `ref()`, `reactive()`, `computed()`, `watch()`, `onMounted()` 같은 함수를 사용하여 구성하는 방식이다.

### Vite
- Vue 프로젝트를 실행할 개발 서버와 배포용 파일을 만드는 Build 기능을 제공하는 Build Tool

### Vue 프로젝트 생성

#### 개발 환경 구성
- Node.js: Vue 개발 서버와 빌드 도구 등을 실행하는 데 사용
- npm: Vue와 필요한 라이브러리를 설치하고 프로젝트 관련 명령어를 실행하는 데 사용
- 버전 확인
    ```bash
    node --version
    npm --version
    ```

#### 프로젝트 생성
- 기존 파일과의 충돌을 방지하기 위해 `vue`라는 이름의 빈 디렉터리에서 실행한다.

1. 현재 디렉터리에 프로젝트 생성

    ```bash
    npm create vue@latest .
    ```

2. npm Package 이름 입력

    ```text
    Package name: vue
    ```

3. TypeScript 사용 여부 선택

    ```text
    Use TypeScript? No
    ```

4. 프로젝트에 포함할 기능 선택

    ```text
    Select features to include in your project:
    (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```

    - 필요한 시점에 설치하기 위해 아무것도 선택하지 않고 Enter

5. 실험적인 Vite 구성이나 실험 단계의 Vue 버전 사용 여부 선택

    ```text
    Select experimental features to include in your project:
    (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```

    - 안정 버전 사용을 위해 아무것도 선택하지 않고 Enter

6. 기본 예제 코드 생성 여부 선택

    ```text
    Skip all example code and start with a blank Vue project? Yes
    ```

7. `package.json`에 정의된 의존성을 현재 프로젝트에 설치

    ```bash
    npm install
    ```

8. 개발 서버 실행 후 기본 화면 확인

    ```bash
    npm run dev
    ```

- 프로젝트 생성 도구의 버전에 따라 질문이나 선택 항목이 달라질 수 있다.
- 개발 서버는 `Ctrl + C`로 종료할 수 있다.

### Vite 기반 Vue 프로젝트 구조 및 실행 흐름

#### 프로젝트 구조
```text
vue/
├── public/             -- 정적 Resource를 관리하는 디렉터리
├── src/
│   ├── assets/         -- import하여 사용할 이미지나 CSS 등의 Resource를 관리하는 디렉터리
│   ├── components/     -- Vue Component를 관리하는 디렉터리
│   ├── App.vue         -- Vue Application의 시작점이 되는 Root Component
│   └── main.js         -- Vue Application을 시작하는 JavaScript Entry Point
├── .gitignore          -- Git 관리에서 제외할 파일 및 디렉터리 설정
├── index.html          -- 브라우저가 처음 읽는 HTML이며 Vite 프로젝트의 Entry Point
├── jsconfig.json       -- JavaScript 프로젝트 설정 파일
├── package.json        -- 프로젝트 정보와 npm Script, Dependency 관리
├── package-lock.json   -- 설치된 Dependency의 버전 및 의존 관계 기록
└── vite.config.js      -- Vite 설정 파일
```

- 빈 프로젝트로 생성하면 `assets`, `components` 디렉터리가 없을 수 있다.
- 필요한 시점에 직접 생성하여 사용한다.

#### 실행 흐름
1. 브라우저가 `index.html`을 읽는다.
2. `index.html`에서 `src/main.js`를 실행한다.
3. `main.js`에서 `App.vue`를 불러온다.
4. `createApp(App)`으로 Vue Application을 생성한다.
5. `mount('#app')`으로 생성한 Application을 `index.html`의 `id="app"`인 요소에 연결한다.
6. `App.vue`의 Template이 화면에 표시된다.

```text
브라우저 → index.html → src/main.js → createApp(App) → mount('#app') → App.vue 화면 출력
```

#### npm Script
- `package.json`의 `scripts`에 정의된 명령어를 실행한다.

| 명령어 | 역할 |
|---|---|
| npm install | 프로젝트 의존성 설치 |
| npm run dev | 개발 서버 실행 |
| npm run build | 배포용 파일 생성 |
| npm run preview | Build 결과를 Local에서 확인 |

---
---
<br><br>

# 01. 프로그램 시작 화면

- Vue 프로젝트의 실행 흐름을 확인하고 회원 관리 프로그램의 기본 화면을 작성한다.
- 아직 반응형 상태, 회원 입력 Form, CRUD, Router는 적용하지 않는다.
- Semantic HTML을 사용하여 화면의 영역을 구분한다.

### 1. 프로젝트 설정 확인

- 프로젝트 생성 시 자동으로 생성된 `package.json`을 확인한다.
- `name`은 프로젝트의 Package 이름이다.
- `dependencies`는 Application 실행에 필요한 의존성을 관리한다.
- `devDependencies`는 개발 및 Build에 필요한 의존성을 관리한다.
- `engines`는 프로젝트에서 요구하는 Node.js 버전 범위를 나타낸다.

<details>
<summary>package.json 전체 코드</summary>

```json
{
  "name": "vue",
  "version": "0.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "vue": "^3.5.42"
  },
  "devDependencies": {
    "@vitejs/plugin-vue": "^6.0.8",
    "vite": "^8.2.2",
    "vite-plugin-vue-devtools": "^8.2.1"
  },
  "engines": {
    "node": "^22.18.0 || >=24.12.0"
  }
}
```

</details>

- 위 코드는 최초 프로젝트 생성 당시의 설정이며 프로젝트 생성 시점에 따라 라이브러리 버전이 달라질 수 있다.

### 2. HTML Entry Point 확인

- `index.html`
    - HTML 문서의 기본 언어를 한국어로 설정한다.
    - `<div id="app"></div>`는 Vue Application이 연결될 위치이다.
    - `<script type="module">`을 사용하여 `src/main.js`를 실행한다.

<details>
<summary>index.html 전체 코드</summary>

```html
<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="UTF-8">
    <link rel="icon" href="/favicon.ico">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Vite App</title>
  </head>
  <body>
    <div id="app"></div>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```

</details>

### 3. Vue Application 생성 및 연결

- `src/main.js`
    - `createApp()`을 Vue에서 불러온다.
    - Root Component인 `App.vue`를 불러온다.
    - `createApp(App)`으로 Vue Application을 생성한다.
    - `mount('#app')`으로 `index.html`의 `id="app"`인 요소에 연결한다.
    - 기본 예제 CSS를 import하는 코드가 있다면 제거한다.

<details>
<summary>src/main.js 전체 코드</summary>

```javascript
import { createApp } from 'vue'
import App from './App.vue'

// 생성한 Application을 index.html의 id="app"인 요소에 연결
createApp(App).mount('#app')
```

</details>

### 4. 프로그램 시작 화면 작성

- `src/App.vue`
    - 기본 예제 Component를 import하는 코드와 예제 Template이 있다면 제거한다.
    - 사용하지 않는 `src/components`의 예제 Component와 `src/assets`의 예제 Resource가 있다면 삭제한다.
    - `<template>`에 Semantic HTML 구조를 작성한다.

#### 화면 구성

| HTML Element | 역할 |
|---|---|
| header | 프로그램 제목과 메뉴 영역 |
| nav | 회원 목록과 회원 등록 메뉴 |
| main | 프로그램의 주요 내용 |
| section | 회원 목록과 회원 등록 영역 구분 |
| footer | 하단 저작권 정보 |

#### 구현 순서
1. `header`에 프로그램 제목과 메뉴를 작성한다.
2. `main`에 회원 목록과 회원 등록 영역을 작성한다.
3. 각 `section`에 영역을 구분할 수 있는 `id`를 지정한다.
4. `footer`에 저작권 정보를 작성한다.

<details>
<summary>src/App.vue 전체 코드</summary>

```html
<script setup></script>

<template>
  <header>
    <h1>회원 관리 프로그램</h1>
    <nav aria-label="주 메뉴">
      <ul>
        <li><a href="">회원 목록</a></li>
        <li><a href="">회원 등록</a></li>
      </ul>
    </nav>
  </header>
  <main>
    <section id="member-list">
      <h2>회원 목록</h2>
      <p>회원 표시 영역</p>
    </section>
    <section id="member-form">
      <h2>회원 등록</h2>
      <p>회원 등록 form 영역</p>
    </section>
  </main>
  <footer>
    <small>&copy; 2026 CHJ. All rights reserved.</small>
  </footer>
</template>

<style scoped></style>
```

</details>

- 현재 단계에서는 정적인 HTML 구조만 작성하므로 `<script setup>`과 `<style scoped>`는 비워둔다.
- 메뉴의 `href`는 비어 있으며 메뉴를 통한 화면 이동은 이후 Router 학습 단계에서 구현한다.

### 5. 개발 서버 실행 및 화면 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- Terminal에 출력된 Local URL로 접속한다.

```text
http://localhost:5173/
```

- 사용하는 Port에 따라 URL이 달라질 수 있다.

#### 실행 결과 확인

- 회원 관리 프로그램 제목이 표시된다.
- 회원 목록과 회원 등록 메뉴가 표시된다.
- 회원 목록 영역이 표시된다.
- 회원 등록 영역이 표시된다.
- 하단 저작권 정보가 표시된다.
- 브라우저 개발자 도구의 Console에 오류가 발생하지 않는다.

### 6. Production Build 확인

- 배포용 파일을 생성한다.

```bash
npm run build
```

- 정상적으로 완료되면 프로젝트 Root에 `dist` 디렉터리가 생성된다.
- `dist`는 Build 결과물이므로 Source Code를 직접 작성하는 위치가 아니다.
- Build 결과를 Local에서 확인한다.

```bash
npm run preview
```

- 개발 중에는 `npm run dev`를 사용하고 `npm run preview`는 Build 결과 확인 용도로 사용한다.

### 7. 현재 단계의 구현 결과

- Vue Application 생성 및 DOM 연결
- Semantic HTML을 이용한 프로그램 시작 화면 구성
- 개발 서버 실행 및 Production Build 확인

| 파일 | 구현 내용 |
|---|---|
| index.html | Vue Application이 연결될 DOM 요소와 JavaScript Entry Point 설정 |
| src/main.js | Vue Application 생성 및 Mount |
| src/App.vue | 회원 관리 프로그램의 정적인 화면 구성 |