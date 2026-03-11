import type { PermissionGroupResp } from '@/api'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { roleApi } from '@/api'

export const usePermissionStore = defineStore('permission', () => {
  const permissionGroups = ref<PermissionGroupResp[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const allPermissions = computed(() => {
    return permissionGroups.value.flatMap(group => group.permissions)
  })

  const permissionMap = computed(() => {
    const map = new Map<string, string>()
    allPermissions.value.forEach((p) => {
      map.set(p.code, p.name)
    })
    return map
  })

  async function fetchPermissions(): Promise<boolean> {
    if (permissionGroups.value.length > 0) {
      return true
    }

    loading.value = true
    error.value = null

    try {
      const response = await roleApi.permissions()
      if (response.code === 0 && response.data) {
        permissionGroups.value = response.data
        return true
      }
      return false
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : '获取权限列表失败'
      return false
    }
    finally {
      loading.value = false
    }
  }

  function getPermissionName(code: string): string {
    return permissionMap.value.get(code) || code
  }

  function clearPermissions(): void {
    permissionGroups.value = []
    error.value = null
  }

  return {
    permissionGroups,
    allPermissions,
    permissionMap,
    loading,
    error,
    fetchPermissions,
    getPermissionName,
    clearPermissions,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePermissionStore, import.meta.hot))
}
