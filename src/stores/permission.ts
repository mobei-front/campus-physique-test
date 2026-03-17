import type {
  CasbinContextResp,
  CasbinDataPermission,
  CasbinDepartment,
  CasbinPolicy,
  PermissionGroupResp,
} from '@/api'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { casbinApi, roleApi, tokenManager } from '@/api'

const EMPTY_UUID = '00000000-0000-0000-0000-000000000000'

export const usePermissionStore = defineStore('permission', () => {
  const permissionGroups = ref<PermissionGroupResp[]>([])
  const permissionLoading = ref(false)
  const permissionError = ref<string | null>(null)

  const contextLoading = ref(false)
  const contextError = ref<string | null>(null)
  const initialized = ref(false)

  const departments = ref<CasbinDepartment[]>([])
  const currentDepartmentId = ref<string | null>(normalizeDepartmentId(tokenManager.getDepartmentId()))
  const primaryDepartmentId = ref<string | null>(null)
  const currentRoles = ref<string[]>([])
  const currentPermissionKeys = ref<string[]>([])
  const currentPermissions = ref<CasbinPolicy[]>([])
  const currentDataPermissions = ref<CasbinDataPermission[]>([])
  const isSuperAdmin = ref(false)

  const allPermissions = computed(() => {
    return permissionGroups.value.flatMap(group => group.permissions)
  })

  const permissionMap = computed(() => {
    const map = new Map<string, string>()
    allPermissions.value.forEach((permission) => {
      map.set(permission.code, permission.name)
    })
    return map
  })

  const activeDepartment = computed(() => {
    return departments.value.find(department => department.id === currentDepartmentId.value) || null
  })

  const hasDepartmentContext = computed(() => {
    return !!currentDepartmentId.value
  })

  async function fetchPermissions(force = false): Promise<boolean> {
    if (!force && permissionGroups.value.length > 0) {
      return true
    }

    permissionLoading.value = true
    permissionError.value = null

    try {
      const response = await roleApi.permissions()
      if (response.code === 0 && response.data) {
        permissionGroups.value = response.data
        return true
      }

      permissionError.value = response.message
      return false
    }
    catch (error) {
      permissionError.value = error instanceof Error ? error.message : '获取权限目录失败'
      return false
    }
    finally {
      permissionLoading.value = false
    }
  }

  async function fetchContext(departmentId?: string): Promise<boolean> {
    contextLoading.value = true
    contextError.value = null

    try {
      const preferredDepartmentId = departmentId || currentDepartmentId.value || undefined
      const response = await casbinApi.getContext(preferredDepartmentId)
      if (response.code !== 0 || !response.data) {
        contextError.value = response.message
        return false
      }

      applyContext(response.data)
      initialized.value = true
      return true
    }
    catch (error) {
      contextError.value = error instanceof Error ? error.message : '获取权限上下文失败'
      return false
    }
    finally {
      contextLoading.value = false
    }
  }

  async function initialize(force = false): Promise<boolean> {
    if (initialized.value && !force) {
      return true
    }

    await fetchPermissions()
    return fetchContext(currentDepartmentId.value || undefined)
  }

  async function switchDepartment(departmentId: string): Promise<boolean> {
    return fetchContext(departmentId)
  }

  function applyContext(context: CasbinContextResp): void {
    departments.value = context.departments || []
    primaryDepartmentId.value = normalizeDepartmentId(context.primaryDepartmentId)
    currentDepartmentId.value = normalizeDepartmentId(context.departmentId) || primaryDepartmentId.value
    currentRoles.value = context.roles || []
    currentPermissionKeys.value = context.permissionKeys || []
    currentPermissions.value = context.permissions || []
    currentDataPermissions.value = context.dataPermissions || []
    isSuperAdmin.value = context.isSuperAdmin

    if (currentDepartmentId.value) {
      tokenManager.setDepartmentId(currentDepartmentId.value)
    }
    else {
      tokenManager.clearDepartmentId()
    }
  }

  function hasPermissionCode(permissionCode: string): boolean {
    if (!permissionCode || isSuperAdmin.value) {
      return true
    }

    if (currentPermissionKeys.value.includes(permissionCode)) {
      return true
    }

    const [resource = '*', action = '*'] = permissionCode.split(':')
    return currentPermissionKeys.value.includes(`${resource}:*`)
      || currentPermissionKeys.value.includes(`*:${action}`)
      || currentPermissionKeys.value.includes('*:*')
  }

  function hasPermission(resource: string, action: string): boolean {
    return hasPermissionCode(`${resource}:${action}`)
  }

  function hasAnyPermissionCodes(permissionCodes: string[]): boolean {
    if (permissionCodes.length === 0) {
      return true
    }
    return permissionCodes.some(permissionCode => hasPermissionCode(permissionCode))
  }

  function getPermissionName(code: string): string {
    return permissionMap.value.get(code) || code
  }

  function clearPermissions(): void {
    permissionGroups.value = []
    permissionError.value = null
  }

  function clearContext(): void {
    initialized.value = false
    contextError.value = null
    departments.value = []
    currentDepartmentId.value = null
    primaryDepartmentId.value = null
    currentRoles.value = []
    currentPermissionKeys.value = []
    currentPermissions.value = []
    currentDataPermissions.value = []
    isSuperAdmin.value = false
    tokenManager.clearDepartmentId()
  }

  function normalizeDepartmentId(departmentId?: string | null): string | null {
    if (!departmentId || departmentId === EMPTY_UUID) {
      return null
    }
    return departmentId
  }

  return {
    permissionGroups,
    permissionLoading,
    permissionError,
    contextLoading,
    contextError,
    initialized,
    departments,
    currentDepartmentId,
    primaryDepartmentId,
    currentRoles,
    currentPermissionKeys,
    currentPermissions,
    currentDataPermissions,
    isSuperAdmin,
    activeDepartment,
    hasDepartmentContext,
    allPermissions,
    permissionMap,
    fetchPermissions,
    fetchContext,
    initialize,
    switchDepartment,
    hasPermissionCode,
    hasPermission,
    hasAnyPermissionCodes,
    getPermissionName,
    clearPermissions,
    clearContext,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePermissionStore, import.meta.hot))
}
