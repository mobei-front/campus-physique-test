/**
 * Fetch 封装模块
 * 统一请求处理、错误处理、Token 管理
 */

import type {
  ApiError,
  ApiResponse,
  ErrorInterceptor,
  LoginResp,
  RequestConfig,
  RequestInterceptor,
  ResponseInterceptor,
} from './types'
import { ApiErrorCode } from './types'

// ==================== Token 管理 ====================

const TOKEN_KEY = 'accessToken'
const REFRESH_TOKEN_KEY = 'refreshToken'
const USER_KEY = 'userInfo'
const CURRENT_DEPARTMENT_KEY = 'currentDepartmentId'

/**
 * Token 管理器
 */
export const tokenManager = {
  getAccessToken: (): string | null => {
    return localStorage.getItem(TOKEN_KEY)
  },

  setAccessToken: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token)
  },

  getRefreshToken: (): string | null => {
    return localStorage.getItem(REFRESH_TOKEN_KEY)
  },

  setRefreshToken: (token: string): void => {
    localStorage.setItem(REFRESH_TOKEN_KEY, token)
  },

  setTokens: (accessToken: string, refreshToken: string): void => {
    tokenManager.setAccessToken(accessToken)
    tokenManager.setRefreshToken(refreshToken)
  },

  clearTokens: (): void => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(REFRESH_TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem(CURRENT_DEPARTMENT_KEY)
  },

  getUser: (): unknown | null => {
    const userStr = localStorage.getItem(USER_KEY)
    if (userStr) {
      try {
        return JSON.parse(userStr)
      }
      catch {
        return null
      }
    }
    return null
  },

  setUser: (user: unknown): void => {
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  },

  getDepartmentId: (): string | null => {
    return localStorage.getItem(CURRENT_DEPARTMENT_KEY)
  },

  setDepartmentId: (departmentId: string): void => {
    localStorage.setItem(CURRENT_DEPARTMENT_KEY, departmentId)
  },

  clearDepartmentId: (): void => {
    localStorage.removeItem(CURRENT_DEPARTMENT_KEY)
  },
}

// ==================== 拦截器管理 ====================

class InterceptorManager {
  private requestInterceptors: RequestInterceptor[] = []
  private responseInterceptors: ResponseInterceptor[] = []
  private errorInterceptors: ErrorInterceptor[] = []

  addRequestInterceptor(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor)
  }

  addResponseInterceptor(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor)
  }

  addErrorInterceptor(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor)
  }

  async runRequestInterceptors(config: RequestConfig): Promise<RequestConfig> {
    let result = config
    for (const interceptor of this.requestInterceptors) {
      result = await interceptor(result)
    }
    return result
  }

  async runResponseInterceptors<T>(response: ApiResponse<T>): Promise<ApiResponse<T>> {
    let result: ApiResponse<T> = response
    for (const interceptor of this.responseInterceptors) {
      result = await interceptor(result) as ApiResponse<T>
    }
    return result
  }

  async runErrorInterceptors(error: ApiError): Promise<void> {
    for (const interceptor of this.errorInterceptors) {
      await interceptor(error)
    }
  }
}

export const interceptorManager = new InterceptorManager()

// ==================== 默认配置 ====================

const DEFAULT_BASE_URL = import.meta.env.VITE_APP_API_BASE_URL || 'https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/'
const DEFAULT_TIMEOUT = 30000

// ==================== 辅助函数 ====================

/**
 * 构建带查询参数的 URL
 */
function buildUrl(baseURL: string, path: string, params?: object): string {
  const url = new URL(path, baseURL)

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, String(value))
      }
    })
  }

  return url.toString()
}

/**
 * 创建 API 错误
 */
function createApiError(code: number, message: string, requestId: string, data?: unknown): ApiError {
  const error = new Error(message) as ApiError
  error.name = 'ApiError'
  error.code = code
  error.requestId = requestId
  error.data = data
  return error
}

type RawApiResponse<T> = Omit<ApiResponse<T>, 'requestId'> & {
  requestId?: string
  request_id?: string
}

function normalizeApiResponse<T>(response: RawApiResponse<T>, fallbackRequestId = ''): ApiResponse<T> {
  return {
    code: response.code,
    message: response.message,
    data: response.data,
    requestId: response.requestId || response.request_id || fallbackRequestId,
  }
}

/**
 * 超时控制器
 */
function createTimeoutController(timeout: number): { controller: AbortController, timeoutId: ReturnType<typeof setTimeout> } {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), timeout)
  return { controller, timeoutId }
}

// ==================== 刷新 Token 状态 ====================

let isRefreshing = false
let refreshSubscribers: ((token: string) => void)[] = []

function subscribeTokenRefresh(callback: (token: string) => void): void {
  refreshSubscribers.push(callback)
}

function onTokenRefreshed(token: string): void {
  refreshSubscribers.forEach(callback => callback(token))
  refreshSubscribers = []
}

/**
 * 尝试刷新 Token
 */
async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = tokenManager.getRefreshToken()
  if (!refreshToken) {
    return null
  }

  try {
    const response = await fetch(buildUrl(DEFAULT_BASE_URL, '/api/v1/auth/refresh'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    })

    if (!response.ok) {
      tokenManager.clearTokens()
      return null
    }

    const rawResult = await response.json() as RawApiResponse<LoginResp>
    const result = normalizeApiResponse(rawResult, response.headers.get('X-Request-Id') || '')

    if (result.code === ApiErrorCode.SUCCESS && result.data) {
      tokenManager.setTokens(result.data.accessToken, result.data.refreshToken)
      tokenManager.setUser(result.data.user)
      return result.data.accessToken
    }

    return null
  }
  catch {
    tokenManager.clearTokens()
    return null
  }
}

// ==================== 核心请求函数 ====================

/**
 * 统一请求函数
 */
async function request<T>(path: string, config: RequestConfig = {}): Promise<ApiResponse<T> | Blob | string> {
  const {
    params,
    body,
    timeout = DEFAULT_TIMEOUT,
    skipAuth = false,
    headers: customHeaders,
    responseType = 'json',
    ...restConfig
  } = await interceptorManager.runRequestInterceptors(config)

  // 构建请求头
  const headers = new Headers(customHeaders as HeadersInit)

  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData

  // 设置 Content-Type
  if (body && !isFormData && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  // 添加认证头
  if (!skipAuth) {
    const token = tokenManager.getAccessToken()
    if (token) {
      headers.set('Authorization', `Bearer ${token}`)
    }
  }

  if (!headers.has('X-Department-ID')) {
    const departmentId = tokenManager.getDepartmentId()
    if (departmentId) {
      headers.set('X-Department-ID', departmentId)
    }
  }

  // 构建完整 URL
  const url = buildUrl(DEFAULT_BASE_URL, path.startsWith('/') ? path : `/${path}`, params)

  // 设置超时
  const { controller, timeoutId } = createTimeoutController(timeout)

  try {
    const response = await fetch(url, {
      ...restConfig,
      headers,
      body: body
        ? isFormData
          ? body
          : JSON.stringify(body)
        : undefined,
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    // 处理 401 错误，尝试刷新 Token
    if (response.status === 401 && !skipAuth) {
      if (!isRefreshing) {
        isRefreshing = true
        const newToken = await tryRefreshToken()
        isRefreshing = false

        if (newToken) {
          onTokenRefreshed(newToken)
          // 使用新 Token 重试请求
          headers.set('Authorization', `Bearer ${newToken}`)
          const retryResponse = await fetch(url, {
            ...restConfig,
            headers,
            body: body
              ? isFormData
                ? body
                : JSON.stringify(body)
              : undefined,
          })
          if (responseType === 'json') {
            return handleResponse<T>(retryResponse)
          }
          else if (responseType === 'blob') {
            return retryResponse.blob()
          }
          else {
            return retryResponse.text()
          }
        }
        else {
          // 刷新失败，清除 Token 并抛出错误
          const error = createApiError(ApiErrorCode.UNAUTHORIZED, '登录已过期，请重新登录', '')
          await interceptorManager.runErrorInterceptors(error)
          throw error
        }
      }
      else {
        // 等待 Token 刷新完成
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh(async (newToken) => {
            headers.set('Authorization', `Bearer ${newToken}`)
            try {
              const retryResponse = await fetch(url, {
                ...restConfig,
                headers,
                body: body
                  ? isFormData
                    ? body
                    : JSON.stringify(body)
                  : undefined,
              })
              if (responseType === 'json') {
                resolve(handleResponse<T>(retryResponse))
              }
              else if (responseType === 'blob') {
                resolve(retryResponse.blob())
              }
              else {
                resolve(retryResponse.text())
              }
            }
            catch (err) {
              reject(err)
            }
          })
        })
      }
    }

    // 根据 responseType 处理响应
    if (responseType === 'json') {
      return handleResponse<T>(response)
    }
    else if (responseType === 'blob') {
      return response.blob()
    }
    else {
      return response.text()
    }
  }
  catch (error) {
    clearTimeout(timeoutId)

    // 超时错误
    if (error instanceof Error && error.name === 'AbortError') {
      const apiError = createApiError(ApiErrorCode.INTERNAL_ERROR, '请求超时', '')
      await interceptorManager.runErrorInterceptors(apiError)
      throw apiError
    }

    // 网络错误
    if (error instanceof TypeError) {
      const apiError = createApiError(ApiErrorCode.INTERNAL_ERROR, '网络连接失败', '')
      await interceptorManager.runErrorInterceptors(apiError)
      throw apiError
    }

    throw error
  }
}

/**
 * 处理响应
 */
async function handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
  // 处理 204 无内容
  if (response.status === 204) {
    return {
      code: ApiErrorCode.SUCCESS,
      message: 'success',
      data: {} as T,
      requestId: response.headers.get('X-Request-Id') || '',
    }
  }

  const requestId = response.headers.get('X-Request-Id') || ''

  // 尝试解析 JSON
  let data: ApiResponse<T>
  try {
    const rawData = await response.json() as RawApiResponse<T>
    data = normalizeApiResponse(rawData, requestId)
  }
  catch {
    const error = createApiError(ApiErrorCode.INTERNAL_ERROR, '响应格式错误', requestId)
    await interceptorManager.runErrorInterceptors(error)
    throw error
  }

  // 处理 HTTP 错误状态
  if (!response.ok) {
    const error = createApiError(
      data.code || response.status,
      data.message || `HTTP Error: ${response.status}`,
      requestId,
      data.data,
    )
    await interceptorManager.runErrorInterceptors(error)
    throw error
  }

  // 处理业务错误码
  if (data.code !== ApiErrorCode.SUCCESS) {
    const error = createApiError(data.code, data.message, requestId, data.data)
    await interceptorManager.runErrorInterceptors(error)
    throw error
  }

  // 运行响应拦截器
  return interceptorManager.runResponseInterceptors(data)
}

// ==================== 便捷方法 ====================

export const http = {
  get: <T>(path: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request<T>(path, { ...config, method: 'GET' }) as Promise<ApiResponse<T>>
  },

  post: <T>(path: string, body?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request<T>(path, { ...config, method: 'POST', body }) as Promise<ApiResponse<T>>
  },

  put: <T>(path: string, body?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request<T>(path, { ...config, method: 'PUT', body }) as Promise<ApiResponse<T>>
  },

  patch: <T>(path: string, body?: unknown, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request<T>(path, { ...config, method: 'PATCH', body }) as Promise<ApiResponse<T>>
  },

  delete: <T>(path: string, config?: RequestConfig): Promise<ApiResponse<T>> => {
    return request<T>(path, { ...config, method: 'DELETE' }) as Promise<ApiResponse<T>>
  },

  // 特殊方法：处理 blob 类型响应
  getBlob: (path: string, config?: RequestConfig): Promise<Blob> => {
    return request<Blob>(path, { ...config, method: 'GET', responseType: 'blob' }) as Promise<Blob>
  },

  // 特殊方法：处理 text 类型响应
  getText: (path: string, config?: RequestConfig): Promise<string> => {
    return request<string>(path, { ...config, method: 'GET', responseType: 'text' }) as Promise<string>
  },

  // 特殊方法：处理 blob 类型的 post 请求
  postBlob: (path: string, body?: unknown, config?: RequestConfig): Promise<Blob> => {
    return request<Blob>(path, { ...config, method: 'POST', body, responseType: 'blob' }) as Promise<Blob>
  },

  // 特殊方法：处理 text 类型的 post 请求
  postText: (path: string, body?: unknown, config?: RequestConfig): Promise<string> => {
    return request<string>(path, { ...config, method: 'POST', body, responseType: 'text' }) as Promise<string>
  },
}

// ==================== 默认拦截器 ====================

// 添加默认错误拦截器（可以在这里处理全局错误提示）
interceptorManager.addErrorInterceptor((error) => {
  // 401 未授权 - 可以在这里触发登出或跳转登录页
  if (error.code === ApiErrorCode.UNAUTHORIZED) {
    tokenManager.clearTokens()
    // 可以通过事件或状态管理通知应用
    window.dispatchEvent(new CustomEvent('auth:unauthorized'))
  }

  // 这里可以添加全局错误提示逻辑
  console.error(`[API Error] Code: ${error.code}, Message: ${error.message}, RequestId: ${error.requestId}`)
})

export { request }
