import type {
  ApiResponse,
  CreateStudentRequest,
  ListStudentRequest,
  PageData,
  PatchStudentRequest,
  StudentResp,
  StudentStatusNoMappingSummaryResp,
  UpdateCurrentStudentRequest,
  UpdateStudentRequest,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/students'

export const studentApi = {
  list: (params?: ListStudentRequest): Promise<ApiResponse<PageData<StudentResp>>> => {
    return http.get<PageData<StudentResp>>(BASE_PATH, { params })
  },

  get: (id: string): Promise<ApiResponse<StudentResp>> => {
    return http.get<StudentResp>(`${BASE_PATH}/${id}`)
  },

  create: (data: CreateStudentRequest): Promise<ApiResponse<StudentResp>> => {
    return http.post<StudentResp>(BASE_PATH, data)
  },

  update: (id: string, data: UpdateStudentRequest): Promise<ApiResponse<StudentResp>> => {
    return http.put<StudentResp>(`${BASE_PATH}/${id}`, data)
  },

  patch: (id: string, data: PatchStudentRequest): Promise<ApiResponse<StudentResp>> => {
    return http.patch<StudentResp>(`${BASE_PATH}/${id}`, data)
  },

  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },

  me: (): Promise<ApiResponse<StudentResp>> => {
    return http.get<StudentResp>(`${BASE_PATH}/me`)
  },

  updateMe: (data: UpdateCurrentStudentRequest): Promise<ApiResponse<StudentResp>> => {
    return http.patch<StudentResp>(`${BASE_PATH}/me`, data)
  },

  missingStatusNoSummary: (classId?: string): Promise<ApiResponse<StudentStatusNoMappingSummaryResp>> => {
    return http.get<StudentStatusNoMappingSummaryResp>(`${BASE_PATH}/missing-status-no-summary`, { params: { classId } })
  },

  importStatusNoMapping: (formData: FormData): Promise<ApiResponse<{ success: number, failed: number, errors: Array<{ row: number, column: string, message: string }> }>> => {
    return http.post(`${BASE_PATH}/import-status-no-mapping`, formData)
  },

  downloadStatusNoTemplate: (): Promise<Blob> => {
    return http.getBlob(`${BASE_PATH}/status-no-template`)
  },
}
