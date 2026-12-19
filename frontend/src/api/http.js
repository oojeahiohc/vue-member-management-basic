// 공통 API 주소로 Axios 인스턴스를 만든다.
import axios from 'axios'
import { useAuthStore } from '../stores/authStore'

// axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스를 만들 수 있다.
const http = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })

// 로그인 요청을 제외한 회원 요청에 토큰을 첨부한다.
http.interceptors.request.use(config => {
    const token = useAuthStore().accessToken
    if (token && config.url !== '/token') {
        config.headers.Authorization = 'Bearer ' + token
    }
    return config
})

// 만료된 토큰으로 보낸 요청만 로그아웃 처리한다.
http.interceptors.response.use(response => response, error => {
    const auth = useAuthStore()
    if (error.response?.status === 401 && auth.accessToken &&
        error.config?.headers?.Authorization === 'Bearer ' + auth.accessToken) {
        auth.logout()
        location.replace('/login?redirect=' + encodeURIComponent(location.pathname))
    }
    return Promise.reject(error)
})

export default http