/**
 * 测试项目管理模块 API
 */

import type {
  ApiResponse,
  CreateTestItemRequest,
  ListTestItemRequest,
  PageData,
  PatchTestItemRequest,
  TestItemResp,
  UpdateTestItemRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/test-items'

export const testItemApi = {
  /**
   * 获取测试项目列表
   */
  list: (params: ListTestItemRequest): Promise<ApiResponse<PageData<TestItemResp>>> => {
    return http.get<PageData<TestItemResp>>(BASE_PATH, { params })
  },

  /**
   * 获取测试项目详情
   */
  get: (id: string): Promise<ApiResponse<TestItemResp>> => {
    return http.get<TestItemResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建测试项目
   */
  create: (data: CreateTestItemRequest): Promise<ApiResponse<TestItemResp>> => {
    return http.post<TestItemResp>(BASE_PATH, data)
  },

  /**
   * 更新测试项目
   */
  update: (id: string, data: UpdateTestItemRequest): Promise<ApiResponse<TestItemResp>> => {
    return http.put<TestItemResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新测试项目
   */
  patch: (id: string, data: PatchTestItemRequest): Promise<ApiResponse<TestItemResp>> => {
    return http.patch<TestItemResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除测试项目
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 批量删除测试项目
   */
  batchDelete: (ids: string[]): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/batch`, { params: { ids: ids.join(',') } })
  },

  /**
   * 获取测试项目下拉列表
   */
  getOptions: (): Promise<ApiResponse<Array<{ value: string, label: string }>>> => {
    return http.get<Array<{ value: string, label: string }>>(`${BASE_PATH}/options`)
  },
}
