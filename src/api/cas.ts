/**
 * CAS 单点登录模块 API
 */

import type { ApiResponse, CasLoginUrlResp, CasLogoutUrlResp, CasOnlineDetectResp } from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/cas'

export const casApi = {
  /**
   * 获取 CAS 登录 URL
   */
  getLoginUrl: (returnUrl?: string): Promise<ApiResponse<CasLoginUrlResp>> => {
    return http.get<CasLoginUrlResp>(`${BASE_PATH}/login-url`, { params: { returnUrl }, skipAuth: true })
  },

  /**
   * 获取 CAS 登出 URL
   */
  getLogoutUrl: (returnUrl?: string): Promise<ApiResponse<CasLogoutUrlResp>> => {
    return http.get<CasLogoutUrlResp>(`${BASE_PATH}/logout-url`, { params: { returnUrl } })
  },

  /**
   * 用户在线状态检测
   */
  onlineDetect: (): Promise<ApiResponse<CasOnlineDetectResp>> => {
    return http.post<CasOnlineDetectResp>(`${BASE_PATH}/online-detect`)
  },
}

/**
 * 系统监控模块 API
 */
const HEALTH_PATH = '/api/v1'

export const monitorApi = {
  /**
   * 健康检查
   */
  health: (): Promise<ApiResponse<{ status: string, timestamp: string }>> => {
    return http.get<{ status: string, timestamp: string }>(`${HEALTH_PATH}/health`, { skipAuth: true })
  },

  /**
   * Ping 测试
   */
  ping: (): Promise<ApiResponse<{ message: string }>> => {
    return http.get<{ message: string }>(`${HEALTH_PATH}/ping`, { skipAuth: true })
  },
}

/**
 * 数据库管理模块 API
 */
const DATABASE_PATH = '/api/v1/database'

export const databaseApi = {
  /**
   * 数据库连接状态
   */
  ping: (): Promise<ApiResponse<{ connected: boolean }>> => {
    return http.get<{ connected: boolean }>(`${DATABASE_PATH}/ping`)
  },

  /**
   * 连接池统计
   */
  stats: (): Promise<ApiResponse<{
    maxOpenConnections: number
    openConnections: number
    inUse: number
    idle: number
    waitCount: number
    waitDuration: number
  }>> => {
    return http.get(`${DATABASE_PATH}/stats`)
  },

  /**
   * 中间库列表
   */
  bridges: (): Promise<ApiResponse<unknown[]>> => {
    return http.get(`${DATABASE_PATH}/bridges`)
  },
}
