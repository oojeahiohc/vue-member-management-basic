import { beforeEach, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'

import * as memberApi
    from '../api/memberApi'
import { useMemberStore } from './memberStore'

// 각 테스트에서 새 Pinia를 사용한다.
beforeEach(() => {
    setActivePinia(
        createPinia()
    )
})

it('회원 목록을 조회한다', async () => {
    // 실제 요청 대신 미리 정의한 회원 목록을 반환한다.
    vi.spyOn(
        memberApi,
        'getMembers'
    ).mockResolvedValue({
        data: [
            {
                member_id: 1,
                name: '홍길동'
            }
        ]
    })

    const store =
        useMemberStore()

    await store.loadMembers()

    expect(
        store.members
    ).toHaveLength(1)
})

it('삭제한 뒤 서버 목록을 다시 읽는다', async () => {
    const remove = vi.spyOn(memberApi, 'deleteMember').mockResolvedValue({})
    const get = vi.spyOn(memberApi, 'getMembers').mockResolvedValue({ data: [] })
    const store = useMemberStore()
    store.members = [{ member_id: 1, name: '홍길동' }]
    await store.removeMember(1)
    expect(remove).toHaveBeenCalledWith(1)
    expect(get).toHaveBeenCalledOnce()
    expect(store.memberCount).toBe(0)
})

it('조회 실패 후 로딩을 종료한다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => { })
    vi.spyOn(memberApi, 'getMembers').mockRejectedValue(new Error('조회 실패'))
    const store = useMemberStore()
    await store.loadMembers()
    expect(store.errorMessage).toBe('회원 목록을 불러오지 못했습니다.')
    expect(store.loading).toBe(false)
})