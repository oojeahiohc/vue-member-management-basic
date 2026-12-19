import { createRouter, createWebHistory } from 'vue-router'
import MemberListView from '../views/MemberListView.vue'
import MemberCreateView from '../views/MemberCreateView.vue'
import MemberDetailView from '../views/MemberDetailView.vue'
import MemberEditView from '../views/MemberEditView.vue'
import NotFoundView from '../views/NotFoundView.vue'

import LoginView from '../views/LoginView.vue'
import { useAuthStore } from '../stores/authStore'

// createRouter(): Router 객체 생성
const router = createRouter({
    // createWebHistory(): 브라우저의 방문 기록을 이용하여 URL을 관리한다.
    history: createWebHistory(),
    // routes: URL과 표시할 컴포넌트를 정의한다.
    routes: [
        { path: '/login', component: LoginView },
        {
            // path: URL 경로
            path: '/',
            redirect: '/members'
        },
        {
            path: '/members',
            // component: 해당 URL에서 표시할 컴포넌트
            meta: { requiresAuth: true },
            component: MemberListView
        },
        {
            path: '/members/new',
            meta: { requiresAuth: true },
            component: MemberCreateView
        },
        {
            path: '/members/:id', // :id => 파라미터
            meta: { requiresAuth: true },
            component: MemberDetailView
        },
        {
            path: '/members/:id/edit',
            meta: { requiresAuth: true },
            component: MemberEditView
        },
        {
            path: '/:pathMatch(.*)*',
            component: NotFoundView
        }
    ]
})

// 로그인 전 요청한 경로를 저장한다.
router.beforeEach(to => {
    if (to.meta.requiresAuth && !useAuthStore().isAuthenticated) {
        return { path: '/login', query: { redirect: to.fullPath } }
    }
})

export default router