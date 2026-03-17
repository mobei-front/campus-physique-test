/**
 * 班级管理模块 API
 */

import type {
  ApiResponse,
  ClassConflictDetailResp,
  ClassResp,
  ConflictResolutionHistoryResp,
  CreateClassRequest,
  ListClassRequest,
  OptionResp,
  PageData,
  PatchClassRequest,
  ResolveClassConflictRequest,
  UpdateClassRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/classes'

export const classApi = {
  /**
   * 获取班级列表
   */
  list: (params: ListClassRequest): Promise<ApiResponse<PageData<ClassResp>>> => {
    return http.get<PageData<ClassResp>>(BASE_PATH, { params })
  },

  /**
   * 获取班级详情
   */
  get: (id: string): Promise<ApiResponse<ClassResp>> => {
    return http.get<ClassResp>(`${BASE_PATH}/${id}`)
  },

  conflictDetail: (id: string, bridgeName?: string): Promise<ApiResponse<ClassConflictDetailResp>> => {
    return http.get<ClassConflictDetailResp>(`${BASE_PATH}/${id}/conflict-detail`, { params: { bridgeName } })
  },

  conflictHistory: (id: string, params?: { page?: number, pageSize?: number }): Promise<ApiResponse<PageData<ConflictResolutionHistoryResp>>> => {
    return http.get<PageData<ConflictResolutionHistoryResp>>(`${BASE_PATH}/${id}/conflict-history`, { params })
  },

  /**
   * 创建班级
   */
  create: (data: CreateClassRequest): Promise<ApiResponse<ClassResp>> => {
    return http.post<ClassResp>(BASE_PATH, data)
  },

  /**
   * 更新班级
   */
  update: (id: string, data: UpdateClassRequest): Promise<ApiResponse<ClassResp>> => {
    return http.put<ClassResp>(`${BASE_PATH}/${id}`, data)
  },

  /**
   * 部分更新班级
   */
  patch: (id: string, data: PatchClassRequest): Promise<ApiResponse<ClassResp>> => {
    return http.patch<ClassResp>(`${BASE_PATH}/${id}`, data)
  },

  resolveConflict: (id: string, data: ResolveClassConflictRequest): Promise<ApiResponse<ClassResp>> => {
    return http.post<ClassResp>(`${BASE_PATH}/${id}/resolve-conflict`, data)
  },

  /**
   * 删除班级
   */
  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  /**
   * 批量删除班级
   */
  batchDelete: (ids: string[]): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/batch`, { params: { ids: ids.join(',') } })
  },

  /**
   * 获取班级下拉列表
   */
  getOptions: (params?: Partial<ListClassRequest>): Promise<ApiResponse<Array<OptionResp>>> => {
    return http.get<Array<OptionResp>>(`${BASE_PATH}/options`, { params })
  },
}
