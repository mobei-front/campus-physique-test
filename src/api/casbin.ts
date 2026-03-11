/**
 * Casbin 权限管理模块 API
 */

import type {
  ApiResponse,
  CasbinGrouping,
  CasbinPolicy,
  CasbinPolicyListResp,
  CasbinStatusResp,
  EnforceResp,
  RbacCheckPermissionRequest,
  RbacRolePermissionRequest,
  RbacRoleRequest,
  SuperAdminRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/casbin'

export const casbinApi = {
  // ==================== 基础管理 ====================

  /**
   * 获取 Casbin 状态
   */
  status: (): Promise<ApiResponse<CasbinStatusResp>> => {
    return http.get<CasbinStatusResp>(`${BASE_PATH}/status`)
  },

  /**
   * 重新加载策略
   */
  reload: (): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/reload`)
  },

  /**
   * 保存策略
   */
  save: (): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/save`)
  },

  // ==================== 策略管理 ====================

  /**
   * 获取所有策略
   */
  policies: (): Promise<ApiResponse<CasbinPolicyListResp>> => {
    return http.get<CasbinPolicyListResp>(`${BASE_PATH}/policies`)
  },

  /**
   * 添加策略
   */
  addPolicy: (data: CasbinPolicy): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/policies`, data)
  },

  /**
   * 删除策略
   */
  removePolicy: (data: CasbinPolicy): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/policies`, { body: data })
  },

  // ==================== 分组策略管理 ====================

  /**
   * 获取所有分组策略
   */
  groupings: (): Promise<ApiResponse<{ groupings: CasbinGrouping[] }>> => {
    return http.get<{ groupings: CasbinGrouping[] }>(`${BASE_PATH}/groupings`)
  },

  /**
   * 添加分组策略
   */
  addGrouping: (data: CasbinGrouping): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/groupings`, data)
  },

  /**
   * 删除分组策略
   */
  removeGrouping: (data: CasbinGrouping): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/groupings`, { body: data })
  },

  // ==================== 权限检查 ====================

  /**
   * 权限检查
   */
  enforce: (data: CasbinPolicy): Promise<ApiResponse<EnforceResp>> => {
    return http.post<EnforceResp>(`${BASE_PATH}/enforce`, data)
  },

  // ==================== RBAC - 用户角色管理 ====================

  /**
   * 获取用户角色
   */
  getUserRoles: (userId: string, departmentId: string): Promise<ApiResponse<string[]>> => {
    return http.get<string[]>(`${BASE_PATH}/rbac/users/roles`, { params: { userId, departmentId } })
  },

  /**
   * 分配角色给用户
   */
  assignRole: (data: RbacRoleRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/rbac/users/roles`, data)
  },

  /**
   * 移除用户角色
   */
  removeRole: (data: RbacRoleRequest): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/rbac/users/roles`, { body: data })
  },

  // ==================== RBAC - 用户权限 ====================

  /**
   * 获取用户权限
   */
  getUserPermissions: (userId: string, departmentId: string): Promise<ApiResponse<string[]>> => {
    return http.get<string[]>(`${BASE_PATH}/rbac/users/permissions`, { params: { userId, departmentId } })
  },

  /**
   * 检查用户权限
   */
  checkUserPermission: (data: RbacCheckPermissionRequest): Promise<ApiResponse<EnforceResp>> => {
    return http.post<EnforceResp>(`${BASE_PATH}/rbac/users/check-permission`, data)
  },

  // ==================== RBAC - 角色权限 ====================

  /**
   * 获取角色权限
   */
  getRolePermissions: (roleCode: string, departmentId: string): Promise<ApiResponse<string[]>> => {
    return http.get<string[]>(`${BASE_PATH}/rbac/roles/permissions`, { params: { roleCode, departmentId } })
  },

  /**
   * 添加角色权限
   */
  addRolePermission: (data: RbacRolePermissionRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/rbac/roles/permissions`, data)
  },

  /**
   * 删除角色权限
   */
  removeRolePermission: (data: RbacRolePermissionRequest): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/rbac/roles/permissions`, { body: data })
  },

  // ==================== 超级管理员管理 ====================

  /**
   * 获取超级管理员列表
   */
  getSuperAdmins: (): Promise<ApiResponse<string[]>> => {
    return http.get<string[]>(`${BASE_PATH}/super-admin`)
  },

  /**
   * 检查是否为超级管理员
   */
  checkSuperAdmin: (userId: string): Promise<ApiResponse<{ isSuperAdmin: boolean }>> => {
    return http.get<{ isSuperAdmin: boolean }>(`${BASE_PATH}/super-admin/check`, { params: { userId } })
  },

  /**
   * 设置超级管理员
   */
  setSuperAdmin: (data: SuperAdminRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/super-admin`, data)
  },

  /**
   * 撤销超级管理员
   */
  revokeSuperAdmin: (data: SuperAdminRequest): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/super-admin`, { body: data })
  },
}
