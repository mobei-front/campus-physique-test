# 数智体测管理平台 (Physical Test Web) - Agent 开发指南

## 项目概述

数智体测管理平台是一个基于 Vue 3 的现代化前端应用，采用 Vite 7 构建工具、UnoCSS 原子化 CSS 框架、Naive UI 组件库和 Pinia 状态管理。该系统用于管理物理测试相关的业务流程，包括用户认证、角色权限、部门管理、审计日志、班级管理、学期管理、测试项目和测试结果等功能模块。

## 项目架构

### 技术栈

| 类别         | 技术                                                     | 版本              |
| ------------ | -------------------------------------------------------- | ----------------- |
| 前端框架     | Vue 3 (Composition API + `<script setup>`)               | ^3.5.29           |
| 构建工具     | Vite                                                     | ^7.3.1            |
| CSS 框架     | UnoCSS (Wind4 preset + Attributify + Icons + Typography) | ^66.6.6           |
| UI 组件库    | Naive UI                                                 | ^2.44.1           |
| 状态管理     | Pinia                                                    | ^3.0.4            |
| 路由         | Vue Router                                               | ^5.0.3            |
| 类型检查     | TypeScript                                               | ~5.9.3            |
| 样式预处理器 | Sass (Embedded)                                          | ^1.97.3           |
| 工具库       | VueUse                                                   | ^14.2.1           |
| 代码规范     | ESLint + Oxlint                                          | ^10.0.2 / ~1.50.0 |

### 目录结构

```
physicaltest-web/
├── public/                     # 静态资源
│   ├── favicon.ico
│   ├── logo.png
│   └── logo-white.png
├── src/
│   ├── api/                    # API 接口模块
│   │   ├── audit-log.ts       # 审计日志 API
│   │   ├── auth.ts            # 认证 API
│   │   ├── cas.ts             # CAS 单点登录 API
│   │   ├── casbin.ts          # Casbin 权限 API
│   │   ├── department.ts      # 部门管理 API
│   │   ├── request.ts         # Axios 请求封装
│   │   ├── role.ts            # 角色管理 API
│   │   ├── system-log.ts      # 系统日志 API
│   │   ├── types.ts           # API 类型定义
│   │   └── user.ts            # 用户管理 API
│   ├── components/             # 组件库
│   │   ├── auth/              # 认证相关组件
│   │   │   ├── login/         # 登录表单组件
│   │   │   │   ├── CasLoginForm.vue
│   │   │   │   ├── LoginForm.vue
│   │   │   │   └── RegisterForm.vue
│   │   │   └── casLogin/      # CAS 登录组件
│   │   ├── layouts/           # 布局组件
│   │   │   ├── pc/            # PC 端布局
│   │   │   │   ├── Header.vue
│   │   │   │   ├── Logo.vue
│   │   │   │   ├── Menu.vue
│   │   │   │   └── TabsBar.vue
│   │   │   └── mobile/        # 移动端布局
│   │   └── NaiveUIHooksProvider.ts  # Naive UI Hooks Provider
│   ├── composables/            # 组合式函数
│   │   ├── useAppEnhancements.ts    # 应用增强
│   │   ├── useBreadcrumb.ts         # 面包屑导航
│   │   ├── useForm.ts               # 表单处理
│   │   ├── useLoading.ts            # 加载状态
│   │   ├── useMessage.ts            # 消息提示
│   │   ├── useNetworkStatus.ts      # 网络状态
│   │   ├── usePermission.ts         # 权限控制
│   │   ├── useRequest.ts            # 请求封装
│   │   ├── useResponsive.ts         # 响应式布局
│   │   ├── useRouteEnhancements.ts  # 路由增强
│   │   └── useTable.ts              # 表格处理
│   ├── layouts/                # 页面布局
│   │   ├── default.vue        # 默认布局
│   │   ├── Mobile.vue         # 移动端布局
│   │   └── Pc.vue             # PC 端布局
│   ├── router/                 # 路由配置
│   │   ├── routes/
│   │   │   ├── index.ts       # 路由汇总
│   │   │   ├── mobileLayout.ts # 移动端路由
│   │   │   ├── pcLayout.ts    # PC 端路由
│   │   │   └── protectedRoutes.ts # 受保护路由
│   │   ├── index.ts           # 路由入口
│   │   └── types.ts           # 路由类型
│   ├── stores/                 # Pinia 状态管理
│   │   ├── app.ts             # 应用状态
│   │   ├── permission.ts      # 权限状态
│   │   ├── preferences.ts     # 偏好设置
│   │   ├── tabs.ts            # 标签页状态
│   │   ├── user.ts            # 用户状态
│   │   └── index.ts           # Store 导出
│   ├── styles/                 # 全局样式
│   │   └── main.scss
│   ├── theme/                  # 主题配置
│   │   └── naive-ui-theme.ts  # Naive UI 主题覆盖
│   ├── types/                  # TypeScript 类型定义
│   │   └── index.ts
│   ├── views/                  # 页面视图
│   │   ├── auth/              # 认证页面
│   │   │   ├── login.vue
│   │   │   └── casLogin.vue
│   │   ├── mobile/            # 移动端页面
│   │   │   ├── Class.vue
│   │   │   ├── Dashboard.vue
│   │   │   ├── Profile.vue
│   │   │   ├── Term.vue
│   │   │   ├── TestItem.vue
│   │   │   └── TestResult.vue
│   │   ├── pc/                # PC 端页面
│   │   │   ├── system/        # 系统管理
│   │   │   │   ├── AuditLog.vue
│   │   │   │   ├── Department.vue
│   │   │   │   ├── Role.vue
│   │   │   │   └── User.vue
│   │   │   ├── Class.vue
│   │   │   ├── Dashboard.vue
│   │   │   ├── Settings.vue
│   │   │   ├── Term.vue
│   │   │   ├── TestItem.vue
│   │   │   └── TestResult.vue
│   │   ├── 404.vue
│   │   └── index.vue
│   ├── App.vue                 # 根组件
│   └── main.ts                 # 应用入口
├── index.html                  # HTML 模板
├── package.json                # 项目配置
├── pnpm-workspace.yaml         # pnpm 工作区配置
├── vite.config.ts              # Vite 配置
├── uno.config.ts               # UnoCSS 配置
├── tsconfig.json               # TypeScript 配置
├── tsconfig.app.json           # 应用 TypeScript 配置
├── tsconfig.node.json          # Node TypeScript 配置
├── eslint.config.mjs           # ESLint 配置
├── .oxlintrc.json              # Oxlint 配置
├── .env                        # 环境变量
└── .env.development            # 开发环境变量
```

## 开发环境配置

### 系统要求

- **Node.js**: `^20.19.0 || >=22.12.0`
- **包管理器**: pnpm (推荐)

### 项目初始化

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build

# 预览生产构建
pnpm preview

# 类型检查
pnpm type-check

# 代码检查和修复 (Oxlint + ESLint)
pnpm lint

# 单独运行 Oxlint
pnpm lint:oxlint

# 单独运行 ESLint
pnpm lint:eslint
```

### 环境变量配置

项目使用 `.env` 文件进行环境配置：

**.env (基础配置)**:

```bash
VITE_APP_API_BASE_URL = https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/
VITE_APP_NAME = 数智体测管理平台
VITE_PREFERRED_LOGIN_METHOD = manual
VITE_CAS_LOGIN_URL = https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/api/v1/cas/login
```

**.env.development (开发环境)**:

```bash
VITE_APP_API_BASE_URL=https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/
```

## 核心功能模块

### 1. 用户认证系统

- **JWT Token 认证**: 使用 Bearer Token 进行身份验证
- **CAS 单点登录**: 支持企业级单点登录集成
- **多种登录方式**: 支持手动登录和 CAS 登录切换
- **Token 管理**: Access Token + Refresh Token 双令牌机制
- **用户管理**: 注册、登录、登出、密码修改等功能

### 2. 权限管理

- **角色管理**: 基于 RBAC 的角色权限系统
- **部门管理**: 组织架构和用户部门分配
- **Casbin 权限**: 基于 Casbin 的细粒度权限控制
- **超级管理员**: 支持超级管理员角色

### 3. 业务模块

- **班级管理**: 班级信息管理
- **学期管理**: 学期设置和管理
- **测试项目**: 体育测试项目配置
- **测试结果**: 学生测试成绩记录和管理

### 4. 系统监控

- **审计日志**: 记录用户操作和系统事件
- **系统日志**: 系统运行状态监控
- **健康检查**: API 可用性检测

## UI/UX 设计规范

### 主题配置

项目采用深色/浅色双主题设计，支持自动模式切换：

- **主色调**: 绿色系
  - 浅色模式: `#027b3e` (主色) / `#22c55e` (悬停)
  - 深色模式: `#22c55e` (主色) / `#4ade80` (悬停)
- **辅助色**: 信息蓝 (`#0ea5e9`)、成功绿 (`#22c55e`)、警告橙 (`#f59e0b`)、错误红 (`#ef4444`)
- **字体**: Inter (主字体), Fira Code (等宽字体)
- **圆角**: 8px 统一圆角设计

### 响应式设计

- **PC 端布局**: 侧边栏导航 + 顶部栏 + 标签页栏
- **移动端布局**: 底部导航 + 精简功能
- **自动路由重定向**: 根据设备类型自动跳转对应布局
- **断点**: 768px (移动端/PC端分界)

### UnoCSS 配置

```typescript
// uno.config.ts 主要配置
presets: [
  presetWind4(),       // Tailwind Wind4 预设
  presetAttributify(), // 属性化模式
  presetIcons(),       // 图标支持
  presetTypography(),  // 排版预设
  presetTagify(),      // 标签化模式
  presetRemToPx(),     // rem 转 px
  presetWebFonts(),    // Web 字体
]

// 自定义快捷方式
shortcuts: {
  'flex-center': 'flex justify-center items-center',
  'flex-col-center': 'flex flex-col justify-center items-center',
  'btn-primary': 'px-4 py-2 rounded-lg bg-primary-600 text-white hover:bg-primary-700 transition-colors',
}
```

## 代码规范与最佳实践

### Vue 组件规范

- 使用 `<script setup lang="ts">` 语法
- 组件命名采用 PascalCase（大驼峰命名）
- Props 类型定义使用 TypeScript 接口
- 使用 Pinia 进行状态管理
- 支持 HMR 热更新

### TypeScript 使用

- 所有组件和 API 调用均使用 TypeScript 类型定义
- API 响应统一格式：`{ code: number, message: string, data: T, requestId: string }`
- 使用接口定义数据结构，便于维护和类型检查

### 状态管理规范

```typescript
// 使用 Composition API 风格
export const useUserStore = defineStore('user', () => {
  // State
  const user = ref<UserResp | null>(null)

  // Getters
  const isLoggedIn = computed(() => !!user.value)

  // Actions
  async function login(credentials: LoginRequest): Promise<boolean> {
    // ...
  }

  return { user, isLoggedIn, login }
})

// HMR 支持
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useUserStore, import.meta.hot))
}
```

### 样式规范

- 使用 UnoCSS 原子化 CSS 类名
- 统一使用主题色和设计系统
- 通过 `uno.config.ts` 进行自定义配置和快捷方式

## API 集成

### 接口规范

- **Base URL**: `https://izbp1aky96260o40kl6e68z.tail9508a9.ts.net/api/v1`
- **认证方式**: Bearer Token
- **请求格式**: `application/json`
- **响应格式**: `application/json`

### 请求封装

项目使用 Axios 进行请求封装，支持：

- 请求/响应拦截器
- 自动添加 Token
- 401 自动处理
- 统一错误处理

### 主要 API 模块

| 模块     | 文件            | 说明                             |
| -------- | --------------- | -------------------------------- |
| 认证模块 | `auth.ts`       | 用户注册、登录、登出、令牌刷新   |
| 用户管理 | `user.ts`       | 用户列表、详情、创建、更新、删除 |
| 角色管理 | `role.ts`       | 角色列表、权限分配、用户角色管理 |
| 部门管理 | `department.ts` | 部门树、组织架构、用户部门分配   |
| 权限管理 | `casbin.ts`     | Casbin 权限策略、RBAC 模型       |
| CAS 登录 | `cas.ts`        | CAS 单点登录集成                 |
| 审计日志 | `audit-log.ts`  | 操作审计日志查询                 |
| 系统日志 | `system-log.ts` | 系统运行日志查询                 |

详细的 API 文档请参考 [FRONTEND_API.md](./FRONTEND_API.md)。

## 开发工作流

### 代码提交规范

- 遵循 ESLint 和 Oxlint 代码规范
- 提交前运行 `pnpm lint` 进行代码检查
- 提交前运行 `pnpm type-check` 进行类型检查

### 组件开发流程

1. 在 `src/components/` 目录下创建新组件
2. 使用 TypeScript 定义 Props 和 Emits
3. 遵循原子化 CSS 设计原则
4. 组件自动注册（通过 unplugin-vue-components）

### 路由配置

- 路由配置位于 `src/router/routes/`
- 使用懒加载优化性能：`() => import('@/views/...')`
- 路由守卫集成 Naive UI LoadingBar
- 自动根据设备类型重定向

### 路由守卫

```typescript
// 主要守卫功能
- LoadingBar 进度条控制
- 认证状态检查
- 设备类型检测和路由重定向
- 白名单路径处理
- 用户信息自动获取
```

## 部署与构建

### 构建配置

- 使用 Vite 进行构建优化
- 集成 UnoCSS 实现 CSS 压缩和优化
- 支持环境变量配置
- 自动导入 Vue 和 Naive UI API

### 部署建议

- 静态文件服务器部署
- 配置 API 代理或 CORS
- 环境变量正确配置

## 调试与测试

### 开发工具

- **Vue DevTools**: 推荐安装浏览器扩展进行组件调试
- **Vite**: 热模块替换 (HMR) 支持
- **TypeScript**: 实时类型检查
- **vite-plugin-vue-devtools**: 集成 Vue DevTools

### 浏览器支持

- 现代浏览器 (Chrome, Edge, Firefox, Safari)
- 推荐使用 Chromium 系列浏览器进行开发

## 维护与扩展

### 依赖管理

- 使用 pnpm workspace 和 catalog 进行依赖管理
- 定期更新依赖包保持安全和功能更新
- 遵循语义化版本控制

### 性能优化

- 组件懒加载
- 代码分割
- 图片优化
- API 请求优化
- Auto Import 减少打包体积

## 常见问题与解决方案

| 问题           | 解决方案                                            |
| -------------- | --------------------------------------------------- |
| 类型检查错误   | 运行 `pnpm type-check` 查看详细错误信息             |
| 样式不生效     | 检查 UnoCSS 配置和类名拼写                          |
| API 请求失败   | 检查环境变量和网络配置，确认后端服务运行            |
| 组件未注册     | 确保组件路径正确，检查 unplugin-vue-components 配置 |
| 主题切换不生效 | 检查 useAppStore 的 isDark computed 和 watch        |

## 团队协作

### 代码审查重点

- TypeScript 类型定义的准确性
- 组件 API 设计的合理性
- 样式规范的一致性
- API 调用的正确性
- 安全性检查（如权限验证）

### 文档维护

- API 接口变更需同步更新 [FRONTEND_API.md](./FRONTEND_API.md)
- 组件使用说明在组件注释中维护
- 架构决策记录在架构文档中

## 组合式函数 (Composables)

项目提供了一套完整的组合式函数，用于处理常见业务场景：

| 函数                   | 用途               |
| ---------------------- | ------------------ |
| `useAppEnhancements`   | 应用级别增强功能   |
| `useBreadcrumb`        | 面包屑导航管理     |
| `useForm`              | 表单验证和提交处理 |
| `useLoading`           | 加载状态管理       |
| `useMessage`           | 消息提示封装       |
| `useNetworkStatus`     | 网络状态检测       |
| `usePermission`        | 权限检查和控制     |
| `useRequest`           | 请求状态管理       |
| `useResponsive`        | 响应式布局检测     |
| `useRouteEnhancements` | 路由增强功能       |
| `useTable`             | 表格数据和分页管理 |
