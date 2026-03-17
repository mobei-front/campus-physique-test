import 'vue-router'

export interface RouteMeta {
  title?: string
  icon?: string
  requiresAuth?: boolean
  permissions?: string[]
  roles?: string[]
  hidden?: boolean
  keepAlive?: boolean
  breadcrumb?: boolean
  closable?: boolean
  affix?: boolean
}

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    icon?: string
    requiresAuth?: boolean
    permissions?: string[]
    roles?: string[]
    hidden?: boolean
    keepAlive?: boolean
    breadcrumb?: boolean
    closable?: boolean
    affix?: boolean
  }
}

export const WHITE_LIST = ['/auth/login', '/auth/casLogin', '/auth/register', '/403', '/404']
