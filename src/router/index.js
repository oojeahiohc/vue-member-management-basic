import { createRouter, createWebHistory } from 'vue-router'
import MemberListView from '../views/MemberListView.vue'
import MemberCreateView from '../views/MemberCreateView.vue'
import MemberDetailView from '../views/MemberDetailView.vue'
import MemberEditView from '../views/MemberEditView.vue'
import NotFoundView from '../views/NotFoundView.vue'

// createRouter(): Router 객체 생성
const router = createRouter({
    // createWebHistory(): 브라우저의 방문 기록을 이용하여 URL을 관리한다.
    history: createWebHistory(),
    // routes: URL과 표시할 컴포넌트를 정의한다.
    routes: [
        {
            // path: URL 경로
            path: '/',
            redirect: '/members'
        },
        {
            path: '/members',
            // component: 해당 URL에서 표시할 컴포넌트
            component: MemberListView
        },
        {
            path: '/members/new',
            component: MemberCreateView
        },
        {
            path: '/members/:id', // :id => 파라미터
            component: MemberDetailView
        },
        {
            path: '/members/:id/edit',
            component: MemberEditView
        },
        {
            path: '/:pathMatch(.*)*',
            component: NotFoundView
        }
    ]
})

export default router