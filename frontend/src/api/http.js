// 공통 API 주소로 Axios 인스턴스를 만든다.
import axios from 'axios'

// axios.create(): 공통 baseURL이나 Header 등을 설정한 Axios 인스턴스를 만들 수 있다.
const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL
})

export default http