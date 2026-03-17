import type { Router } from 'vue-router'
import { useBreakpoints } from '@vueuse/core'
import { createRouter, createWebHistory } from 'vue-router'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { usePermissionStore } from '@/stores/permission'
import { useStudentStore } from '@/stores/student'
import { useUserStore } from '@/stores/user'
import routes from './routes'
import { WHITE_LIST } from './types'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

function isMobileDevice(): boolean {
  const breakpoints = useBreakpoints({
    md: 768,
  })
  return breakpoints.smaller('md').value
}

/**
 * 获取默认跳转路径
 */
function getDefaultPath(): string {
  return isMobileDevice() ? '/mobile/dashboard' : '/pc/dashboard'
}

function setupLoadingGuards(router: Router): void {
  router.beforeEach(() => {
    const { loadingBar } = useNaiveUIHooks()
    loadingBar.start()
  })

  router.afterEach(() => {
    const { loadingBar } = useNaiveUIHooks()
    loadingBar.finish()
  })

  router.onError(() => {
    const { loadingBar } = useNaiveUIHooks()
    loadingBar.error()
  })
}

function setupAuthGuards(router: Router): void {
  router.beforeEach(async (to, from, next) => {
    const userStore = useUserStore()
    const permissionStore = usePermissionStore()
    const studentStore = useStudentStore()

    const isAuthenticated = userStore.isLoggedIn
    const requiresAuth = to.meta.requiresAuth !== false
    const isWhiteList = WHITE_LIST.includes(to.path) || to.path === '/'

    // 根路径重定向到对应设备的默认页面
    if (to.path === '/') {
      next({ path: getDefaultPath() })
      return
    }

    // 已登录用户访问登录页，重定向到对应设备的首页
    if (isAuthenticated && to.path === '/auth/login') {
      next({ path: getDefaultPath() })
      return
    }

    // 移动端和PC端路由互斥检查
    if (isAuthenticated) {
      const isMobile = isMobileDevice()
      const isMobileRoute = to.path.startsWith('/mobile')
      const isPcRoute = to.path.startsWith('/pc')

      // 如果是移动设备访问PC路由，重定向到对应的移动端路由
      if (isMobile && isPcRoute) {
        const mobilePath = to.path.replace('/pc', '/mobile')
        next({ path: mobilePath })
        return
      }

      // 如果是PC设备访问移动端路由，重定向到对应的PC端路由
      if (!isMobile && isMobileRoute) {
        const pcPath = to.path.replace('/mobile', '/pc')
        next({ path: pcPath })
        return
      }
    }

    if (isAuthenticated) {
      if (!userStore.user && !isWhiteList) {
        const success = await userStore.fetchProfile()
        if (!success) {
          next({ path: '/auth/login', query: { redirect: to.fullPath } })
          return
        }

        await userStore.initializePermissions()
      }
      else if (!permissionStore.initialized && !isWhiteList) {
        await userStore.initializePermissions()
      }

      const forceProfilePath = isMobileDevice() ? '/mobile/profile' : '/pc/profile'
      if (userStore.userRole === 'student' && !isWhiteList) {
        await studentStore.fetchCurrent()
        if (studentStore.requiresStatusNoCompletion && to.path !== forceProfilePath) {
          next({ path: forceProfilePath, query: { forceStatusNo: '1' } })
          return
        }
      }

      // 权限检查
      if (to.meta.permissions && !isWhiteList) {
        const routePermissions = to.meta.permissions as string[]
        if (!permissionStore.hasAnyPermissionCodes(routePermissions)) {
          next({ path: '/403' })
          return
        }
      }

      next()
    }
    else {
      if (requiresAuth && !isWhiteList) {
        next({ path: '/auth/login', query: { redirect: to.fullPath } })
        return
      }

      next()
    }
  })
}

function setupUnauthorizedHandler(): void {
  window.addEventListener('auth:unauthorized', () => {
    const userStore = useUserStore()
    userStore.logout()
    router.push('/auth/login')
  })
}

export function setupRouterGuards(): void {
  setupLoadingGuards(router)
  setupAuthGuards(router)
  setupUnauthorizedHandler()
}

export default router
