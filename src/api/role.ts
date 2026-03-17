/**
 * 角色管理模块 API
 */

import type {
  AddUserRoleRequest,
  ApiResponse,
  BatchAssignRoleRequest,
  CheckPermissionRequest,
  CheckPermissionResp,
  CreateRoleRequest,
  ListRoleRequest,
  PageData,
  PatchRoleRequest,
  PermissionGroupResp,
  RoleResp,
  RoleSimpleResp,
  RoleUserResp,
  SetUserRolesRequest,
  UpdateRoleRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/roles'

export const roleApi = {
  /**
   * 获取角色列表
   */
  list: (params?: ListRoleRequest): Promise<ApiResponse<PageData<RoleResp>>> => {
    return http.get<PageData<RoleResp>>(BASE_PATH, { params })
  },

  /**
   * 获取所有启用角色
   */
  all: (): Promise<ApiResponse<RoleSimpleResp[]>> => {
    return http.get<RoleSimpleResp[]>(`${BASE_PATH}/all`)
  },

  /**
   * 获取权限列表
   */
  permissions: (): Promise<ApiResponse<PermissionGroupResp[]>> => {
    return http.get<PermissionGroupResp[]>(`${BASE_PATH}/permissions`)
  },

  /**
   * 获取角色详情
   */
  get: (id: string): Promise<ApiResponse<RoleResp>> => {
    return http.get<RoleResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建角色
   */
  create: (data: CreateRoleRequest): Promise<ApiResponse<RoleResp>> => {
    return http.post<RoleResp>(BASE_PATH, data)
  },

  /**
   * 更新角色
   */
  update: (id: string, data: UpdateRoleRequest): Promise<ApiResponse<RoleResp>> => {
    return http.put<RoleResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新角色
   */
  patch: (id: string, data: PatchRoleRequest): Promise<ApiResponse<RoleResp>> => {
    return http.patch<RoleResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除角色
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  // ==================== 角色用户管理 ====================

  /**
   * 获取角色用户列表
   */
  users: (roleId: string, params?: { page?: number, pageSize?: number }): Promise<ApiResponse<PageData<RoleUserResp>>> => {
    return http.get<PageData<RoleUserResp>>(`${BASE_PATH}/users`, { params: { roleId, ...params } })
  },

  /**
   * 添加用户角色
   */
  addUserRole: (data: AddUserRoleRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/users`, data)
  },

  /**
   * 批量分配角色
   */
  batchAssign: (data: BatchAssignRoleRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/users/batch-assign`, data)
  },

  /**
   * 设置用户角色
   */
  setUserRoles: (userId: string, data: SetUserRolesRequest): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/users/${userId}/roles`, data)
  },

  /**
   * 移除用户角色
   */
  removeUserRole: (userId: string, roleId: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/users/${userId}/roles/${roleId}`)
  },

  /**
   * 设置主角色
   */
  setPrimaryRole: (userId: string, roleId: string): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/users/${userId}/roles/${roleId}/primary`)
  },

  /**
   * 检查用户权限
   */
  checkPermission: (userId: string, data: CheckPermissionRequest): Promise<ApiResponse<CheckPermissionResp>> => {
    return http.post<CheckPermissionResp>(`${BASE_PATH}/users/${userId}/check-permission`, data)
  },

  /**
   * 获取用户权限
   */
  getUserPermissions: (userId: string): Promise<ApiResponse<string[]>> => {
    return http.get<string[]>(`${BASE_PATH}/users/${userId}/permissions`)
  },
}
