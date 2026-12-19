// 로그인 폼을 서버가 받는 형식으로 전송한다.
import http from './http'

export function login(formData) {
    return http.post(
        '/token',
        formData,
        {
            headers: {
                'Content-Type':
                    'application/x-www-form-urlencoded'
            }
        }
    )
}