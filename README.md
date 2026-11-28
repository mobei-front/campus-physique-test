# 数智体测管理平台

数智体测管理平台的前端工程，面向学校体测业务提供学期、班级、学生、教师、测试项目和测试成绩的统一管理，并提供 PC 管理端与移动端两套自适应界面。

本仓库仅包含前端代码，需要配合独立部署的后端 API 服务使用。后端接口约定见 [FRONTEND_API.md](./FRONTEND_API.md)。

## 功能特性

- **运营仪表盘**：汇总当前学期、用户、班级、测试项目和成绩记录，提供常用业务入口。
- **体测业务管理**：支持学期、班级、学生、教师、测试项目等基础数据维护。
- **成绩管理**：支持成绩检索、录入与编辑、统计分析、Excel 导入导出、模板下载及成绩矩阵批量导入。
- **系统管理**：包含用户、角色、部门、同步中心、审计日志和 Casbin 权限策略管理。
- **多种认证方式**：支持账号密码登录、用户注册和 CAS 统一认证入口。
- **会话管理**：基于 JWT Bearer Token 认证，支持 Access Token 自动刷新、并发请求等待和登录失效处理。
- **权限与数据上下文**：基于权限码控制路由和菜单，支持部门切换，并通过 `X-Department-ID` 请求头传递当前部门。
- **双端适配**：以 768px 为断点自动切换 PC 与移动端路由；移动端提供面向学生的首页、成绩查询和个人中心。
- **后台交互体验**：提供多标签页、面包屑、加载进度、消息反馈、403/404 页面等后台常用能力。

> 前端权限控制用于界面展示和路由拦截，后端仍必须对接口及数据权限进行校验。

## 技术栈

| 分类 | 技术 |
| --- | --- |
| 核心框架 | Vue 3、TypeScript、Vue Router、Pinia |
| 构建工具 | Vite 7、pnpm |
| UI 与样式 | Naive UI、UnoCSS、Sass、Iconify |
| 工具库 | VueUse |
| 请求方案 | 原生 Fetch 封装、请求/响应/错误拦截器 |
| 工程规范 | ESLint、Oxlint、vue-tsc |
| 开发提效 | unplugin-auto-import、unplugin-vue-components、Vue DevTools |

## 环境要求

- Node.js：`^20.19.0 || >=22.12.0`
- pnpm：建议使用 `11.21.0`，与 GitHub Actions 部署环境保持一致
- 可访问的后端 API 服务

## 快速开始

### 1. 安装依赖

```bash
pnpm install
```

CI 或需要严格复现依赖版本的环境中可使用：

```bash
pnpm install --frozen-lockfile
```

### 2. 配置环境变量

开发环境默认读取 `.env` 和 `.env.development`。可在 `.env.development.local` 中覆盖本地配置，该文件不会提交到 Git：

```dotenv
VITE_APP_NAME=数智体测管理平台
VITE_APP_API_BASE_URL=https://api.example.com/
VITE_CAS_LOGIN_URL=https://api.example.com/api/v1/cas/login
```

可用变量如下：

| 变量 | 说明 |
| --- | --- |
| `VITE_APP_API_BASE_URL` | 后端服务源地址，通常填写到域名根路径并保留末尾 `/`，无需附加 `/api/v1` |
| `VITE_APP_NAME` | 页面标题，由 `index.html` 在构建时注入 |
| `VITE_CAS_LOGIN_URL` | `/auth/casLogin` 页面使用的 CAS 登录地址 |
| `VITE_BASE_PATH` | 可选，应用部署的基础路径，默认 `/`；子目录部署时需要配置 |

注意：

- Vite 环境变量在构建时注入，修改后需重启开发服务器；生产环境修改后需重新构建。
- 业务请求路径由前端统一拼接为 `/api/v1/...`，不要在 API 基础地址中重复添加该前缀。
- 当前请求模块使用 `VITE_APP_API_BASE_URL` 生成绝对请求地址。前后端不同源时，后端需正确配置 CORS。
- `.env` 中的配置会进入前端构建产物，不应存放服务端密钥或其他敏感信息。

### 3. 启动开发服务器

```bash
pnpm dev
```

默认访问 `http://localhost:5173`。根路径会根据设备宽度跳转至 `/pc/dashboard` 或 `/mobile/dashboard`，未登录用户会被引导至登录页。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `pnpm dev` | 启动 Vite 开发服务器并支持热更新 |
| `pnpm build` | 依次执行类型检查和生产构建 |
| `pnpm build-only` | 仅执行 Vite 生产构建，不执行类型检查 |
| `pnpm preview` | 本地预览生产构建产物 |
| `pnpm type-check` | 使用 vue-tsc 执行 TypeScript 类型检查 |
| `pnpm lint` | 依次运行 Oxlint 和 ESLint，并自动修复可修复问题 |

生产构建产物输出到 `dist/`。

## 项目结构

```text
web/
├── public/                     # 静态资源
├── src/
│   ├── api/                    # API 类型、业务接口和 Fetch 请求封装
│   ├── components/             # 通用、认证、PC 和移动端组件
│   ├── composables/            # 表格、表单、权限、请求等组合式函数
│   ├── layouts/                # 默认、PC 和移动端布局
│   ├── router/                 # 路由定义及认证、权限、设备适配守卫
│   ├── stores/                 # Pinia 用户、权限、学期、标签页等状态
│   ├── styles/                 # 全局样式
│   ├── theme/                  # Naive UI 主题配置
│   ├── types/                  # 通用类型
│   ├── views/                  # 登录、PC、移动端及异常页面
│   ├── App.vue                 # 全局 UI Provider
│   └── main.ts                 # 应用入口
├── .github/workflows/deploy.yml # GitHub Pages 自动部署工作流
├── .env                        # 公共环境配置
├── .env.development            # 开发环境配置
├── FRONTEND_API.md             # 后端接口对接文档
├── index.html                  # HTML 入口
├── package.json                # 依赖与脚本
├── pnpm-workspace.yaml         # pnpm catalog 依赖版本管理
├── uno.config.ts               # UnoCSS 配置
└── vite.config.ts              # Vite、自动导入和代理配置
```

依赖版本集中维护在 `pnpm-workspace.yaml` 的 `catalogs` 中，`package.json` 通过 `catalog:*` 引用。

## 路由与权限

主要路由分组：

| 路由 | 用途 |
| --- | --- |
| `/auth/login` | 账号登录、注册和 CAS 统一认证入口 |
| `/pc/*` | PC 管理端页面 |
| `/mobile/*` | 移动端页面 |
| `/403` | 无权限页面 |
| `/404` | 页面不存在 |

路由通过 `meta.permissions` 声明所需权限码，例如 `term:read`、`test-record:read` 和 `casbin:read`。用户登录后，前端会初始化权限目录及当前部门上下文，再执行菜单展示和路由校验。

权限匹配支持精确权限码以及 `resource:*`、`*:action`、`*:*` 通配形式。学生用户如果尚未完善身份码等档案信息，会被优先引导至个人档案页面。

## API 与认证约定

- 接口前缀：`/api/v1`
- 认证请求头：`Authorization: Bearer <accessToken>`
- 部门请求头：`X-Department-ID: <departmentId>`（存在当前部门时自动携带）
- 默认请求超时：30 秒
- 登录凭证和用户信息保存在浏览器 `localStorage` 中
- 收到 401 时尝试刷新 Token；刷新失败后清理本地会话并返回登录页

统一 JSON 响应结构：

```typescript
interface ApiResponse<T> {
  code: number
  message: string
  data: T
  requestId: string
}
```

其中 `code === 0` 表示成功。请求封装同时兼容 `requestId` 和 `request_id` 字段，并支持 JSON、Blob 和文本响应。

具体接口、参数及数据模型以 [FRONTEND_API.md](./FRONTEND_API.md) 和 `src/api/types.ts` 为准。

## 构建与部署

### 通用静态部署

1. 配置生产环境变量，可在 `.env.production.local` 中设置：

   ```dotenv
   VITE_APP_NAME=数智体测管理平台
   VITE_APP_API_BASE_URL=https://api.example.com/
   VITE_CAS_LOGIN_URL=https://api.example.com/api/v1/cas/login
   ```

2. 执行构建：

   ```bash
   pnpm install --frozen-lockfile
   pnpm build
   ```

3. 将 `dist/` 发布到 Nginx、对象存储静态网站或其他静态 Web 服务器。

项目使用 Vue Router HTML5 History 模式，服务器必须将未匹配的前端路由回退到 `index.html`。Nginx 核心配置示例：

```nginx
server {
    listen 80;
    server_name example.com;
    root /usr/share/nginx/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

部署时还需确保：

- 前端与 API 均可通过 HTTPS 访问，避免 HTTPS 页面请求 HTTP 接口被浏览器拦截。
- 后端 CORS 允许前端部署域名，以及 `Authorization`、`X-Department-ID` 等请求头。
- 子目录部署时同时设置 `VITE_BASE_PATH`，并调整 Web 服务器的基础路径和回退规则。

### GitHub Pages

仓库已配置 `.github/workflows/deploy.yml`：

- 推送到 `main` 或 `master` 分支时触发，也支持手动触发。
- 使用 Node.js 22 和 pnpm 11.21.0 安装依赖并构建。
- 自动设置 GitHub Pages 对应的 `VITE_BASE_PATH`。
- 将 `dist/index.html` 复制为 `dist/404.html`，用于 SPA 路由刷新回退。
- 将构建产物发布到 GitHub Pages。

启用前请在仓库的 **Settings → Pages** 中将部署来源设置为 **GitHub Actions**，并确保构建时使用的 API 地址为可公开访问的生产地址。

## 开发约定

- 使用 Vue 3 Composition API、`<script setup lang="ts">` 和 TypeScript。
- 源码内使用 `@/` 指向 `src/`。
- Vue API、Naive UI 消息 hooks 和 Naive UI 组件支持自动导入；`auto-imports.d.ts`、`components.d.ts` 为生成文件，请勿手工维护。
- 新增业务接口时，在 `src/api/` 中维护请求函数和类型，并通过 `src/api/index.ts` 按需导出。
- 新增受保护页面时，同时配置路由、页面组件及所需权限码；PC 和移动端能力差异应与后端权限保持一致。
- 提交前建议执行：

  ```bash
  pnpm lint
  pnpm type-check
  pnpm build
  ```

## 相关文档

- [前端接口对接文档](./FRONTEND_API.md)
- [Vite 配置](https://vite.dev/config/)
- [Vue 3 文档](https://cn.vuejs.org/)
- [Naive UI 文档](https://www.naiveui.com/zh-CN/os-theme)
- [UnoCSS 文档](https://unocss.dev/)
