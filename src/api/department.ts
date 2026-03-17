/**
 * 部门管理模块 API
 */

import type {
  AddUserToDepartmentRequest,
  ApiResponse,
  BatchMoveUsersRequest,
  CreateDepartmentRequest,
  DepartmentResp,
  DepartmentTreeResp,
  DepartmentUserResp,
  ListDepartmentRequest,
  MoveDepartmentRequest,
  PageData,
  PatchDepartmentRequest,
  SetUserDepartmentsRequest,
  UpdateDepartmentRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/departments'

export const departmentApi = {
  /**
   * 获取部门列表
   */
  list: (params?: ListDepartmentRequest): Promise<ApiResponse<PageData<DepartmentResp>>> => {
    return http.get<PageData<DepartmentResp>>(BASE_PATH, { params })
  },

  /**
   * 获取部门树
   */
  tree: (rootId?: string): Promise<ApiResponse<DepartmentTreeResp[]>> => {
    return http.get<DepartmentTreeResp[]>(`${BASE_PATH}/tree`, { params: { rootId } })
  },

  /**
   * 获取部门详情
   */
  get: (id: string): Promise<ApiResponse<DepartmentResp>> => {
    return http.get<DepartmentResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建部门
   */
  create: (data: CreateDepartmentRequest): Promise<ApiResponse<DepartmentResp>> => {
    return http.post<DepartmentResp>(BASE_PATH, data)
  },

  /**
   * 更新部门
   */
  update: (id: string, data: UpdateDepartmentRequest): Promise<ApiResponse<DepartmentResp>> => {
    return http.put<DepartmentResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新部门
   */
  patch: (id: string, data: PatchDepartmentRequest): Promise<ApiResponse<DepartmentResp>> => {
    return http.patch<DepartmentResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除部门
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 获取子部门
   */
  children: (id: string): Promise<ApiResponse<DepartmentResp[]>> => {
    return http.get<DepartmentResp[]>(`${BASE_PATH}/${id}/children`)
  },

  /**
   * 移动部门
   */
  move: (id: string, data: MoveDepartmentRequest): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/${id}/move`, data)
  },

  // ==================== 部门用户管理 ====================

  /**
   * 获取部门用户
   */
  users: (departmentId: string, params?: { page?: number, pageSize?: number }): Promise<ApiResponse<PageData<DepartmentUserResp>>> => {
    return http.get<PageData<DepartmentUserResp>>(`${BASE_PATH}/users`, { params: { departmentId, ...params } })
  },

  /**
   * 添加用户到部门
   */
  addUser: (data: AddUserToDepartmentRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/users`, data)
  },

  /**
   * 批量移动用户
   */
  batchMoveUsers: (data: BatchMoveUsersRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/users/batch-move`, data)
  },

  /**
   * 设置用户部门
   */
  setUserDepartments: (userId: string, data: SetUserDepartmentsRequest): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/users/${userId}/departments`, data)
  },

  /**
   * 从部门移除用户
   */
  removeUser: (userId: string, departmentId: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/users/${userId}/departments/${departmentId}`)
  },

  /**
   * 设置主部门
   */
  setPrimaryDepartment: (userId: string, departmentId: string): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/users/${userId}/departments/${departmentId}/primary`)
  },

  /**
   * 获取部门选项列表
   */
  getOptions: (): Promise<ApiResponse<Array<{ id: string, name: string }>>> => {
    return http.get<Array<{ id: string, name: string }>>(`${BASE_PATH}/options`)
  },
}
