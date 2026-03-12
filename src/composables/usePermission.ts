import type { Ref } from 'vue'
import { computed, ref } from 'vue'
import { casbinApi } from '@/api'
import { useUserStore } from '@/stores'

export interface Permission {
  resource: string
  action: string
}

export interface UsePermissionReturn {
  hasPermission: (resource: string, action: string) => boolean
  hasAnyPermission: (permissions: Permission[]) => boolean
  hasAllPermissions: (permissions: Permission[]) => boolean
  checkPermissionAsync: (resource: string, action: string) => Promise<boolean>
  permissions: Ref<string[]>
  roles: Ref<string[]>
  isAdmin: Ref<boolean>
  isSuperAdmin: Ref<boolean>
  loading: Ref<boolean>
  fetchUserPermissions: () => Promise<void>
  fetchUserRoles: () => Promise<void>
  checkSuperAdmin: () => Promise<void>
}

export function usePermission(): UsePermissionReturn {
  const userStore = useUserStore()

  const userPermissions = ref<string[]>([])
  const userRoles = ref<string[]>([])
  const loading = ref(false)
  const isSuperAdmin = ref(false)

  const permissions = computed(() => userPermissions.value)

  const roles = computed(() => userRoles.value)

  const isAdmin = computed(() => {
    return roles.value.some(role => ['admin', 'super_admin'].includes(role)) || isSuperAdmin.value
  })

  async function checkSuperAdmin(): Promise<void> {
    if (!userStore.user?.id)
      return

    try {
      const response = await casbinApi.checkSuperAdmin(userStore.user.id)
      if (response.code === 0 && response.data) {
        isSuperAdmin.value = response.data.isSuperAdmin
      }
    }
    catch (error) {
      console.error('检查超级管理员状态失败:', error)
    }
  }

  async function fetchUserPermissions(): Promise<void> {
    if (!userStore.user?.id)
      return

    loading.value = true
    try {
      const departmentId = 'default'
      const response = await casbinApi.getUserPermissions(userStore.user.id, departmentId)
      if (response.code === 0 && response.data) {
        userPermissions.value = response.data
      }
    }
    catch (error) {
      console.error('获取用户权限失败:', error)
    }
    finally {
      loading.value = false
    }
  }

  async function fetchUserRoles(): Promise<void> {
    if (!userStore.user?.id)
      return

    loading.value = true
    try {
      const departmentId = 'default'
      const response = await casbinApi.getUserRoles(userStore.user.id, departmentId)
      if (response.code === 0 && response.data) {
        userRoles.value = response.data
      }
    }
    catch (error) {
      console.error('获取用户角色失败:', error)
    }
    finally {
      loading.value = false
    }
  }

  function hasPermission(resource: string, action: string): boolean {
    if (isAdmin.value || isSuperAdmin.value)
      return true

    const permissionKey = `${resource}:${action}`
    return permissions.value.includes(permissionKey)
      || permissions.value.includes(`${resource}:*`)
      || permissions.value.includes('*:*')
  }

  async function checkPermissionAsync(resource: string, action: string): Promise<boolean> {
    if (isAdmin.value || isSuperAdmin.value)
      return true

    if (!userStore.user?.id)
      return false

    try {
      const departmentId = 'default'
      const response = await casbinApi.checkUserPermission({
        userId: userStore.user.id,
        departmentId,
        resource,
        action,
      })
      return response.code === 0 && response.data?.allowed === true
    }
    catch (error) {
      console.error('权限检查失败:', error)
      return false
    }
  }

  function hasAnyPermission(permissionList: Permission[]): boolean {
    if (isAdmin.value || isSuperAdmin.value)
      return true

    return permissionList.some(
      p => hasPermission(p.resource, p.action),
    )
  }

  function hasAllPermissions(permissionList: Permission[]): boolean {
    if (isAdmin.value || isSuperAdmin.value)
      return true

    return permissionList.every(
      p => hasPermission(p.resource, p.action),
    )
  }

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    checkPermissionAsync,
    permissions,
    roles,
    isAdmin,
    isSuperAdmin,
    loading,
    fetchUserPermissions,
    fetchUserRoles,
    checkSuperAdmin,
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
