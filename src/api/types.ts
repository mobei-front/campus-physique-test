/**
 * API 统一类型定义
 * 基于 FRONTEND_API.md 文档
 */

// ==================== 统一响应格式 ====================

/**
 * 统一响应结构
 */
export interface ApiResponse<T = unknown> {
  code: number
  message: string
  data: T
  requestId: string
}

/**
 * 分页数据结构
 */
export interface PageData<T> {
  list: T[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

/**
 * 分页请求参数
 */
export interface PageRequest {
  page?: number
  pageSize?: number
  sortBy?: string
  order?: 'asc' | 'desc'
}

/**
 * 通用选项类型响应
 */
export interface OptionResp {
  value: string
  label: string
}

/**
 * 查询参数类型（支持任意对象）
 */
export type QueryParams = Record<string, unknown>

// ==================== 错误码 ====================

/**
 * API 错误码枚举
 */
export enum ApiErrorCode {
  SUCCESS = 0,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_ERROR = 500,
}

/**
 * API 错误类
 */
export class ApiError extends Error {
  code: number
  requestId: string
  data?: unknown

  constructor(code: number, message: string, requestId: string, data?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.requestId = requestId
    this.data = data
  }
}

// ==================== 用户相关类型 ====================

/**
 * 用户响应数据
 */
export interface UserResp {
  id: string
  userName: string
  nickName: string
  email: string
  phone: string
  avatar: string
  status: number // 0禁用, 1启用
  role: string
  registerMethod: string
  lastLogin?: string
  lastLoginUA: string
  lastLoginIP: string
  createdAt: string
  updatedAt: string
}

/**
 * 用户列表请求参数
 */
export interface ListUserRequest extends PageRequest {
  userName?: string
  email?: string
  status?: number
}

/**
 * 用户注册请求
 */
export interface RegisterRequest {
  userName: string
  email: string
  password: string
  nickName?: string
  phone?: string
  registerMethod?: string
}

/**
 * 创建用户请求
 */
export interface CreateUserRequest {
  userName: string
  email?: string
  password: string
  nickName?: string
  phone?: string
  registerMethod?: string
}

/**
 * 更新用户请求
 */
export interface UpdateUserRequest {
  nickName?: string
  phone?: string
  avatar?: string
}

/**
 * 部分更新用户请求
 */
export interface PatchUserRequest extends UpdateUserRequest {
  status?: number
}

// ==================== 认证相关类型 ====================

/**
 * 登录请求
 */
export interface LoginRequest {
  userName: string
  password: string
}

/**
 * 登录响应
 */
export interface LoginResp {
  accessToken: string
  refreshToken: string
  expiresIn: number
  tokenType: string
  user: UserResp
}

/**
 * 刷新令牌请求
 */
export interface RefreshTokenRequest {
  refreshToken: string
}

/**
 * 修改密码请求
 */
export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

// ==================== 角色相关类型 ====================

/**
 * 角色响应数据
 */
export interface RoleResp {
  id: string
  name: string
  code: string
  description: string
  type: string
  status: number
  sort: number
  permissions: string[]
  userCount: number
  createdAt: string
  updatedAt: string
}

/**
 * 角色简单响应
 */
export interface RoleSimpleResp {
  id: string
  name: string
  code: string
}

/**
 * 权限响应
 */
export interface PermissionResp {
  id: string
  name: string
  code: string
  description: string
  group: string
}

/**
 * 权限组响应
 */
export interface PermissionGroupResp {
  group: string
  permissions: PermissionResp[]
}

/**
 * 角色列表请求参数
 */
export interface ListRoleRequest extends PageRequest {
  name?: string
  code?: string
  status?: number
  type?: string
}

/**
 * 创建角色请求
 */
export interface CreateRoleRequest {
  name: string
  code: string
  description?: string
  type?: string
  sort?: number
  permissions?: string[]
}

/**
 * 更新角色请求
 */
export interface UpdateRoleRequest {
  name: string
  description?: string
  sort?: number
  permissions?: string[]
}

/**
 * 部分更新角色请求
 */
export interface PatchRoleRequest {
  name?: string
  description?: string
  type?: string
  sort?: number
  status?: number
  permissions?: string[]
}

/**
 * 角色用户响应
 */
export interface RoleUserResp {
  id: string
  userId: string
  userName: string
  nickName: string
  email: string
  isPrimary: boolean
  joinedAt: string
}

/**
 * 添加用户角色请求
 */
export interface AddUserRoleRequest {
  userId: string
  roleId: string
  isPrimary?: boolean
}

/**
 * 批量分配角色请求
 */
export interface BatchAssignRoleRequest {
  userIds: string[]
  roleId: string
}

/**
 * 设置用户角色请求
 */
export interface SetUserRolesRequest {
  roleIds: string[]
  primaryId?: string
}

/**
 * 检查权限请求
 */
export interface CheckPermissionRequest {
  permission: string
}

/**
 * 检查权限响应
 */
export interface CheckPermissionResp {
  hasPermission: boolean
}

// ==================== 部门相关类型 ====================

/**
 * 部门响应数据
 */
export interface DepartmentResp {
  id: string
  name: string
  code: string
  parentId?: string
  sort: number
  status: number
  description: string
  leaderId?: string
  leaderName: string
  level: number
  path: string
  userCount: number
  createdAt: string
  updatedAt: string
}

/**
 * 部门树响应
 */
export interface DepartmentTreeResp {
  id: string
  name: string
  code: string
  parentId?: string
  sort: number
  status: number
  description: string
  leaderId?: string
  leaderName: string
  level: number
  userCount: number
  children: DepartmentTreeResp[]
}

/**
 * 部门用户响应
 */
export interface DepartmentUserResp {
  id: string
  userId: string
  userName: string
  nickName: string
  email: string
  isPrimary: boolean
  position: string
  joinedAt: string
}

/**
 * 部门列表请求参数
 */
export interface ListDepartmentRequest extends PageRequest {
  name?: string
  code?: string
  status?: number
}

/**
 * 创建部门请求
 */
export interface CreateDepartmentRequest {
  name: string
  code: string
  parentId?: string | null
  sort?: number
  description?: string
  leaderId?: string
  leaderName?: string
}

/**
 * 更新部门请求
 */
export interface UpdateDepartmentRequest {
  name: string
  code: string
  parentId?: string | null
  sort?: number
  description?: string
  leaderId?: string
  leaderName?: string
}

/**
 * 部分更新部门请求
 */
export interface PatchDepartmentRequest {
  name?: string
  code?: string
  parentId?: string | null
  sort?: number
  description?: string
  leaderId?: string
  leaderName?: string
  status?: number
}

/**
 * 移动部门请求
 */
export interface MoveDepartmentRequest {
  targetParentId?: string | null
}

/**
 * 添加用户到部门请求
 */
export interface AddUserToDepartmentRequest {
  userId: string
  departmentId: string
  isPrimary?: boolean
  position?: string
}

/**
 * 批量移动用户请求
 */
export interface BatchMoveUsersRequest {
  userIds: string[]
  departmentId: string
  isPrimary?: boolean
}

/**
 * 设置用户部门请求
 */
export interface SetUserDepartmentsRequest {
  departmentIds: string[]
  primaryId?: string
}

// ==================== Casbin 相关类型 ====================

/**
 * Casbin 状态响应
 */
export interface CasbinStatusResp {
  initialized: boolean
}

/**
 * Casbin 策略
 */
export interface CasbinPolicy {
  subject: string
  domain: string
  object: string
  action: string
}

/**
 * Casbin 分组策略
 */
export interface CasbinGrouping {
  user: string
  role: string
  domain: string
}

/**
 * Casbin 策略列表响应
 */
export interface CasbinPolicyListResp {
  policies: CasbinPolicy[]
}

/**
 * Casbin 分组策略列表响应
 */
export interface CasbinGroupingListResp {
  groupings: CasbinGrouping[]
}

/**
 * 权限检查响应
 */
export interface EnforceResp {
  allowed: boolean
}

/**
 * RBAC 角色请求
 */
export interface RbacRoleRequest {
  userId: string
  roleCode: string
  departmentId: string
}

/**
 * RBAC 权限检查请求
 */
export interface RbacCheckPermissionRequest {
  userId: string
  departmentId: string
  resource: string
  action: string
}

/**
 * RBAC 角色权限请求
 */
export interface RbacRolePermissionRequest {
  roleCode: string
  departmentId: string
  resource: string
  action: string
}

export interface CasbinDataPermission {
  roleCode: string
  domain: string
  resource: string
  action: string
  scopeType: string
  selectedDepartments: CasbinDepartment[]
}

export interface CasbinDataPermissionRequest {
  roleCode: string
  departmentId: string
  resource: string
  action: string
  scopeType: string
  selectedDepartmentIds?: string[]
}

export interface CasbinResolveDataScopeRequest {
  userId: string
  departmentId: string
  resource: string
  action: string
}

export interface CasbinResolveDataScopeResp {
  userId: string
  departmentId: string
  resource: string
  action: string
  allowed: boolean
  includeSelf: boolean
  scopeTypes: string[]
  departmentIds: string[]
  departments: CasbinDepartment[]
}

export interface CasbinUserRolesResp {
  userId: string
  departmentId: string
  roles: string[]
}

export interface CasbinUserPermissionsResp {
  userId: string
  departmentId: string
  permissions: CasbinPolicy[]
}

export interface CasbinRolePermissionsResp {
  roleCode: string
  departmentId: string
  permissions: CasbinPolicy[]
}

export interface CasbinSuperAdmin {
  userId: string
}

export interface CasbinSuperAdminListResp {
  users: CasbinSuperAdmin[]
}

export interface CasbinDepartment {
  id: string
  name: string
  code: string
  isPrimary: boolean
}

export interface CasbinContextResp {
  userId: string
  departmentId: string
  primaryDepartmentId: string
  departments: CasbinDepartment[]
  roles: string[]
  permissions: CasbinPolicy[]
  permissionKeys: string[]
  dataPermissions: CasbinDataPermission[]
  isSuperAdmin: boolean
}

/**
 * 超级管理员请求
 */
export interface SuperAdminRequest {
  userId: string
}

// ==================== 审计日志相关类型 ====================

/**
 * 审计日志响应
 */
export interface AuditLogResp {
  id: string
  traceId: string
  spanId: string
  parentSpanId: string
  userId?: string
  userName?: string
  method: string
  path: string
  query: string
  requestBody: string
  action: string
  resource: string
  resourceId: string
  status: string
  statusCode: number
  errorMsg: string
  clientIp: string
  userAgent: string
  latency: number
  extra: unknown
  createdAt: string
}

/**
 * 审计日志列表请求参数
 */
export interface ListAuditLogRequest extends PageRequest {
  traceId?: string
  userId?: string
  userName?: string
  method?: string
  path?: string
  action?: string
  resource?: string
  status?: string
  startTime?: string
  endTime?: string
}

/**
 * 审计日志统计请求
 */
export interface AuditLogStatisticsRequest {
  startTime?: string
  endTime?: string
  groupBy?: 'action' | 'user' | 'resource' | 'status'
}

// ==================== 系统日志相关类型 ====================

/**
 * 系统日志响应
 */
export interface SystemLogResp {
  id: string
  level: string
  category: string
  source: string
  title: string
  message?: string
  traceId?: string
  userId?: string
  userName?: string
  resource?: string
  resourceId?: string
  action?: string
  data?: string
  resolved: boolean
  resolvedBy?: string
  resolvedAt?: string
  resolvedNote?: string
  createdAt: string
}

/**
 * 系统日志列表请求参数
 */
export interface ListSystemLogRequest extends PageRequest {
  level?: string
  category?: string
  source?: string
  title?: string
  traceId?: string
  userId?: string
  userName?: string
  resource?: string
  resourceId?: string
  action?: string
  resolved?: boolean
  startTime?: string
  endTime?: string
}

/**
 * 创建系统日志请求
 */
export interface CreateSystemLogRequest {
  level: string
  category: string
  source: string
  title: string
  message?: string
  traceId?: string
  userId?: string
  userName?: string
  resource?: string
  resourceId?: string
  action?: string
  data?: string
}

/**
 * 标记已处理请求
 */
export interface ResolveLogRequest {
  resolvedBy?: string
  resolvedNote?: string
}

/**
 * 批量标记已处理请求
 */
export interface BatchResolveLogRequest {
  ids: string[]
  resolvedNote?: string
}

/**
 * 系统日志统计请求
 */
export interface SystemLogStatisticsRequest {
  startTime?: string
  endTime?: string
  groupBy?: 'level' | 'category' | 'source'
}

// ==================== CAS 单点登录相关类型 ====================

/**
 * CAS 登录 URL 响应
 */
export interface CasLoginUrlResp {
  loginUrl: string
}

/**
 * CAS 登出 URL 响应
 */
export interface CasLogoutUrlResp {
  logoutUrl: string
}

/**
 * CAS 在线检测响应
 */
export interface CasOnlineDetectResp {
  isAlive: boolean
}

// ==================== 系统监控相关类型 ====================

/**
 * 健康检查响应
 */
export interface HealthResp {
  status: string
  timestamp: string
}

/**
 * Ping 响应
 */
export interface PingResp {
  message: string
}

/**
 * 数据库连接池统计
 */
export interface DatabaseStatsResp {
  maxOpenConnections: number
  openConnections: number
  inUse: number
  idle: number
  waitCount: number
  waitDuration: number
}

// ==================== 班级管理相关类型 ====================

/**
 * 班级响应数据
 */
export interface ClassResp {
  id: string
  name: string
  code: string
  externalId?: string
  departmentId: string
  departmentName: string
  headTeacherId?: string
  headTeacherName: string
  teacherIds?: string[]
  teacherNames?: string[]
  studentCount: number
  useStudentStatusNoMapping: boolean
  allowSync: boolean
  syncStatus: string
  conflictReason?: string
  status: number
  createdAt: string
  updatedAt: string
}

/**
 * 班级列表请求参数
 */
export interface ListClassRequest extends PageRequest {
  name?: string
  code?: string
  departmentId?: string
  teacherId?: string
  status?: number
}

/**
 * 创建班级请求
 */
export interface CreateClassRequest {
  name: string
  code: string
  departmentId: string
  externalId?: string
  useStudentStatusNoMapping?: boolean
  headTeacherId?: string
  teacherIds?: string[]
  allowSync?: boolean
}

/**
 * 更新班级请求
 */
export interface UpdateClassRequest {
  name: string
  code: string
  departmentId: string
  externalId?: string
  useStudentStatusNoMapping?: boolean
  headTeacherId?: string
  teacherIds?: string[]
  allowSync?: boolean
  status?: number
}

/**
 * 部分更新班级请求
 */
export interface PatchClassRequest {
  name?: string
  code?: string
  departmentId?: string
  termId?: string
  externalId?: string
  useStudentStatusNoMapping?: boolean
  headTeacherId?: string
  teacherIds?: string[]
  allowSync?: boolean
  status?: number
}

export interface ResolveClassConflictRequest {
  bridgeName?: string
  strategy: 'use_local' | 'use_bridge' | 'manual'
  className?: string
  departmentId?: string
  useStudentStatusNoMapping?: boolean
}

export interface ClassConflictSnapshotResp {
  className: string
  departmentName: string
  departmentCode: string
  termName: string
  termCode: string
  externalId: string
  useStudentStatusNoMapping: boolean
}

export interface ClassConflictDetailResp {
  local: ClassConflictSnapshotResp
  bridge: ClassConflictSnapshotResp
}

export interface ConflictResolutionHistoryResp {
  id: string
  classId: string
  strategy: string
  operatorId?: string
  operatorName?: string
  conflictReason: string
  localSnapshot: Record<string, unknown>
  bridgeSnapshot: Record<string, unknown>
  resultSnapshot: Record<string, unknown>
  createdAt: string
}

// ==================== 学期管理相关类型 ====================

/**
 * 学期响应数据
 */
export interface TermResp {
  id: string
  name: string
  code: string
  startDate: string
  endDate: string
  status: number
  isCurrent: boolean
  allowSync: boolean
  syncStatus: string
  lastSyncedAt?: string
  createdAt: string
  updatedAt: string
}

/**
 * 学期列表请求参数
 */
export interface ListTermRequest extends PageRequest {
  name?: string
  code?: string
  status?: number
  startDate?: string
  endDate?: string
}

/**
 * 创建学期请求
 */
export interface CreateTermRequest {
  name: string
  code: string
  startDate: string
  endDate: string
  allowSync?: boolean
}

/**
 * 更新学期请求
 */
export interface UpdateTermRequest {
  name: string
  code: string
  startDate: string
  endDate: string
  allowSync?: boolean
  status?: number
}

/**
 * 部分更新学期请求
 */
export interface PatchTermRequest {
  name?: string
  code?: string
  startDate?: string
  endDate?: string
  allowSync?: boolean
  isCurrent?: boolean
  status?: number
}

// ==================== 测试项目相关类型 ====================

/**
 * 测试项目响应数据
 */
export interface TestItemResp {
  id: string
  name: string
  code: string
  description: string
  scoreFormatType: 'number' | 'decimal' | 'range' | 'time_format'
  unit: string
  minValue: number
  maxValue: number
  decimalPlaces: number
  genderLimit: 'all' | 'male' | 'female'
  isActive: boolean
  isPreset: boolean
  createdAt: string
  updatedAt: string
}

/**
 * 测试项目列表请求参数
 */
export interface ListTestItemRequest extends PageRequest {
  name?: string
  code?: string
  isActive?: boolean
}

/**
 * 创建测试项目请求
 */
export interface CreateTestItemRequest {
  name: string
  code: string
  description?: string
  scoreFormatType: 'number' | 'decimal' | 'range' | 'time_format'
  unit: string
  minValue: number
  maxValue: number
  decimalPlaces: number
  genderLimit: 'all' | 'male' | 'female'
  isActive: boolean
}

/**
 * 更新测试项目请求
 */
export interface UpdateTestItemRequest {
  name: string
  code: string
  description?: string
  scoreFormatType: 'number' | 'decimal' | 'range' | 'time_format'
  unit: string
  minValue: number
  maxValue: number
  decimalPlaces: number
  genderLimit: 'all' | 'male' | 'female'
  isActive: boolean
}

/**
 * 部分更新测试项目请求
 */
export interface PatchTestItemRequest {
  name?: string
  code?: string
  description?: string
  scoreFormatType?: 'number' | 'decimal' | 'range' | 'time_format'
  unit?: string
  minValue?: number
  maxValue?: number
  decimalPlaces?: number
  genderLimit?: 'all' | 'male' | 'female'
  isActive?: boolean
}

// ==================== 测试结果相关类型 ====================

/**
 * 测试结果响应数据
 */
export interface TestResultResp {
  id: string
  studentId: string
  studentNo: string
  originalStudentNo: string
  studentName: string
  gender: string
  classId: string
  className: string
  termId: string
  termName: string
  testItemId: string
  testItemName: string
  score?: number
  scoreValue: string
  scoreFormatType?: 'number' | 'decimal' | 'range' | 'time_format'
  unit: string
  remark?: string
  testDate: string
  testerId?: string
  testerName: string
  createdAt: string
  updatedAt: string
}

/**
 * 测试结果列表请求参数
 */
export interface ListTestResultRequest extends PageRequest {
  studentId?: string
  studentName?: string
  classId?: string
  termId?: string
  testItemId?: string
  testDate?: string
  testerId?: string
}

/**
 * 创建测试结果请求
 */
export interface CreateTestResultRequest {
  studentId: string
  classId: string
  termId: string
  testItemId: string
  score: string | number
  testDate: string
  remark?: string
}

/**
 * 更新测试结果请求
 */
export interface UpdateTestResultRequest {
  studentId: string
  classId: string
  termId: string
  testItemId: string
  score: string | number
  testDate: string
  remark?: string
}

export interface MatrixScoreItemRequest {
  testItemId: string
  score: string | number
}

export interface MatrixScoreRowRequest {
  studentId: string
  scores: MatrixScoreItemRequest[]
}

export interface UpsertMatrixTestResultRequest {
  termId: string
  classId: string
  testDate: string
  rows: MatrixScoreRowRequest[]
}

/**
 * 批量创建测试结果请求
 */
export interface BatchCreateTestResultRequest {
  results: Omit<CreateTestResultRequest, 'id'>[]
}

/**
 * 测试结果统计请求
 */
export interface TestResultStatisticsRequest {
  classId?: string
  termId: string
  testItemId: string
  startDate?: string
  endDate?: string
}

/**
 * 测试结果统计响应
 */
export interface TestResultStatisticsResp {
  average: number
  highest: number
  lowest: number
  passRate: number
  totalCount: number
  data?: Array<{
    score: number
    count: number
  }>
}

// ==================== 学生相关类型 ====================

export interface StudentResp {
  id: string
  userId?: string
  studentId: string
  studentNo: string
  studentStatusNo?: string
  studentStatusConfirmed: boolean
  studentName: string
  classId: string
  className: string
  useStudentStatusNoMapping: boolean
  gender: string
  phone: string
  email: string
  identityCode: string
  status: number
  createdAt: string
  updatedAt: string
}

export interface ListStudentRequest extends PageRequest {
  classId?: string
  termId?: string
  status?: number
  keyword?: string
  missingStatusNo?: boolean
}

export interface CreateStudentRequest {
  studentNo: string
  studentStatusNo?: string
  studentName: string
  classId: string
  gender: '男' | '女' | 'male' | 'female'
  phone?: string
  email?: string
  identityCode?: string
  status?: number
  studentStatusConfirmed?: boolean
}

export interface UpdateStudentRequest extends CreateStudentRequest {}

export interface PatchStudentRequest {
  studentNo?: string
  studentStatusNo?: string
  studentName?: string
  classId?: string
  gender?: '男' | '女' | 'male' | 'female'
  phone?: string
  email?: string
  identityCode?: string
  status?: number
  studentStatusConfirmed?: boolean
}

export interface UpdateCurrentStudentRequest {
  studentName?: string
  studentStatusNo?: string
  phone?: string
  email?: string
}

export interface StudentStatusNoMappingSummaryResp {
  classId?: string
  className?: string
  missingCount: number
}

// ==================== 同步中心相关类型 ====================

export interface SyncOverviewResp {
  bridgeNames: string[]
  syncEnabled: boolean
  syncIntervalMinutes: number
  syncBridgeName: string
  syncActions: string[]
  bridgeOrganizationCount: number
  bridgeTermCount: number
  bridgeClassCount: number
  bridgeStudentCount: number
  bridgeTeacherCount: number
  bridgeCourseCount: number
  localDepartmentCount: number
  localExternalClassCount: number
  localStudentCount: number
  localTeacherUserCount: number
}

export interface SyncResultResp {
  action: string
  success: boolean
  message: string
  createdCount: number
  updatedCount: number
  assignedCount: number
  skippedCount: number
  processedCount: number
  warnings?: string[]
}

export interface SyncBatchResp {
  id: string
  action: string
  triggerMode: string
  bridgeName: string
  status: string
  title: string
  message: string
  userId?: string
  userName?: string
  createdCount: number
  updatedCount: number
  assignedCount: number
  skippedCount: number
  processedCount: number
  extra?: Record<string, unknown>
  createdAt: string
}

// ==================== 请求配置类型 ====================

/**
 * 请求配置
 */
export interface RequestConfig extends Omit<RequestInit, 'body'> {
  params?: object
  body?: unknown
  timeout?: number
  skipAuth?: boolean
  responseType?: 'json' | 'blob' | 'text'
}

/**
 * 请求拦截器
 */
export type RequestInterceptor = (config: RequestConfig) => RequestConfig | Promise<RequestConfig>

/**
 * 响应拦截器
 */
export type ResponseInterceptor<T = unknown> = (response: ApiResponse<T>) => ApiResponse<T> | Promise<ApiResponse<T>>

/**
 * 错误拦截器
 */
export type ErrorInterceptor = (error: ApiError) => void | Promise<void>
