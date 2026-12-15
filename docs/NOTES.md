# Vue
```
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
- Vue 프로젝트에서는 일반적으로 .vue 확장자를 사용하는 Single-File Component(SFC)를 사용한다.
- *.vue 구조
    ```text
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
### Composition API
-  Vue Component의 상태와 동작을 ref(), reactive(), computed(), watch(), onMounted() 같은 함수들을 사용하여 구성하는 API 방식

### Vite
- Vue 프로젝트를 실행할 개발 서버와 배포용 파일을 만드는 Build 기능을 제공하는 Build Tool
<br><br>

# Vue 프로젝트 생성
### 개발 환경 구성
- Node.js 설치: Vue 개발 서버와 빌드 도구 등을 실행하는 데 사용
- npm: Vue와 필요한 라이브러리를 설치하고 프로젝트 관련 명령어를 실행하는 데 사용
- 버전 확인
    ```
    node --version
    npm --version
    ```
### 프로젝트 생성
- 기존 파일과의 충돌을 방지하기 위해 빈 디렉터리에서 실행
1. 현재 디렉터리에서 프로젝트 생성
    ```
    npm create vue@latest .
    ```
2. npm Package 이름 입력
    ```
    Package name: 
    ```
3. Use TypeScript? No
4. 프로젝트에 포함할 기능 선택
    ```
    Select features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 필요 시점에 설치하기 위해 아무것도 선택하지 않고 Enter
5. 실험적인 Vite 구성이나 실험 단계의 Vue 버전을 사용할 건지 선택
    ```
    Select experimental features to include in your project: (↑/↓ to navigate, space to select, a to toggle all, enter to confirm)
    ```
    - 안정 버전 사용을 위해 아무것도 선택하지 않고 Enter
6. 기본 예제 코드를 건너뛸 건지 선택
    ```
    Skip all example code and start with a blank Vue project? Yes
    ```
7. package.json에 적힌 의존성들을 현재 프로젝트에 설치
    ```
    npm install
    ```
8. 서버 실행 후 기본 화면 확인
    ```
    npm run dev
    ```
9. App.vue 작성
    - `<template>`에 HTML 구조만 작성 후 화면을 확인한다.
<br><br>

# Vite 기반 Vue 프로젝트 구조
```text
vue/
├── public/             -- 정적 Resource를 관리하는 디렉터리
├── src/
│   ├── assets/         -- import하여 사용할 이미지나 CSS 등의 Resource를 관리하는 디렉터리
│   ├── components/     -- Vue Component를 관리하는 디렉터리
│   ├── App.vue         -- Vue Application의 시작점이 되는 Root Component
│   └── main.js         -- Vue Application을 시작하는 JavaScript Entry Point
├── .gitignore
├── index.html          -- 브라우저가 처음 읽는 HTML이며 Vite 프로젝트의 Entry Point
├── package.json        -- 프로젝트 정보와 npm Script, Dependency 관리
├── package-lock.json
└── vite.config.js      -- Vite 설정 파일
```
<br><br>