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

# Template 문법
- HTML을 기반으로 화면 구조를 작성하면서 Vue 상태와 연결하는 문법을 사용할 수 있다.
### Interpolation
- JavaScript 상태의 값을 Template에 문자열로 출력하는 방법
    - 중괄호 두 개 `{{ }}` 문법을 사용
    - JavaScript Expression도 사용할 수 있다.
        ```JavaScript
        <script setup>
        const name = '홍길동'
        </script>

        <template>
        <p>이름: {{ name }}</p>
        <p>{{ name.toUpperCase() }}</p>
        </template>
        ```
### Directive
- DOM에 특정 동작을 적용하기 위해 제공하는 `v-`로 시작하는 문법
    - 대표적인 Directive
        ```
        v-bind   HTML Attribute와 상태 연결, :로 줄여서 작성할 수 있다.
        v-on     Event와 함수 연결, @로 줄여서 작성할 수 있다.
        v-model  Form 입력값과 상태 연결
        v-if     조건에 따른 렌더링
        v-for    데이터 반복 렌더링
        ```
<br><br>

# 반응형 상태
### ref()
- 값을 반응형 상태로 만들며 값을 담는 반응형 Ref 객체를 만든다.
- `ref()`가 반환한 객체의 실제 값은 `.value`에 저장된다.
- `<script setup>`의 JavaScript 코드에서 값을 읽거나 변경할 때는 .value를 사용한다.
- Template에서는 Vue가 Ref의 값을 자동으로 꺼내서 처리하므로 .value를 붙이지 않는다.
    ```javascript
    <script setup>
    import { ref } from 'vue';

    const statusMessage = ref('회원 정보를 입력하세요.');
    console.log(statusMessage.value);
    </script>

    <template>
    <p>{{ statusMessage }}</p>
    </template>
    ```
### reactive()
- Object 자체를 반응형 Object로 만든다.
- 주로 객체와 배열같은 JavaScript 객체 타입을 반응형 상태로 관리할 때 사용한다.
    - 독립된 값에는 ref()를 주로 사용하지만, ref()에도 객체와 배열을 저장할 수 있다.
- reactive()로 만든 객체는 `.value` 없이 Property에 직접 접근한다.
    ```javascript
    <script setup>
    import { reactive } from 'vue';

    const member = reactive({
    name: '',
    age: null,
    region: '서울'
    });

    member.name = '홍길동';
    member.age = 28;
    </script>

    <template>
    <p>{{ member.name }}</p>
    <p>{{ member.age }}</p>
    </template>
    ```
<br><br>

# 조건 · 반복 렌더링

### 조건부 렌더링
- Vue에서는 상태에 따라 Element를 렌더링하거나 숨길 수 있다.
    -  `v-if`: 조건식이 True일 때만 요소를 렌더링한다.
    - `v-else-if`와 `v-else`를 사용하면 여러 조건을 연결할 수 있다.
    - `v-show`: `v-if`와 달리 요소를 DOM에 유지하고 CSS속성을 변경하여 화면 표시 여부를 제어한다.

### 반복 렌더링
- `v-for` Array의 각 데이터를 같은 구조로 반복해서 표시할 때 사용할 수 있다.
- `:key` 로 각 Item을 구분할 수 있는 고유한 key를 지정한다.
        - Vue가 목록을 갱신할 때 각 DOM Node가 어떤 데이터에 해당하는지 추적할 수 있다.

### computed()
- 기존 반응형 상태를 기반으로 계산된 값을 만들 때 사용한다.
- 참조하는 상태의 변경을 감지하여 자동으로 다시 계산한다.
- JavaScript에서는 .value로 접근하며, 템플릿에서는 생략
- 상태가 변경되지 않으면 기존 계산 결과를 재사용(캐싱)

### watch()
- 특정 반응형 상태의 변경을 감지하여 추가 작업을 실행할 때 사용
    ```javascript
    watch(keyword, (newValue, oldValue) => {
    console.log(`검색어 변경: ${oldValue} → ${newValue}`)
    })
    ```
    - keyword가 변경되면 콜백 함수가 실행되며, newValue는 변경 후 값, oldValue는 변경 전 값을 의미한다.
    - 주로 상태 변경에 따른 API 호출, 로그 출력, 데이터 저장 등에 사용