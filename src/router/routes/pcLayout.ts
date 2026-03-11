import type { RouteRecordRaw } from 'vue-router'
import { pcProtectedRoutes, pcSystemRoutes } from './protectedRoutes'

export const pcLayoutRoutes: RouteRecordRaw[] = [
  {
    path: '/pc',
    name: 'PcLayout',
    component: () => import('@/layouts/Pc.vue'),
    children: [
      ...pcProtectedRoutes,
      ...pcSystemRoutes,
    ],
  },
]
