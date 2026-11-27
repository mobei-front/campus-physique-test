# 前端接口对接文档

## 基础信息

- **Base URL**: `https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/api/v1`
- **认证方式**: Bearer Token (JWT)
- **请求格式**: `application/json`
- **响应格式**: `application/json`

## 统一响应格式

```typescript
interface Response<T = any> {
  code: number // 0 成功，非0 失败
  message: string // 响应消息
  data: T // 响应数据
  requestId: string // 请求追踪ID
}

interface PageData<T> {
  list: T[]
  page: number
  pageSize: number
  total: number
}
```

## 认证

所有需要认证的接口在请求头中携带：

```
Authorization: Bearer <accessToken>
```

---

# 一、认证模块

## 1.1 用户注册

**POST** `/auth/register`

**请求体**:

```typescript
{
  userName: string;       // 必填，3-64字符
  email: string;          // 必填，邮箱格式
  password: string;       // 必填，6-64字符
  nickName?: string;      // 可选，最大64字符
  phone?: string;         // 可选，手机号格式
  registerMethod?: string; // 可选，枚举: manual, casAutoCreate, adminCreate
}
```

**响应**: `UserResp`

---

## 1.2 用户登录

**POST** `/auth/login`

**请求体**:

```typescript
{
  userName: string // 必填
  password: string // 必填
}
```

**响应**:

```typescript
{
  accessToken: string
  refreshToken: string
  expiresIn: number // 过期时间（秒）
  tokenType: string // "Bearer"
  user: UserResp
}
```

---

## 1.3 刷新令牌

**POST** `/auth/refresh`

**请求体**:

```typescript
{
  refreshToken: string // 必填
}
```

**响应**: 同登录响应

---

## 1.4 用户登出

**POST** `/auth/logout`

**认证**: 需要

**响应**: `{}`

---

# 二、个人中心模块

## 2.1 获取用户资料

**GET** `/profile`

**认证**: 需要

**响应**: `UserResp`

---

## 2.2 更新用户资料

**PUT** `/profile`

**认证**: 需要

**请求体**:

```typescript
{
  nickName?: string;  // 最大64字符
  phone?: string;     // 手机号格式
  avatar?: string;    // 最大512字符
}
```

**响应**: `UserResp`

---

## 2.3 修改密码

**POST** `/profile/change-password`

**认证**: 需要

**请求体**:

```typescript
{
  oldPassword: string // 必填，6-64字符
  newPassword: string // 必填，6-64字符
}
```

---

# 三、用户管理模块

> 列表和创建需要管理员权限

## 3.1 获取用户列表

**GET** `/users`

**认证**: 需要（管理员）

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码，默认1 |
| pageSize | int | 否 | 每页数量，默认20，最大100 |
| sortBy | string | 否 | 排序字段 |
| order | string | 否 | 排序方向: asc/desc |
| userName | string | 否 | 用户名筛选 |
| email | string | 否 | 邮箱筛选 |
| status | int | 否 | 状态: 0禁用, 1启用 |

**响应**: `PageData<UserResp>`

---

## 3.2 获取用户详情

**GET** `/users/:id`

**认证**: 需要

**路径参数**: `id` - 用户ID (UUID)

**响应**: `UserResp`

---

## 3.3 创建用户

**POST** `/users`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  userName: string;       // 必填，3-64字符
  email?: string;         // 邮箱格式
  password: string;       // 必填，6-64字符
  nickName?: string;      // 最大64字符
  phone?: string;         // 手机号格式
  registerMethod?: string;
}
```

**响应**: `UserResp`

---

## 3.4 更新用户

**PUT** `/users/:id`

**认证**: 需要

**请求体**:

```typescript
{
  nickName?: string;
  phone?: string;
  avatar?: string;
}
```

---

## 3.5 部分更新用户

**PATCH** `/users/:id`

**认证**: 需要

**请求体**:

```typescript
{
  nickName?: string;
  phone?: string;
  avatar?: string;
  status?: number;  // 0或1
}
```

---

## 3.6 删除用户

**DELETE** `/users/:id`

**认证**: 需要（管理员）

---

# 四、角色管理模块

## 4.1 获取角色列表

**GET** `/roles`

**认证**: 需要

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| name | string | 否 | 角色名称筛选 |
| code | string | 否 | 角色编码筛选 |
| status | int | 否 | 状态筛选 |
| type | string | 否 | 类型: system/custom |

**响应**: `PageData<RoleResp>`

---

## 4.2 获取所有启用角色

**GET** `/roles/all`

**认证**: 需要

**响应**: `RoleSimpleResp[]`

```typescript
interface RoleSimpleResp {
  id: string
  name: string
  code: string
}
```

---

## 4.3 获取权限列表

**GET** `/roles/permissions`

**认证**: 需要

**响应**: `PermissionGroupResp[]`

```typescript
interface PermissionGroupResp {
  group: string
  permissions: PermissionResp[]
}

interface PermissionResp {
  id: string
  name: string
  code: string
  description: string
  group: string
}
```

---

## 4.4 获取角色详情

**GET** `/roles/:id`

**认证**: 需要

**响应**: `RoleResp`

```typescript
interface RoleResp {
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
```

---

## 4.5 创建角色

**POST** `/roles`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  name: string;           // 必填，1-64字符
  code: string;           // 必填，1-32字符
  description?: string;   // 最大256字符
  type?: string;          // system/custom
  sort?: number;
  permissions?: string[]; // 权限编码数组
}
```

---

## 4.6 更新角色

**PUT** `/roles/:id`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  name: string;
  description?: string;
  sort?: number;
  permissions?: string[];
}
```

---

## 4.7 部分更新角色

**PATCH** `/roles/:id`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  name?: string;
  description?: string;
  type?: string;
  sort?: number;
  status?: number;
  permissions?: string[];
}
```

---

## 4.8 删除角色

**DELETE** `/roles/:id`

**认证**: 需要（管理员）

---

## 4.9 获取角色用户列表

**GET** `/roles/users`

**认证**: 需要

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| roleId | string | 是 | 角色ID |
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |

**响应**: `PageData<RoleUserResp>`

---

## 4.10 添加用户角色

**POST** `/roles/users`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  userId: string;   // 必填
  roleId: string;   // 必填
  isPrimary?: boolean;
}
```

---

## 4.11 批量分配角色

**POST** `/roles/users/batch-assign`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  userIds: string[];  // 必填，用户ID数组
  roleId: string;     // 必填，角色ID
}
```

---

## 4.12 设置用户角色

**PUT** `/roles/users/:id`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  roleIds: string[];   // 角色ID数组
  primaryId?: string;  // 主角色ID
}
```

---

## 4.13 移除用户角色

**DELETE** `/roles/users/:userId/:roleId`

**认证**: 需要（管理员）

---

## 4.14 设置主角色

**PUT** `/roles/users/:userId/:roleId/primary`

**认证**: 需要（管理员）

---

## 4.15 检查用户权限

**POST** `/roles/users/:userId/check-permission`

**认证**: 需要

**请求体**:

```typescript
{
  permission: string // 权限编码
}
```

**响应**: `{ hasPermission: boolean }`

---

## 4.16 获取用户权限

**GET** `/roles/users/:userId/permissions`

**认证**: 需要

**响应**: `string[]` (权限编码数组)

---

# 五、部门管理模块

## 5.1 获取部门列表

**GET** `/departments`

**认证**: 需要

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |
| name | string | 否 | 部门名称筛选 |
| code | string | 否 | 部门编码筛选 |
| status | int | 否 | 状态筛选 |

**响应**: `PageData<DepartmentResp>`

---

## 5.2 获取部门树

**GET** `/departments/tree`

**认证**: 需要

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| rootId | string | 否 | 根节点ID |

**响应**: `DepartmentTreeResp[]`

```typescript
interface DepartmentTreeResp {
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
```

---

## 5.3 获取部门详情

**GET** `/departments/:id`

**认证**: 需要

**响应**: `DepartmentResp`

```typescript
interface DepartmentResp {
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
```

---

## 5.4 创建部门

**POST** `/departments`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  name: string;          // 必填，1-128字符
  code: string;          // 必填，1-64字符
  parentId?: string;     // 父部门ID
  sort?: number;
  description?: string;  // 最大512字符
  leaderId?: string;     // 负责人ID
  leaderName?: string;   // 负责人姓名
}
```

---

## 5.5 更新部门

**PUT** `/departments/:id`

**认证**: 需要（管理员）

**请求体**: 同创建

---

## 5.6 部分更新部门

**PATCH** `/departments/:id`

**认证**: 需要（管理员）

**请求体**: 所有字段可选

---

## 5.7 删除部门

**DELETE** `/departments/:id`

**认证**: 需要（管理员）

---

## 5.8 获取子部门

**GET** `/departments/:id/children`

**认证**: 需要

**响应**: `DepartmentResp[]`

---

## 5.9 移动部门

**PUT** `/departments/:id/move`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  targetParentId?: string;  // 目标父部门ID，null表示移到根级
}
```

---

## 5.10 获取部门用户

**GET** `/departments/users`

**认证**: 需要

**查询参数**:
| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| departmentId | string | 是 | 部门ID |
| page | int | 否 | 页码 |
| pageSize | int | 否 | 每页数量 |

**响应**: `PageData<DepartmentUserResp>`

---

## 5.11 添加用户到部门

**POST** `/departments/users`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  userId: string;       // 必填
  departmentId: string; // 必填
  isPrimary?: boolean;
  position?: string;    // 职位
}
```

---

## 5.12 批量移动用户

**POST** `/departments/users/batch-move`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  userIds: string[];    // 用户ID数组
  departmentId: string; // 目标部门ID
  isPrimary?: boolean;
}
```

---

## 5.13 设置用户部门

**PUT** `/departments/users/:userId`

**认证**: 需要（管理员）

**请求体**:

```typescript
{
  departmentIds: string[]; // 部门ID数组
  primaryId?: string;      // 主部门ID
}
```

---

## 5.14 从部门移除用户

**DELETE** `/departments/users/:userId/:departmentId`

**认证**: 需要（管理员）

---

## 5.15 设置主部门

**PUT** `/departments/users/:userId/:departmentId/primary`

**认证**: 需要（管理员）

---

# 六、Casbin 权限管理模块

> 所有接口需要管理员权限

## 6.1 获取 Casbin 状态

**GET** `/casbin/status`

**响应**: `{ initialized: boolean }`

---

## 6.2 重新加载策略

**POST** `/casbin/reload`

---

## 6.3 保存策略

**POST** `/casbin/save`

---

## 6.4 获取所有策略

**GET** `/casbin/policies`

**响应**: `CasbinPolicyListResp`

---

## 6.5 添加策略

**POST** `/casbin/policies`

**请求体**:

```typescript
{
  subject: string // user:xxx 或 role:xxx
  domain: string // dept:xxx
  object: string // 资源路径
  action: string // GET/POST/PUT/DELETE
}
```

---

## 6.6 删除策略

**DELETE** `/casbin/policies`

**请求体**: 同添加

---

## 6.7 获取所有分组策略

**GET** `/casbin/groupings`

---

## 6.8 添加分组策略

**POST** `/casbin/groupings`

**请求体**:

```typescript
{
  user: string // user:xxx
  role: string // role:xxx
  domain: string // dept:xxx
}
```

---

## 6.9 删除分组策略

**DELETE** `/casbin/groupings`

**请求体**: 同添加

---

## 6.10 权限检查

**POST** `/casbin/enforce`

**请求体**:

```typescript
{
  subject: string
  domain: string
  object: string
  action: string
}
```

**响应**: `{ allowed: boolean }`

---

## 6.11 RBAC - 用户角色管理

### 获取用户角色

**GET** `/casbin/rbac/users/roles?userId=xxx&departmentId=xxx`

### 分配角色给用户

**POST** `/casbin/rbac/users/roles`

**请求体**:

```typescript
{
  userId: string
  roleCode: string
  departmentId: string
}
```

### 移除用户角色

**DELETE** `/casbin/rbac/users/roles`

**请求体**: 同分配

---

## 6.12 RBAC - 用户权限

### 获取用户权限

**GET** `/casbin/rbac/users/permissions?userId=xxx&departmentId=xxx`

### 检查用户权限

**POST** `/casbin/rbac/users/check-permission`

**请求体**:

```typescript
{
  userId: string
  departmentId: string
  resource: string
  action: string
}
```

---

## 6.13 RBAC - 角色权限

### 获取角色权限

**GET** `/casbin/rbac/roles/permissions?roleCode=xxx&departmentId=xxx`

### 添加角色权限

**POST** `/casbin/rbac/roles/permissions`

**请求体**:

```typescript
{
  roleCode: string
  departmentId: string
  resource: string
  action: string
}
```

### 删除角色权限

**DELETE** `/casbin/rbac/roles/permissions`

**请求体**: 同添加

---

## 6.14 超级管理员管理

### 获取超级管理员列表

**GET** `/casbin/super-admin`

### 检查是否为超级管理员

**GET** `/casbin/super-admin/check?userId=xxx`

### 设置超级管理员

**POST** `/casbin/super-admin`

**请求体**: `{ userId: string }`

### 撤销超级管理员

**DELETE** `/casbin/super-admin`

**请求体**: `{ userId: string }`

---

# 七、审计日志模块

> 所有接口需要管理员权限

## 7.1 查询审计日志列表

**GET** `/audit-logs`

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| traceId | string | 追踪ID |
| userId | string | 用户ID |
| userName | string | 用户名 |
| method | string | HTTP方法 |
| path | string | 请求路径 |
| action | string | 操作类型 |
| resource | string | 资源类型 |
| status | string | 状态 |
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| page | int | 页码 |
| pageSize | int | 每页数量 |
| sortBy | string | 排序字段 |
| order | string | 排序方向 |

---

## 7.2 获取审计日志详情

**GET** `/audit-logs/:id`

---

## 7.3 根据追踪ID查询

**GET** `/audit-logs/trace/:traceId`

---

## 7.4 获取审计日志统计

**GET** `/audit-logs/statistics`

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| groupBy | string | 分组方式: action/user/resource/status |

---

## 7.5 删除旧日志

**DELETE** `/audit-logs/clean?before=2024-01-01`

---

# 八、系统日志模块

> 所有接口需要管理员权限

## 8.1 查询系统日志列表

**GET** `/system-logs`

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| level | string | 日志级别: debug/info/warn/error/fatal |
| category | string | 日志分类 |
| source | string | 日志来源: internal/api/cli/cron |
| title | string | 标题 |
| traceId | string | 追踪ID |
| userId | string | 用户ID |
| userName | string | 用户名 |
| resource | string | 资源类型 |
| resourceId | string | 资源ID |
| action | string | 操作 |
| resolved | boolean | 是否已处理 |
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| page | int | 页码 |
| pageSize | int | 每页数量 |

---

## 8.2 创建系统日志

**POST** `/system-logs`

---

## 8.3 获取系统日志详情

**GET** `/system-logs/:id`

---

## 8.4 标记为已处理

**PUT** `/system-logs/:id/resolve`

**请求体**:

```typescript
{
  resolvedBy?: string;
  resolvedNote?: string;
}
```

---

## 8.5 批量标记已处理

**PUT** `/system-logs/batch-resolve`

**请求体**:

```typescript
{
  ids: string[];
  resolvedNote?: string;
}
```

---

## 8.6 删除系统日志

**DELETE** `/system-logs/:id`

---

## 8.7 删除旧日志

**DELETE** `/system-logs/clean?before=2024-01-01`

---

## 8.8 获取系统日志统计

**GET** `/system-logs/statistics`

**查询参数**:
| 参数 | 类型 | 说明 |
|------|------|------|
| startTime | string | 开始时间 |
| endTime | string | 结束时间 |
| groupBy | string | 分组方式: level/category/source |

---

# 九、数据库管理模块

> 所有接口需要管理员权限

## 9.1 数据库连接状态

**GET** `/database/ping`

---

## 9.2 连接池统计

**GET** `/database/stats`

---

## 9.3 中间库列表

**GET** `/database/bridges`

---

# 十、CAS 单点登录模块

## 10.1 CAS 登录入口

**GET** `/cas/login?returnUrl=xxx`

> 重定向到 CAS 登录页面

---

## 10.2 CAS 登录回调

**GET** `/cas/callback?ticket=xxx&returnUrl=xxx`

---

## 10.3 CAS 登出

**GET** `/cas/logout?returnUrl=xxx`

---

## 10.4 获取 CAS 登录 URL

**GET** `/cas/login-url?returnUrl=xxx`

**响应**: `{ loginUrl: string }`

---

## 10.5 获取 CAS 登出 URL

**GET** `/cas/logout-url?returnUrl=xxx`

**响应**: `{ logoutUrl: string }`

---

## 10.6 用户在线状态检测

**POST** `/cas/online-detect`

**响应**: `{ isAlive: boolean }`

---

# 十一、系统监控模块

## 11.1 健康检查

**GET** `/health`

**响应**:

```typescript
{
  status: string
  timestamp: string
}
```

---

## 11.2 Ping 测试

**GET** `/ping`

**响应**: `{ message: "pong" }`

---

# 十二、公共数据结构

## UserResp

```typescript
interface UserResp {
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
```

## DepartmentUserResp

```typescript
interface DepartmentUserResp {
  id: string
  userId: string
  userName: string
  nickName: string
  email: string
  isPrimary: boolean
  position: string
  joinedAt: string
}
```

---

# 十三、错误码说明

| HTTP状态码 | 说明                       |
| ---------- | -------------------------- |
| 200        | 成功                       |
| 201        | 创建成功                   |
| 204        | 删除成功（无返回体）       |
| 400        | 参数错误                   |
| 401        | 未授权/Token过期           |
| 403        | 权限不足                   |
| 404        | 资源不存在                 |
| 409        | 资源冲突（如用户名已存在） |
| 500        | 服务器内部错误             |

---

# 十四、前端请求示例

## TypeScript/Axios 封装示例

```typescript
import axios, { AxiosInstance, AxiosRequestConfig } from 'axios'

const api: AxiosInstance = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// 请求拦截器 - 添加 Token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// 响应拦截器 - 统一处理错误
api.interceptors.response.use(
  response => response.data,
  (error) => {
    if (error.response?.status === 401) {
      // Token 过期，尝试刷新
      // 或跳转登录页
    }
    return Promise.reject(error.response?.data || error)
  }
)

// API 调用示例
export const authApi = {
  login: (data: LoginReq) => api.post<Response<LoginResp>>('/auth/login', data),
  register: (data: RegisterReq) => api.post<Response<UserResp>>('/auth/register', data),
  logout: () => api.post<Response>('/auth/logout'),
  refresh: (refreshToken: string) => api.post<Response<LoginResp>>('/auth/refresh', { refreshToken }),
}

export const userApi = {
  list: (params: ListUserReq) => api.get<Response<PageData<UserResp>>>('/users', { params }),
  get: (id: string) => api.get<Response<UserResp>>(`/users/${id}`),
  create: (data: CreateUserReq) => api.post<Response<UserResp>>('/users', data),
  update: (id: string, data: UpdateUserReq) => api.put<Response<UserResp>>(`/users/${id}`, data),
  patch: (id: string, data: PatchUserReq) => api.patch<Response<UserResp>>(`/users/${id}`, data),
  delete: (id: string) => api.delete(`/users/${id}`),
}

export const roleApi = {
  list: (params: ListRoleReq) => api.get<Response<PageData<RoleResp>>>('/roles', { params }),
  all: () => api.get<Response<RoleSimpleResp[]>>('/roles/all'),
  permissions: () => api.get<Response<PermissionGroupResp[]>>('/roles/permissions'),
  get: (id: string) => api.get<Response<RoleResp>>(`/roles/${id}`),
  create: (data: CreateRoleReq) => api.post<Response<RoleResp>>('/roles', data),
  update: (id: string, data: UpdateRoleReq) => api.put<Response<RoleResp>>(`/roles/${id}`, data),
  delete: (id: string) => api.delete(`/roles/${id}`),
}

export const departmentApi = {
  list: (params: ListDepartmentReq) => api.get<Response<PageData<DepartmentResp>>>('/departments', { params }),
  tree: (rootId?: string) => api.get<Response<DepartmentTreeResp[]>>('/departments/tree', { params: { rootId } }),
  get: (id: string) => api.get<Response<DepartmentResp>>(`/departments/${id}`),
  create: (data: CreateDepartmentReq) => api.post<Response<DepartmentResp>>('/departments', data),
  update: (id: string, data: UpdateDepartmentReq) => api.put<Response<DepartmentResp>>(`/departments/${id}`, data),
  delete: (id: string) => api.delete(`/departments/${id}`),
  move: (id: string, targetParentId?: string) => api.put(`/departments/${id}/move`, { targetParentId }),
  children: (id: string) => api.get<Response<DepartmentResp[]>>(`/departments/${id}/children`),
  users: (departmentId: string, params?: PageRequest) =>
    api.get<Response<PageData<DepartmentUserResp>>>('/departments/users', { params: { departmentId, ...params } }),
}
```
