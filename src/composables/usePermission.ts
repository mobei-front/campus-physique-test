import type { Ref } from 'vue'
import { computed } from 'vue'
import { useUserStore } from '@/stores'

export interface Permission {
  resource: string
  action: string
}

export interface UsePermissionReturn {
  hasPermission: (resource: string, action: string) => boolean
  hasAnyPermission: (permissions: Permission[]) => boolean
  hasAllPermissions: (permissions: Permission[]) => boolean
  permissions: Ref<string[]>
  roles: Ref<string[]>
  isAdmin: Ref<boolean>
}

export function usePermission(): UsePermissionReturn {
  const userStore = useUserStore()

  const permissions = computed(() => {
    const user = userStore.user
    if (!user)
      return []
    return (user as unknown as { permissions?: string[] }).permissions || []
  })

  const roles = computed(() => {
    const user = userStore.user
    if (!user)
      return []
    const role = userStore.userRole
    return role ? [role] : []
  })

  const isAdmin = computed(() => {
    return roles.value.includes('admin') || roles.value.includes('super_admin')
  })

  function hasPermission(resource: string, action: string): boolean {
    if (isAdmin.value)
      return true

    const permissionKey = `${resource}:${action}`
    return permissions.value.includes(permissionKey)
  }

  function hasAnyPermission(permissionList: Permission[]): boolean {
    if (isAdmin.value)
      return true

    return permissionList.some(
      p => hasPermission(p.resource, p.action),
    )
  }

  function hasAllPermissions(permissionList: Permission[]): boolean {
    if (isAdmin.value)
      return true

    return permissionList.every(
      p => hasPermission(p.resource, p.action),
    )
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    permissions,
    roles,
    isAdmin,
  }
}

export function useRolePermission() {
  const userStore = useUserStore()

  const hasRole = computed(() => {
    return (role: string) => userStore.userRole === role
  })

  const hasAnyRole = computed(() => {
    return (roles: string[]) => roles.includes(userStore.userRole)
  })

  return {
    hasRole,
    hasAnyRole,
  }
}
