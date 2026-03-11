/**
 * API 模块统一导出
 */

export { auditLogApi } from './audit-log'

// API 模块导出
export { authApi, profileApi } from './auth'

export { casApi, databaseApi, monitorApi } from './cas'
export { casbinApi } from './casbin'
export { departmentApi } from './department'
// 请求工具导出
export { http, interceptorManager, request, tokenManager } from './request'
export { roleApi } from './role'
export { systemLogApi } from './system-log'
// 类型导出
export * from './types'
// 便捷导出 - 常用类型
export type {
  ApiError,
  ApiResponse,
  DepartmentResp,
  LoginResp,
  PageData,
  PageRequest,
  RoleResp,
  UserResp,
} from './types'

export { ApiErrorCode } from './types'

export { userApi } from './user'
