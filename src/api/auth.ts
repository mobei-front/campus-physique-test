/**
 * 认证模块 API
 */

import type {
  ApiResponse,
  ChangePasswordRequest,
  LoginRequest,
  LoginResp,
  RefreshTokenRequest,
  RegisterRequest,
  UpdateUserRequest,
  UserResp,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/auth'

export const authApi = {
  /**
   * 用户注册
   */
  register: (data: RegisterRequest): Promise<ApiResponse<UserResp>> => {
    return http.post<UserResp>(`${BASE_PATH}/register`, data, { skipAuth: true })
  },

  /**
   * 用户登录
   */
  login: (data: LoginRequest): Promise<ApiResponse<LoginResp>> => {
    return http.post<LoginResp>(`${BASE_PATH}/login`, data, { skipAuth: true })
  },

  /**
   * 刷新令牌
   */
  refresh: (data: RefreshTokenRequest): Promise<ApiResponse<LoginResp>> => {
    return http.post<LoginResp>(`${BASE_PATH}/refresh`, data, { skipAuth: true })
  },

  /**
   * 用户登出
   */
  logout: (): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/logout`)
  },
}

/**
 * 个人中心模块 API
 */
const PROFILE_PATH = '/api/v1/profile'

export const profileApi = {
  /**
   * 获取用户资料
   */
  get: (): Promise<ApiResponse<UserResp>> => {
    return http.get<UserResp>(PROFILE_PATH)
  },

  /**
   * 更新用户资料
   */
  update: (data: UpdateUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.put<UserResp>(PROFILE_PATH, data)
  },

  /**
   * 修改密码
   */
  changePassword: (data: ChangePasswordRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${PROFILE_PATH}/change-password`, data)
  },
}
