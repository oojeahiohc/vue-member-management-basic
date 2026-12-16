// 회원 요청을 함수로 나눈다. 서버에서 받은 회원 번호는 member_id로 읽는다.
import http from './http'

export function getMembers() {
    return http.get('/members')
}

export function getMember(id) {
    return http.get('/members/' + id)
}

export function createMember(member) {
    return http.post('/members', member)
}

export function updateMember(id, member) {
    return http.put('/members/' + id, member)
}

export function deleteMember(id) {
    return http.delete('/members/' + id)
}