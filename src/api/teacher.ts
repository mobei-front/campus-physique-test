import type {
  ApiResponse,
  CreateUserRequest,
  ListUserRequest,
  PageData,
  PatchUserRequest,
  UserResp,
} from './types'
import { http } from './request'

const BASE_PATH = '/api/v1/teachers'

export const teacherApi = {
  list: (params?: ListUserRequest): Promise<ApiResponse<PageData<UserResp>>> => {
    return http.get<PageData<UserResp>>(BASE_PATH, { params })
  },

  get: (id: string): Promise<ApiResponse<UserResp>> => {
    return http.get<UserResp>(`${BASE_PATH}/${id}`)
  },

  create: (data: CreateUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.post<UserResp>(BASE_PATH, data)
  },

  update: (id: string, data: PatchUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.put<UserResp>(`${BASE_PATH}/${id}`, data)
  },

  patch: (id: string, data: PatchUserRequest): Promise<ApiResponse<UserResp>> => {
    return http.patch<UserResp>(`${BASE_PATH}/${id}`, data)
  },

  delete: (id: string): Promise<ApiResponse<void>> => {
    return http.delete<void>(`${BASE_PATH}/${id}`)
  },
}
