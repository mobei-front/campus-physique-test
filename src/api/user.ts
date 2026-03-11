/**
 * 用户管理模块 API
 */

import type {
  ApiResponse,
  CreateUserRequest,
  ListUserRequest,
  PageData,
  PatchUserRequest,
  UpdateUserRequest,
  UserResp,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/users'

export const userApi = {
  /**
   * 获取用户列表
   */
  list: (params?: ListUserRequest): Promise<ApiResponse<PageData<UserResp>>> => {
    return http.get<PageData<UserResp>>(BASE_PATH, { params })
  },

  /**
   * 获取用户详情
   */
  get: (id: string): Promise<ApiResponse<UserResp>> => {
    return http.get<UserResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建用户
   */
  create: (data: CreateUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.post<UserResp>(BASE_PATH, data)
  },

  /**
   * 更新用户（完整更新）
   */
  update: (id: string, data: UpdateUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.put<UserResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新用户
   */
  patch: (id: string, data: PatchUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.patch<UserResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除用户
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },
}
