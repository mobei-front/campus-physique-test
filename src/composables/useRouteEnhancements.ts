import type { RouteRecordRaw } from 'vue-router'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

/**
 * 路由增强功能 composable
 * 提供过渡动画、面包屑导航和权限控制
 */
export function useRouteEnhancements() {
  const route = useRoute()
  const router = useRouter()

  /**
   * 生成面包屑导航
   */
  const breadcrumbs = computed(() => {
    const matched = route.matched.filter(item => item.meta && item.meta.title)
    const crumbs = matched.map((item) => {
      return {
        path: item.path,
        title: item.meta?.title as string,
        icon: item.meta?.icon as string | undefined,
        breadcrumb: item.meta?.breadcrumb !== false,
      }
    })

    // 添加首页
    if (route.path !== '/' && route.path !== '/pc/dashboard') {
      crumbs.unshift({
        path: '/pc/dashboard',
        title: '首页',
        icon: 'i-carbon-home',
        breadcrumb: true,
      })
    }

    return crumbs
  })

  /**
   * 页面过渡动画名称
   */
  const transitionName = computed(() => {
    const transition = route.meta?.transition as string | undefined
    return transition || 'fade-slide'
  })

  /**
   * 路由标题
   */
  const pageTitle = computed(() => {
    const title = route.meta?.title as string | undefined
    return title ? `${title} - 物理测试管理系统` : '物理测试管理系统'
  })

  /**
   * 是否需要显示面包屑
   */
  const showBreadcrumb = computed(() => {
    return route.meta?.breadcrumb !== false && breadcrumbs.value.length > 0
  })

  /**
   * 是否需要权限
   */
  const requiresAuth = computed(() => {
    return route.meta?.requiresAuth !== false
  })

  /**
   * 检查路由权限
   */
  function checkPermission(permissions: string[]): boolean {
    const routePermissions = route.meta?.permissions as string[] | undefined
    if (!routePermissions || routePermissions.length === 0) {
      return true
    }
    return routePermissions.some(p => permissions.includes(p))
  }

  /**
   * 检查角色权限
   */
  function checkRole(roles: string[]): boolean {
    const routeRoles = route.meta?.roles as string[] | undefined
    if (!routeRoles || routeRoles.length === 0) {
      return true
    }
    return routeRoles.some(r => roles.includes(r))
  }

  /**
   * 刷新当前路由
   */
  async function refreshRoute(): Promise<void> {
    const { path, query } = route
    await router.replace({
      path: `/redirect${path}`,
      query,
    })
  }

  /**
   * 关闭当前页面并返回上一页
   */
  function closeCurrentPage(): void {
    router.back()
  }

  return {
    breadcrumbs,
    transitionName,
    pageTitle,
    showBreadcrumb,
    requiresAuth,
    checkPermission,
    checkRole,
    refreshRoute,
    closeCurrentPage,
  }
}

/**
 * 路由工具函数
 */
export function getRoutePaths(routes: RouteRecordRaw[], parentPath = ''): string[] {
  const paths: string[] = []
  for (const route of routes) {
    const fullPath = parentPath + route.path
    paths.push(fullPath)
    if (route.children) {
      paths.push(...getRoutePaths(route.children, `${fullPath}/`))
    }
  }
  return paths
}

/**
 * 查找路由配置
 */
export function findRouteByName(routes: RouteRecordRaw[], name: string): RouteRecordRaw | undefined {
  for (const route of routes) {
    if (route.name === name) {
      return route
    }
    if (route.children) {
      const found = findRouteByName(route.children, name)
      if (found)
        return found
    }
  }
  return undefined
}
