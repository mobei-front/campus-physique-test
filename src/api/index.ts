/**
 * API 模块统一导出
 */

export { auditLogApi } from './audit-log'

// API 模块导出
export { authApi, profileApi } from './auth'

export { casApi, databaseApi, monitorApi } from './cas'
export { casbinApi } from './casbin'
export { classApi } from './class'
export { departmentApi } from './department'
// 请求工具导出
export { http, interceptorManager, request, tokenManager } from './request'
export { roleApi } from './role'
export { studentApi } from './student'
export { teacherApi } from './teacher'
export { syncCenterApi } from './sync-center'
export { systemLogApi } from './system-log'
export { termApi } from './term'
export { testItemApi } from './test-item'
export { testResultApi } from './test-result'
// 类型导出
export * from './types'
// 便捷导出 - 常用类型
export type {
  ApiError,
  ApiResponse,
  ClassResp,
  DepartmentResp,
  LoginResp,
  PageData,
  PageRequest,
  RoleResp,
  StudentResp,
  StudentStatusNoMappingSummaryResp,
  SyncOverviewResp,
  SyncResultResp,
  TermResp,
  TestItemResp,
  TestResultResp,
  UserResp,
} from './types'

export { ApiErrorCode } from './types'

export { userApi } from './user'
