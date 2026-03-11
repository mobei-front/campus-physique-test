import type { RouteRecordRaw } from 'vue-router'
import { mobileLayout } from './mobileLayout'
import { pcLayoutRoutes } from './pcLayout'

export const WHITE_LIST = ['/auth/login', '/auth/casLogin', '/auth/register', '/404']

const publicRoutes: RouteRecordRaw[] = [
  {
    path: '',
    component: () => import('@/layouts/default.vue'),
    children: [
      {
        path: '',
        component: () => import('@/views/index.vue'),
      },
      {
        path: 'auth',
        children: [
          {
            path: 'login',
            name: 'Login',
            component: () => import('@/views/auth/login.vue'),
            meta: { title: '登录', requiresAuth: false },
          },
          {
            path: 'casLogin',
            name: 'CasLogin',
            component: () => import('@/views/auth/casLogin.vue'),
            meta: { title: 'CAS登录', requiresAuth: false },
          },
        ],
      },
    ],
  },
]

const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  ...pcLayoutRoutes,
  ...mobileLayout,
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/404.vue'),
    meta: { title: '页面不存在' },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404',
  },
]

export default routes
