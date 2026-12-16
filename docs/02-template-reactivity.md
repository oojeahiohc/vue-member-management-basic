
# 02. Template 문법과 반응형 상태
### Template 문법
- HTML을 기반으로 화면 구조를 작성하면서 Vue 상태와 연결하는 문법을 사용할 수 있다.

#### Interpolation
- JavaScript 상태의 값을 Template에 문자열로 출력하는 방법
    - 중괄호 두 개 `{{ }}` 문법을 사용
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
- HTML Attribute의 값을 Vue 상태와 연결할 때는 v-bind를 사용한다.
    ```html
    <button type="submit" :disabled="member.name === '' || member.age === null || member.age === ''">
        등록
    </button>
    ```

### 반응형 상태

#### ref()
- 값을 반응형 상태로 만들며 값을 담는 반응형 Ref 객체를 만든다.
- `ref()`가 반환한 객체의 실제 값은 `.value`에 저장된다.
- `<script setup>`의 JavaScript 코드에서 값을 읽거나 변경할 때는 .value를 사용한다.
- Template에서는 최상위 Ref의 값을 Vue가 자동으로 꺼내서 처리하므로 .value를 붙이지 않는다.
    ```html
    <script setup>
        import { ref } from 'vue';

        const statusMessage = ref('회원 정보를 입력하세요.');
        console.log(statusMessage.value);
    </script>

    <template>
        <p>{{ statusMessage }}</p>
    </template>
    ```
#### reactive()
- 전달한 객체를 감싸는 반응형 Proxy 객체를 반환한다.
- 주로 객체와 배열같은 JavaScript 객체 타입을 반응형 상태로 관리할 때 사용한다.
    - 독립된 값에는 ref()를 주로 사용하지만, ref()에도 객체와 배열을 저장할 수 있다.
- reactive()로 만든 객체는 `.value` 없이 Property에 직접 접근한다.
    ```html
    <script setup>
        import { reactive } from 'vue';

        const member = reactive({
            name: '',
            age: null,
            region: '대구'
        });

        member.name = '홍길동';
        member.age = 28;
    </script>

    <template>
        <p>{{ member.name }}</p>
        <p>{{ member.age }}</p>
    </template>
    ```

### Event 처리와 v-on
- 사용자가 Button을 Click하거나 Form을 Submit하면 Browser에서 Event가 발생하는데 v-on Directive로 DOM Event와 JavaScript 함수를 연결한다.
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
- Vue에서는 Event Modifier를 이용해 Template에서 같은 의도를 표현할 수 있다.
    ```html
    <!-- .prevent는 Submit Event의 기본 동작을 막고 submitMember 함수를 실행한다. -->
    <form @submit.prevent="submitMember">
        <button type="submit">등록</button>
    </form>
    ```

### Form Data Binding과 v-model
- Input 값이 변경될 때 연결된 상태가 갱신되고, 상태를 변경하면 Form Element에도 반영된다.
    ```html
    <!-- 사용자가 Input에 입력하면 member.name이 변경되고 
        {{ member.name }}을 사용하는 화면도 함께 갱신된다. -->
    <input id="name" v-model="member.name">
    <p>{{ member.name }}</p>

    <!-- v-model에도 Modifier를 사용할 수 있다. -->
    <input v-model.trim="member.name">
    <input type="number" v-model.number="member.age">
    ```
---
---
<br><br>

# 02. 회원 입력 Form과 반응형 상태 [App.vue](../frontend/src/App.vue)
- 사용자의 입력을 상태에 저장하고, Event에 따라 상태를 변경하며, 현재 입력값을 화면에서 확인하는 것까지 구현
- 상태와 함수 작성 및 Template 작성

    ```html
    <script setup>
    import { reactive, ref } from 'vue'

    const statusMessage = ref('회원 정보를 입력하세요.')

    const member = reactive({
        name: '',
        age: null,
        gender: '남성',
        region: '대구'
    })

    function submitMember() {
        statusMessage.value = `${member.name} 회원 정보를 확인했습니다.`
    }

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
    ```
    - 코드에서 사용한 Vue 문법 확인
        ```text
        ref()       → statusMessage
        reactive()  → member Object
        {{ }}       → 상태를 화면에 출력
        v-model / v-model.number    → Form 입력값과 상태 연결
        :disabled                   → 상태에 따라 HTML Attribute 변경
        @submit.prevent             → Submit Event 처리와 기본 동작 방지
        @click      → 초기화 Button Event 처리
        ```
- `npm run dev` 실행 확인