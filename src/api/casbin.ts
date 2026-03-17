/**
 * Casbin 权限管理模块 API
 */

import type {
  ApiResponse,
  CasbinContextResp,
  CasbinDataPermission,
  CasbinDataPermissionRequest,
  CasbinGrouping,
  CasbinGroupingListResp,
  CasbinPolicy,
  CasbinPolicyListResp,
  CasbinResolveDataScopeRequest,
  CasbinResolveDataScopeResp,
  CasbinRolePermissionsResp,
  CasbinStatusResp,
  CasbinSuperAdminListResp,
  CasbinUserPermissionsResp,
  CasbinUserRolesResp,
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

  /**
   * 获取当前登录用户的权限上下文
   */
  getContext: (departmentId?: string): Promise<ApiResponse<CasbinContextResp>> => {
    return http.get<CasbinContextResp>(`${BASE_PATH}/context`, { params: { departmentId } })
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
  groupings: (): Promise<ApiResponse<CasbinGroupingListResp>> => {
    return http.get<CasbinGroupingListResp>(`${BASE_PATH}/groupings`)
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
  getUserRoles: (userId: string, departmentId: string): Promise<ApiResponse<CasbinUserRolesResp>> => {
    return http.get<CasbinUserRolesResp>(`${BASE_PATH}/rbac/users/roles`, { params: { userId, departmentId } })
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
  getUserPermissions: (userId: string, departmentId: string): Promise<ApiResponse<CasbinUserPermissionsResp>> => {
    return http.get<CasbinUserPermissionsResp>(`${BASE_PATH}/rbac/users/permissions`, { params: { userId, departmentId } })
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
  getRolePermissions: (roleCode: string, departmentId: string): Promise<ApiResponse<CasbinRolePermissionsResp>> => {
    return http.get<CasbinRolePermissionsResp>(`${BASE_PATH}/rbac/roles/permissions`, { params: { roleCode, departmentId } })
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

  /**
   * 获取角色数据权限
   */
  getRoleDataPermissions: (roleCode: string, departmentId: string): Promise<ApiResponse<CasbinDataPermission[]>> => {
    return http.get<CasbinDataPermission[]>(`${BASE_PATH}/rbac/data-permissions`, { params: { roleCode, departmentId } })
  },

  /**
   * 配置角色数据权限
   */
  addDataPermission: (data: CasbinDataPermissionRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/rbac/data-permissions`, data)
  },

  /**
   * 删除角色数据权限
   */
  removeDataPermission: (data: CasbinDataPermissionRequest): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/rbac/data-permissions`, { body: data })
  },

  /**
   * 获取用户数据权限
   */
  getUserDataPermissions: (userId: string, departmentId: string): Promise<ApiResponse<CasbinDataPermission[]>> => {
    return http.get<CasbinDataPermission[]>(`${BASE_PATH}/rbac/users/data-permissions`, { params: { userId, departmentId } })
  },

  /**
   * 解析用户有效数据范围
   */
  resolveUserDataScope: (data: CasbinResolveDataScopeRequest): Promise<ApiResponse<CasbinResolveDataScopeResp>> => {
    return http.post<CasbinResolveDataScopeResp>(`${BASE_PATH}/rbac/users/resolve-data-scope`, data)
  },

  // ==================== 超级管理员管理 ====================

  /**
   * 获取超级管理员列表
   */
  getSuperAdmins: (): Promise<ApiResponse<CasbinSuperAdminListResp>> => {
    return http.get<CasbinSuperAdminListResp>(`${BASE_PATH}/super-admin`)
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
