import type { ApiResponse, PageData, SyncBatchResp, SyncOverviewResp, SyncResultResp } from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/sync-center'

export const syncCenterApi = {
  overview: (bridgeName?: string): Promise<ApiResponse<SyncOverviewResp>> => {
    return http.get<SyncOverviewResp>(`${BASE_PATH}/overview`, { params: { bridgeName } })
  },

  batches: (params?: { page?: number, pageSize?: number, action?: string, triggerMode?: string, status?: string }): Promise<ApiResponse<PageData<SyncBatchResp>>> => {
    return http.get<PageData<SyncBatchResp>>(`${BASE_PATH}/batches`, { params })
  },

  syncTerms: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/terms`, { bridgeName })
  },

  syncDepartments: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/departments`, { bridgeName })
  },

  syncTeachers: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/teachers`, { bridgeName })
  },

  syncClasses: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/classes`, { bridgeName })
  },

  syncStudents: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/students`, { bridgeName })
  },

  syncTeacherAssignments: (bridgeName?: string): Promise<ApiResponse<SyncResultResp>> => {
    return http.post<SyncResultResp>(`${BASE_PATH}/teacher-assignments`, { bridgeName })
  },
}
