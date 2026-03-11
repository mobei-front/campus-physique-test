import type { RouteRecordRaw } from 'vue-router'
import { mobileProtectedRoutes } from './protectedRoutes'

export const mobileLayout: RouteRecordRaw[] = [
  {
    path: '/mobile',
    name: 'MobileLayout',
    component: () => import('@/layouts/Mobile.vue'),
    children: [
      ...mobileProtectedRoutes,
    ],
  },
]
