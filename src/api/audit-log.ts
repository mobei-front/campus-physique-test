/**
 * 审计日志模块 API
 */

import type {
  ApiResponse,
  AuditLogResp,
  AuditLogStatisticsRequest,
  ListAuditLogRequest,
  PageData,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/audit-logs'

export const auditLogApi = {
  /**
   * 查询审计日志列表
   */
  list: (params?: ListAuditLogRequest): Promise<ApiResponse<PageData<AuditLogResp>>> => {
    return http.get<PageData<AuditLogResp>>(BASE_PATH, { params })
  },

  /**
   * 获取审计日志详情
   */
  get: (id: string): Promise<ApiResponse<AuditLogResp>> => {
    return http.get<AuditLogResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 根据追踪ID查询
   */
  getByTraceId: (traceId: string): Promise<ApiResponse<AuditLogResp[]>> => {
    return http.get<AuditLogResp[]>(`${BASE_PATH}/trace/${traceId}`)
  },

  /**
   * 获取审计日志统计
   */
  statistics: (params?: AuditLogStatisticsRequest): Promise<ApiResponse<unknown>> => {
    return http.get<unknown>(`${BASE_PATH}/statistics`, { params })
  },

  /**
   * 删除旧日志
   */
  clean: (before: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/clean`, { params: { before } })
  },
}
