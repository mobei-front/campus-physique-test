/**
 * 系统日志模块 API
 */

import type {
  ApiResponse,
  BatchResolveLogRequest,
  CreateSystemLogRequest,
  ListSystemLogRequest,
  PageData,
  ResolveLogRequest,
  SystemLogResp,
  SystemLogStatisticsRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/system-logs'

export const systemLogApi = {
  /**
   * 查询系统日志列表
   */
  list: (params?: ListSystemLogRequest): Promise<ApiResponse<PageData<SystemLogResp>>> => {
    return http.get<PageData<SystemLogResp>>(BASE_PATH, { params })
  },

  /**
   * 创建系统日志
   */
  create: (data: CreateSystemLogRequest): Promise<ApiResponse<SystemLogResp>> => {
    return http.post<SystemLogResp>(BASE_PATH, data)
  },

  /**
   * 获取系统日志详情
   */
  get: (id: string): Promise<ApiResponse<SystemLogResp>> => {
    return http.get<SystemLogResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 标记为已处理
   */
  resolve: (id: string, data?: ResolveLogRequest): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/${id}/resolve`, data)
  },

  /**
   * 批量标记已处理
   */
  batchResolve: (data: BatchResolveLogRequest): Promise<ApiResponse<void>> => {
    return http.put<void>(`${BASE_PATH}/batch-resolve`, data)
  },

  /**
   * 删除系统日志
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 删除旧日志
   */
  clean: (before: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/clean`, { params: { before } })
  },

  /**
   * 获取系统日志统计
   */
  statistics: (params?: SystemLogStatisticsRequest): Promise<ApiResponse<unknown>> => {
    return http.get<unknown>(`${BASE_PATH}/statistics`, { params })
  },
}
