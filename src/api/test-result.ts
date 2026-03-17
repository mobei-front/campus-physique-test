/**
 * 测试结果管理模块 API
 */

import type {
  ApiResponse,
  BatchCreateTestResultRequest,
  CreateTestResultRequest,
  ListTestResultRequest,
  PageData,
  TestResultResp,
  TestResultStatisticsRequest,
  TestResultStatisticsResp,
  UpdateTestResultRequest,
  UpsertMatrixTestResultRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/test-records'

export const testResultApi = {
  /**
   * 获取测试结果列表
   */
  list: (params: ListTestResultRequest): Promise<ApiResponse<PageData<TestResultResp>>> => {
    return http.get<PageData<TestResultResp>>(BASE_PATH, { params })
  },

  /**
   * 获取测试结果详情
   */
  get: (id: string): Promise<ApiResponse<TestResultResp>> => {
    return http.get<TestResultResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建测试结果
   */
  create: (data: CreateTestResultRequest): Promise<ApiResponse<TestResultResp>> => {
    return http.post<TestResultResp>(BASE_PATH, data)
  },

  /**
   * 更新测试结果
   */
  update: (id: string, data: UpdateTestResultRequest): Promise<ApiResponse<TestResultResp>> => {
    return http.put<TestResultResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除测试结果
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 批量删除测试结果
   */
  batchDelete: (ids: string[]): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/batch`, { params: { ids: ids.join(',') } })
  },

  /**
   * 批量创建测试结果
   */
  batchCreate: (data: BatchCreateTestResultRequest): Promise<ApiResponse<void>> => {
    return http.post<void>(`${BASE_PATH}/batch`, data)
  },

  matrixUpsert: (data: UpsertMatrixTestResultRequest): Promise<ApiResponse<{
    created: number
    updated: number
    errors: Array<{ row: number, column: string, message: string }>
  }>> => {
    return http.post(`${BASE_PATH}/matrix-upsert`, data)
  },

  matrixImport: (formData: FormData, params: { classId: string, termId: string, testDate: string }): Promise<ApiResponse<{
    created: number
    updated: number
    errors: Array<{ row: number, column: string, message: string }>
  }>> => {
    return http.post(`${BASE_PATH}/matrix-import`, formData, { params })
  },

  /**
   * 获取测试结果统计
   */
  statistics: (params: TestResultStatisticsRequest): Promise<ApiResponse<TestResultStatisticsResp>> => {
    return http.get<TestResultStatisticsResp>(`${BASE_PATH}/statistics`, { params })
  },

  /**
   * 导出测试结果
   */
  export: (params: ListTestResultRequest): Promise<Blob> => {
    return http.getBlob(`${BASE_PATH}/export`, { params })
  },

  /**
   * 导入测试结果
   */
  import: (formData: FormData): Promise<ApiResponse<{
    success: number
    failed: number
    errors: Array<{ row: number, column: string, message: string }>
  }>> => {
    return http.post<{
      success: number
      failed: number
      errors: Array<{ row: number, column: string, message: string }>
    }>(`${BASE_PATH}/import`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
  },

  /**
   * 下载导入模板
   */
  downloadTemplate: (classId?: string): Promise<Blob> => {
    return http.getBlob(`${BASE_PATH}/import-template`, { params: { classId } })
  },

  downloadMatrixTemplate: (params: { classId: string, termId: string }): Promise<Blob> => {
    return http.getBlob(`${BASE_PATH}/matrix-template`, { params })
  },
}
