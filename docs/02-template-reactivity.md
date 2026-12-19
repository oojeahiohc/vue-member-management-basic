# 02. Template 문법과 반응형 상태

### Template 문법
- HTML을 기반으로 화면 구조를 작성하면서 Vue 상태와 연결하는 문법을 사용할 수 있다.

#### Interpolation
- JavaScript 상태의 값을 Template에 문자열로 출력하는 방법
    - 중괄호 두 개 `{{ }}` 문법을 사용한다.
    - JavaScript Expression도 사용할 수 있다.

    ```html
    <script setup>
    const name = '홍길동'
    </script>

    <template>
        <p>이름: {{ name }}</p>
        <p>{{ name.toUpperCase() }}</p>
    </template>
    ```

#### Directive
- DOM에 특정 동작을 적용하기 위해 제공하는 `v-`로 시작하는 문법
- 대표적인 Directive

    ```text
    v-bind   HTML Attribute와 상태 연결, :로 줄여서 작성할 수 있다.
    v-on     Event와 함수 연결, @로 줄여서 작성할 수 있다.
    v-model  Form 입력값과 상태 연결
    v-if     조건에 따른 렌더링
    v-for    데이터 반복 렌더링
    ```

### Attribute Binding과 v-bind
- HTML Attribute의 값을 Vue 상태와 연결할 때는 `v-bind`를 사용한다.
- `v-bind`는 `:`로 줄여서 작성할 수 있다.

    ```html
    <button v-bind:disabled="isDisabled">등록</button>
    <button :disabled="isDisabled">등록</button>
    ```

- 회원 이름이나 나이가 입력되지 않았다면 Button을 비활성화할 수 있다.

    ```html
    <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
        입력 확인
    </button>
    ```

    - 조건식이 `true`이면 Button 비활성화
    - 조건식이 `false`이면 Button 활성화

### 반응형 상태

#### ref()
- 값을 담는 반응형 Ref 객체를 만든다.
- `ref()`가 반환한 객체의 실제 값은 `.value`에 저장된다.
- `<script setup>`의 JavaScript 코드에서 값을 읽거나 변경할 때는 `.value`를 사용한다.
- Template에서는 최상위 Ref의 값을 Vue가 자동으로 꺼내서 처리하므로 `.value`를 붙이지 않는다.

    ```html
    <script setup>
    import { ref } from 'vue'

    // 안내 문구를 반응형 상태로 만든다.
    const statusMessage = ref('회원 정보를 입력하세요.')

    console.log(statusMessage.value)
    </script>

    <template>
        <!-- Template에서는 .value 없이 읽는다. -->
        <p>{{ statusMessage }}</p>
    </template>
    ```

#### reactive()
- 전달한 객체를 감싸는 반응형 Proxy 객체를 반환한다.
- 주로 객체와 배열 같은 JavaScript 객체 타입을 반응형 상태로 관리할 때 사용한다.
    - 독립된 값에는 `ref()`를 주로 사용하지만 `ref()`에도 객체와 배열을 저장할 수 있다.
- `reactive()`로 만든 객체는 `.value` 없이 Property에 직접 접근한다.

    ```html
    <script setup>
    import { reactive } from 'vue'

    const member = reactive({
        name: '',
        age: null,
        gender: '남성',
        region: '대구'
    })

    member.name = '홍길동'
    member.age = 28
    </script>

    <template>
        <p>{{ member.name }}</p>
        <p>{{ member.age }}</p>
    </template>
    ```

### Event 처리와 v-on
- 사용자가 Button을 Click하거나 Form을 Submit하면 Browser에서 Event가 발생한다.
- `v-on` Directive로 DOM Event와 JavaScript 함수를 연결한다.
- `v-on`은 `@`로 줄여서 작성할 수 있다.

```html
<script setup>
import { reactive, ref } from 'vue'

// 1. 반응형 상태 선언
const count = ref(0)

const member = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})

// 2. 여러 상태를 변경하는 처리는 함수로 작성
function resetForm() {
    member.name = ''
    member.age = null
    member.gender = '남성'
    member.region = '대구'
}
</script>

<template>
    <!-- 3. 간단한 처리는 Template 안에 직접 작성 -->
    <button type="button" @click="count++">증가 {{ count }}</button>

    <!-- 4. 여러 상태를 변경하는 처리는 함수 연결 -->
    <input v-model.trim="member.name" placeholder="회원 이름">
    <button type="button" @click="resetForm">초기화</button>
</template>
```

#### Event Modifier
```text
Event를 처리할 때 Browser의 기본 동작을 제어해야 하는 경우가 있다.
예를 들어 HTML Form은 Submit하면 기본적으로 Page 이동이나 Reload가 발생할 수 있다.
JavaScript에서는 event.preventDefault()를 사용할 수 있다.
```

- Vue에서는 Event Modifier(이벤트 수식어)를 이용해 Template에서 같은 의도를 표현할 수 있다.

    ```html
    <!-- .prevent는 Submit Event의 기본 동작을 막고 submitMember 함수를 실행한다. -->
    <form @submit.prevent="submitMember">
        <button type="submit">등록</button>
    </form>
    ```

### Form Data Binding과 v-model
- Form 입력값과 Vue 상태를 양방향으로 연결한다.
- Input 값이 변경되면 연결된 상태가 갱신되고 상태를 변경하면 Input의 값도 변경된다.

    ```html
    <!-- 사용자가 Input에 입력하면 member.name이 변경되고
         {{ member.name }}을 사용하는 화면도 함께 갱신된다. -->
    <input id="name" v-model="member.name">
    <p>{{ member.name }}</p>
    ```

#### v-model Modifier
- `v-model`에도 Modifier를 사용할 수 있다.

    ```html
    <input v-model.trim="member.name">
    <input type="number" v-model.number="member.age">
    ```

| Modifier | 역할 |
|---|---|
| `.trim` | 입력값의 앞뒤 공백 제거 |
| `.number` | 입력값을 숫자로 변환할 수 있으면 숫자로 변환 |

- 나이의 초기값을 `null`로 설정해도 사용자가 숫자를 입력한 후 모두 지우면 빈 문자열 `''`이 된다.
- 따라서 나이 입력 여부를 확인할 때 `null`과 `''`을 모두 확인한다.

---
---
<br><br>

# 02. 회원 입력 Form과 반응형 상태

- 사용자의 입력을 상태에 저장하고 Event에 따라 상태를 변경하며 현재 입력값을 화면에서 확인하는 것까지 구현한다.
- 아직 회원 정보를 Server나 Database에 저장하지 않는다.
- 01단계에서 작성한 `src/App.vue`의 내용을 교체한다.
- `index.html`과 `src/main.js`는 기존 코드를 유지한다.

### 1. 반응형 상태 선언

- `src/App.vue`의 `<script setup>`에서 `ref()`와 `reactive()`를 불러온다.
- `statusMessage`는 `ref()`를 사용하여 안내 메시지를 관리한다.
- `member`는 `reactive()`를 사용하여 회원 입력값을 관리한다.

| 상태 | 초기값 | 역할 |
|---|---|---|
| statusMessage | 회원 정보를 입력하세요. | 상태 안내 메시지 |
| member.name | `''` | 회원 이름 |
| member.age | `null` | 나이 |
| member.gender | 남성 | 성별 |
| member.region | 대구 | 지역 |

### 2. 입력 확인 함수 작성

- `submitMember()`
    - Form이 Submit되면 실행한다.
    - 입력한 회원 이름을 이용하여 `statusMessage.value`를 변경한다.

### 3. 초기화 함수 작성

- `resetForm()`
    - 초기화 Button을 누르면 실행한다.
    - 회원 입력값과 안내 메시지를 초기값으로 변경한다.

### 4. 회원 입력 Form 작성

- 01단계의 메뉴, 회원 목록 영역, Footer를 제거하고 회원 입력 Form을 작성한다.
- `@submit.prevent`로 Form의 기본 Submit 동작을 막고 `submitMember()`를 실행한다.
- `v-model`을 이용해 Form 입력값과 회원 상태를 연결한다.
- `:disabled`를 이용해 회원 이름이나 나이가 입력되지 않았다면 입력 확인 Button을 비활성화한다.
- `@click`을 이용해 초기화 Button과 `resetForm()`을 연결한다.

### 5. 입력 내용 출력

- `{{ }}`를 사용하여 현재 입력된 회원 정보를 출력한다.
- Form과 입력 내용 영역에서 같은 `member` 상태를 사용하므로 입력값이 변경되면 화면도 함께 갱신된다.

<details>
<summary>src/App.vue 전체 코드</summary>

```html
<script setup>
import { reactive, ref } from 'vue'

// 1. 안내 문구와 회원 입력값을 준비한다.
const statusMessage = ref('회원 정보를 입력하세요.')

const member = reactive({
    name: '',
    age: null,
    gender: '남성',
    region: '대구'
})

// 2. 제출하면 입력한 이름으로 안내 문구를 바꾼다.
function submitMember() {
    statusMessage.value = `${member.name} 회원 정보를 확인했습니다.`
}

// 3. 입력값과 안내 문구를 처음 상태로 되돌린다.
function resetForm() {
    member.name = ''
    member.age = null
    member.gender = '남성'
    member.region = '대구'

    statusMessage.value = '회원 정보를 입력하세요.'
}
</script>

<template>
    <header>
        <h1>회원 관리 프로그램</h1>
    </header>

    <main>
        <section aria-labelledby="member-form-title">
            <h2 id="member-form-title">회원 등록</h2>

            <!-- 4. 제출 시 새로고침을 막고 각 입력란을 회원 상태와 연결한다. -->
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

                <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
                    입력 확인
                </button>

                <button type="button" @click="resetForm">초기화</button>
            </form>

            <p>{{ statusMessage }}</p>
        </section>

        <!-- 5. 같은 상태를 읽어 입력 내용을 바로 표시한다. -->
        <section aria-labelledby="member-preview-title">
            <h2 id="member-preview-title">입력 내용</h2>

            <dl>
                <dt>회원 이름</dt>
                <dd>{{ member.name }}</dd>

                <dt>나이</dt>
                <dd>{{ member.age }}</dd>

                <dt>성별</dt>
                <dd>{{ member.gender }}</dd>

                <dt>지역</dt>
                <dd>{{ member.region }}</dd>
            </dl>
        </section>
    </main>
</template>

<style scoped></style>
```

</details>

### 6. 코드에서 사용한 Vue 문법 확인

| Vue 문법 | 적용 대상 및 역할 |
|---|---|
| `ref()` | statusMessage 상태 관리 |
| `reactive()` | member 객체 상태 관리 |
| `{{ }}` | 상태를 화면에 출력 |
| `v-model` | Form 입력값과 상태 연결 |
| `v-model.trim` | 회원 이름의 앞뒤 공백 제거 |
| `v-model.number` | 나이 입력값을 숫자로 변환 |
| `:disabled` | 상태에 따라 Button 활성화 여부 변경 |
| `@submit.prevent` | Submit Event 처리와 기본 동작 방지 |
| `@click` | 초기화 Button Event 처리 |

### 7. 실행 결과 확인

- 프로젝트 Root에서 개발 서버를 실행한다.

```bash
npm run dev
```

- 회원 이름과 나이를 입력하면 입력 내용 영역이 바로 변경된다.
- 성별과 지역을 선택하면 상태와 출력 내용이 함께 변경된다.
- 회원 이름의 앞뒤 공백이 제거된다.
- 나이를 입력하면 숫자로 저장되고 입력한 숫자를 모두 지우면 빈 문자열이 된다.
- 회원 이름이나 나이가 비어 있으면 입력 확인 Button이 비활성화된다.
- 입력 확인 Button을 누르면 Page Reload 없이 안내 메시지가 변경된다.
- 초기화 Button을 누르면 Form과 입력 내용이 초기값으로 돌아간다.
- 브라우저 개발자 도구의 Console에 오류가 발생하지 않는다.