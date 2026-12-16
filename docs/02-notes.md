# 06. REST API와 비동기 통신
```text
Frontend와 Backend가 분리되면 Vue가 Database를 직접 조회하지 않는다.
Vue는 HTTP Request를 보내고 Backend가 처리한 결과를 Response로 받는다.
```

### REST API
- REST 아키텍처 원칙을 따르는 API
- URL로 자원(Resource)을 식별하고 HTTP Method로 해당 자원에 수행할 작업을 표현한다.
    - Resource: 회원, 게시글, 상품 등 관리 대상이 되는 데이터

#### HTTP Method와 URL
- 같은 URL이라도 HTTP Method에 따라 수행하는 작업이 달라진다.

    | HTTP Method | URL | 수행 작업 |
    |---|---|---|
    | GET | /members | 회원 목록 조회 |
    | GET | /members/1 | 1번 회원 상세 조회 |
    | POST | /members | 회원 등록 |
    | PUT | /members/1 | 1번 회원 정보 전체 수정 |
    | PATCH | /members/1 | 1번 회원 정보 일부 수정 |
    | DELETE | /members/1 | 1번 회원 삭제 |

### JSON
- JavaScript Object Notation의 약자로 데이터를 표현하고 교환하기 위한 문자열 기반의 데이터 형식
- Frontend와 Backend 사이에서 데이터를 주고받을 때 주로 사용한다.
- 객체는 Key와 Value의 쌍으로 구성되며 Key는 반드시 큰따옴표로 감싸야 한다.
    ```json
    {
        "member_id": 1,
        "name": "홍길동",
        "age": 28,
        "gender": "남성",
        "region": "대구"
    }
    ```

### 비동기 처리와 async/await
- HTTP 통신은 Server의 Response를 기다려야 하므로 비동기 처리로 작성한다.
    - 비동기 처리: 특정 작업이 완료될 때까지 기다리는 동안 다른 작업을 수행할 수 있도록 하는 처리 방식
        - 예를 들어 서버에 데이터를 요청한 후 응답을 기다리는 동안에도 사용자는 화면을 조작할 수 있다.
    ```javascript
    // async를 함수 앞에 작성하면 해당 함수는 Promise를 반환한다.
    async function loadMembers() {
        // await는 Promise가 처리될 때까지 해당 async 함수 내부의 다음 코드 실행을 기다린다.
        const response = await getMembers()

        console.log(response.data)
    }
    ```
-  `await`는 현재 `async` 함수의 다음 코드 실행만 잠시 멈추고, 그동안 JavaScript 스레드는 다른 작업을 처리할 수 있도록 한다.
    - `Thread(스레드)`: 프로그램에서 코드를 실행하는 작업 단위(일반적으로 JavaScript는 메인 스레드 하나로 동작한다.)
- `Promise`: 비동기 작업의 진행 상태와 완료 결과를 나타내는 JavaScript 객체
    ```text
    Pending     처리 중
    Fulfilled   처리 성공
    Rejected    처리 실패
    ```

### try / catch / finally
- Network Error나 Server Error가 발생할 수 있으므로 비동기 통신은 `try / catch`로 처리한다.
    ```text
    try     오류가 발생할 수 있는 코드를 실행하는 영역
    catch   try에서 발생한 오류를 처리하는 영역
    finally 오류 발생 여부와 관계없이 마지막에 실행되는 영역
    ```
    ```javascript
    async function loadMembers() {
        loading.value = true

        try {
            const response = await getMembers()

            members.value = response.data
        } catch (error) {
            console.error(error)
        // Loading 상태를 반드시 원래 값으로 돌려야 한다면 finally를 사용할 수 있다.
        } finally {
            loading.value = false
        }
    }
    ```

### Axios 설치
- Browser에서 HTTP Request를 보내기 위한 라이브러리
    ```bash
    npm install axios
    ```