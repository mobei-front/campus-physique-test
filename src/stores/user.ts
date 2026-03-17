/**
 * 用户状态管理
 */

import type { ChangePasswordRequest, LoginRequest, RegisterRequest, UpdateUserRequest, UserResp } from '@/api'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { authApi, profileApi, tokenManager } from '@/api'
import { usePermissionStore } from './permission'
import { useStudentStore } from './student'

export interface UserState {
  user: UserResp | null
  accessToken: string | null
  refreshToken: string | null
  loading: boolean
  error: string | null
}

export const useUserStore = defineStore('user', () => {
  // ==================== State ====================

  /** 用户信息 */
  const user = ref<UserResp | null>(null)

  /** Access Token */
  const accessToken = ref<string | null>(tokenManager.getAccessToken())

  /** Refresh Token */
  const refreshToken = ref<string | null>(tokenManager.getRefreshToken())

  /** 登录加载状态 */
  const loading = ref(false)

  /** 错误信息 */
  const error = ref<string | null>(null)

  // ==================== Getters ====================

  /** 是否已登录 */
  const isLoggedIn = computed(() => !!accessToken.value && !!user.value)

  /** 用户显示名称 */
  const displayName = computed(() => user.value?.nickName || user.value?.userName || '')

  /** 用户头像 */
  const avatar = computed(() => user.value?.avatar || '')

  /** 用户角色 */
  const userRole = computed(() => user.value?.role || '')

  // ==================== Actions ====================

  /**
   * 用户登录
   */
  async function login(credentials: LoginRequest): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await authApi.login(credentials)

      if (response.code === 0 && response.data) {
        const { accessToken: at, refreshToken: rt, user: userInfo } = response.data

        // 保存到状态
        accessToken.value = at
        refreshToken.value = rt
        user.value = userInfo

        // 保存到本地存储
        tokenManager.setTokens(at, rt)
        tokenManager.setUser(userInfo)

        return true
      }
      else {
        error.value = response.message
        return false
      }
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : '登录失败'
      return false
    }
    finally {
      loading.value = false
    }
  }

  /**
   * 用户注册
   */
  async function register(data: RegisterRequest): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await authApi.register(data)

      if (response.code === 0 && response.data) {
        // 注册成功，可以自动登录或提示用户登录
        return true
      }
      else {
        error.value = response.message
        return false
      }
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : '注册失败'
      return false
    }
    finally {
      loading.value = false
    }
  }

  /**
   * 用户登出
   */
  async function logout(): Promise<void> {
    const permissionStore = usePermissionStore()
    const studentStore = useStudentStore()

    try {
      await authApi.logout()
    }
    catch {
      // 即使登出接口失败，也清除本地状态
    }
    finally {
      // 清除状态
      accessToken.value = null
      refreshToken.value = null
      user.value = null
      error.value = null
      permissionStore.clearContext()
      permissionStore.clearPermissions()
      studentStore.clear()

      // 清除本地存储
      tokenManager.clearTokens()
    }
  }

  /**
   * 刷新令牌
   */
  async function refresh(): Promise<boolean> {
    const rt = refreshToken.value
    if (!rt) {
      return false
    }

    try {
      const response = await authApi.refresh({ refreshToken: rt })

      if (response.code === 0 && response.data) {
        const { accessToken: at, refreshToken: newRt, user: userInfo } = response.data

        accessToken.value = at
        refreshToken.value = newRt
        user.value = userInfo

        tokenManager.setTokens(at, newRt)
        tokenManager.setUser(userInfo)

        return true
      }

      return false
    }
    catch {
      // 刷新失败，清除状态
      accessToken.value = null
      refreshToken.value = null
      user.value = null
      tokenManager.clearTokens()

      return false
    }
  }

  /**
   * 获取用户资料
   */
  async function fetchProfile(): Promise<boolean> {
    if (!accessToken.value) {
      return false
    }

    loading.value = true

    try {
      const response = await profileApi.get()

      if (response.code === 0 && response.data) {
        user.value = response.data
        tokenManager.setUser(response.data)
        return true
      }

      return false
    }
    catch {
      return false
    }
    finally {
      loading.value = false
    }
  }

  /**
   * 更新用户资料
   */
  async function updateProfile(data: UpdateUserRequest): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.update(data)

      if (response.code === 0 && response.data) {
        user.value = response.data
        tokenManager.setUser(response.data)
        return true
      }
      else {
        error.value = response.message
        return false
      }
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : '更新失败'
      return false
    }
    finally {
      loading.value = false
    }
  }

  /**
   * 修改密码
   */
  async function changePassword(data: ChangePasswordRequest): Promise<boolean> {
    loading.value = true
    error.value = null

    try {
      const response = await profileApi.changePassword(data)

      if (response.code === 0) {
        return true
      }
      else {
        error.value = response.message
        return false
      }
    }
    catch (err) {
      error.value = err instanceof Error ? err.message : '修改密码失败'
      return false
    }
    finally {
      loading.value = false
    }
  }

  /**
   * 从本地存储恢复用户状态
   */
  function restoreFromStorage(): void {
    const token = tokenManager.getAccessToken()
    const rt = tokenManager.getRefreshToken()
    const savedUser = tokenManager.getUser() as UserResp | null

    if (token && savedUser) {
      accessToken.value = token
      refreshToken.value = rt
      user.value = savedUser
    }
  }

  /**
   * 清除错误
   */
  function clearError(): void {
    error.value = null
  }

  /**
   * 初始化用户权限和角色
   */
  async function initializePermissions(): Promise<void> {
    if (!user.value?.id)
      return

    try {
      const permissionStore = usePermissionStore()
      await permissionStore.initialize()
    }
    catch (error) {
      console.error('初始化权限失败:', error)
    }
  }

  // 初始化时尝试恢复状态
  restoreFromStorage()

  return {
    // State
    user,
    accessToken,
    refreshToken,
    loading,
    error,

    // Getters
    isLoggedIn,
    displayName,
    avatar,
    userRole,

    // Actions
    login,
    register,
    logout,
    refresh,
    fetchProfile,
    updateProfile,
    changePassword,
    restoreFromStorage,
    clearError,
    initializePermissions,
  }
})

// HMR 支持
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
