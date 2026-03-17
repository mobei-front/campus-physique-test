import type { Ref } from 'vue'
import { storeToRefs } from 'pinia'
import { computed } from 'vue'
import { usePermissionStore } from '@/stores'

export interface Permission {
  resource: string
  action: string
}

export interface UsePermissionReturn {
  hasPermission: (resource: string, action: string) => boolean
  hasPermissionCode: (permissionCode: string) => boolean
  hasAnyPermission: (permissions: Permission[]) => boolean
  hasAllPermissions: (permissions: Permission[]) => boolean
  checkPermissionAsync: (resource: string, action: string) => Promise<boolean>
  permissions: Ref<string[]>
  roles: Ref<string[]>
  isAdmin: Ref<boolean>
  isSuperAdmin: Ref<boolean>
  loading: Ref<boolean>
  fetchUserPermissions: () => Promise<boolean>
  fetchUserRoles: () => Promise<boolean>
  checkSuperAdmin: () => Promise<boolean>
}

export function usePermission(): UsePermissionReturn {
  const permissionStore = usePermissionStore()
  const { currentPermissionKeys, currentRoles, isSuperAdmin, contextLoading } = storeToRefs(permissionStore)

  const isAdmin = computed(() => {
    return currentRoles.value.includes('admin') || isSuperAdmin.value
  })

  async function refreshContext(): Promise<boolean> {
    return permissionStore.fetchContext(permissionStore.currentDepartmentId || undefined)
  }

  function hasPermission(resource: string, action: string): boolean {
    return permissionStore.hasPermission(resource, action)
  }

  function hasPermissionCode(permissionCode: string): boolean {
    return permissionStore.hasPermissionCode(permissionCode)
  }

  async function checkPermissionAsync(resource: string, action: string): Promise<boolean> {
    if (!permissionStore.initialized) {
      await permissionStore.initialize()
    }

    return permissionStore.hasPermission(resource, action)
  }

  function hasAnyPermission(permissionList: Permission[]): boolean {
    return permissionList.some(permission => hasPermission(permission.resource, permission.action))
  }

  function hasAllPermissions(permissionList: Permission[]): boolean {
    return permissionList.every(permission => hasPermission(permission.resource, permission.action))
  }

  return {
    hasPermission,
    hasPermissionCode,
    hasAnyPermission,
    hasAllPermissions,
    checkPermissionAsync,
    permissions: currentPermissionKeys,
    roles: currentRoles,
    isAdmin,
    isSuperAdmin,
    loading: contextLoading,
    fetchUserPermissions: refreshContext,
    fetchUserRoles: refreshContext,
    checkSuperAdmin: refreshContext,
  }
}

export function useRolePermission() {
  const permissionStore = usePermissionStore()
  const { currentRoles } = storeToRefs(permissionStore)

  const hasRole = computed(() => {
    return (role: string) => currentRoles.value.includes(role)
  })

  const hasAnyRole = computed(() => {
    return (roles: string[]) => roles.some(role => currentRoles.value.includes(role))
  })

  return {
    hasRole,
    hasAnyRole,
  }
}
