/**
 * 学期管理模块 API
 */

import type {
  ApiResponse,
  CreateTermRequest,
  ListTermRequest,
  PageData,
  PatchTermRequest,
  TermResp,
  UpdateTermRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/terms'

export const termApi = {
  /**
   * 获取学期列表
   */
  list: (params: ListTermRequest): Promise<ApiResponse<PageData<TermResp>>> => {
    return http.get<PageData<TermResp>>(BASE_PATH, { params })
  },

  /**
   * 获取学期详情
   */
  get: (id: string): Promise<ApiResponse<TermResp>> => {
    return http.get<TermResp>(`${BASE_PATH}/${id}`)
  },

  /**
   * 创建学期
   */
  create: (data: CreateTermRequest): Promise<ApiResponse<TermResp>> => {
    return http.post<TermResp>(BASE_PATH, data)
  },

  /**
   * 更新学期
   */
  update: (id: string, data: UpdateTermRequest): Promise<ApiResponse<TermResp>> => {
    return http.put<TermResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新学期
   */
  patch: (id: string, data: PatchTermRequest): Promise<ApiResponse<TermResp>> => {
    return http.patch<TermResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 删除学期
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 批量删除学期
   */
  batchDelete: (ids: string[]): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/batch`, { params: { ids: ids.join(',') } })
  },

  /**
   * 获取学期下拉列表
   */
  getOptions: (): Promise<ApiResponse<Array<{ id: string, name: string, value: string, label: string, isCurrent: boolean }>>> => {
    return http.get<Array<{ id: string, name: string, value: string, label: string, isCurrent: boolean }>>(`${BASE_PATH}/options`)
  },

  /**
   * 获取当前学期
   */
  getCurrent: (): Promise<ApiResponse<TermResp>> => {
    return http.get<TermResp>(`${BASE_PATH}/current`)
  },

  setCurrent: (id: string): Promise<ApiResponse<TermResp>> => {
    return http.put<TermResp>(`${BASE_PATH}/${id}/current`)
  },

  close: (id: string): Promise<ApiResponse<TermResp>> => {
    return http.put<TermResp>(`${BASE_PATH}/${id}/close`)
  },

  sync: (data?: { bridgeName?: string }): Promise<ApiResponse<TermResp[]>> => {
    return http.post<TermResp[]>(`${BASE_PATH}/sync`, data || {})
  },
}
