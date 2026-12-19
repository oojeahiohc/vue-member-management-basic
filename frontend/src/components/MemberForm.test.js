// MemberForm.test.js · 앞의 제출 테스트와 Props 테스트를 함께 실행한다.
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import MemberForm from './MemberForm.vue'

describe('MemberForm', () => {
    it('입력한 회원 정보를 submit한다', async () => {
        // 입력 폼을 마운트하고 회원 정보를 입력한다.
        const wrapper = mount(MemberForm)

        await wrapper.get('#member-name').setValue('홍길동')

        await wrapper.get('#member-age').setValue('28')

        await wrapper.get('#member-gender').setValue('남성')

        await wrapper.get('#member-region').setValue('대구')

        await wrapper.get('form').trigger('submit')

        expect(
            wrapper.emitted('submit')
        ).toBeTruthy()

        expect(
            // 첫 번째 제출 이벤트에 담긴 객체를 비교한다.
            wrapper.emitted('submit')[0][0]
        ).toEqual({
            name: '홍길동',
            age: 28,
            gender: '남성',
            region: '대구'
        })
    })

    // 수정 대상의 이름이 입력란에 표시되는지 확인한다.
    it('수정 회원 정보를 표시한다', () => {
        const wrapper = mount(
            MemberForm,
            {
                props: {
                    member: {
                        member_id: 2,
                        name: '김철수',
                        age: 31,
                        gender: '남성',
                        region: '대전'
                    }
                }
            }
        )

        expect(
            wrapper.get(
                '#member-name'
            ).element.value
        ).toBe('김철수')
    })
})