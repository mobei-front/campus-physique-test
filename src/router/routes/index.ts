import type { RouteRecordRaw } from 'vue-router'
import { mobileLayout } from './mobileLayout'
import { pcLayoutRoutes } from './pcLayout'

export const WHITE_LIST = ['/auth/login', '/auth/casLogin', '/auth/register', '/403', '/404']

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

const redirectRoute: RouteRecordRaw = {
  path: '/redirect/:path(.*)',
  name: 'Redirect',
  component: {
    template: '<div></div>',
    beforeRouteEnter(to, from, next) {
      next((vm) => {
        vm.$router.replace(`/${to.params.path as string}`)
      })
    },
  },
  meta: { title: '重定向', requiresAuth: false },
}

const routes: RouteRecordRaw[] = [
  ...publicRoutes,
  ...pcLayoutRoutes,
  ...mobileLayout,
  redirectRoute,
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/403.vue'),
    meta: { title: '无权访问' },
  },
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
