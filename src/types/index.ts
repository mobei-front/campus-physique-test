export type MaybePromise<T> = T | Promise<T>

export type Nullable<T> = T | null

export type Optional<T> = T | undefined

export type Nullish<T> = T | null | undefined

export type LayoutMode = 'side' | 'top' | 'mix'

export type ContentWidth = 'fluid' | 'fixed'

export type Language = 'zh-CN' | 'en-US'

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

export type Prettify<T> = {
  [K in keyof T]: T[K]
} & {}

export type Exact<T, Shape> = T extends Shape ? (Exclude<keyof T, keyof Shape> extends never ? T : never) : never

export interface SelectOption<T = string> {
  label: string
  value: T
  disabled?: boolean
  children?: SelectOption<T>[]
}

export interface TreeNode<T = Record<string, unknown>> {
  id: string | number
  label: string
  children?: TreeNode<T>[]
  disabled?: boolean
  isLeaf?: boolean
  data?: T
}

export interface TablePagination {
  page: number
  pageSize: number
  itemCount: number
  pageCount: number
}

export interface FormFieldRule {
  required?: boolean
  message?: string
  trigger?: 'blur' | 'change' | ['blur', 'change']
  validator?: (rule: unknown, value: unknown) => MaybePromise<boolean | Error>
}

export interface MenuItem {
  key: string
  label: string
  icon?: string
  path?: string
  children?: MenuItem[]
  badge?: string | number
  disabled?: boolean
}

export interface BreadcrumbItem {
  label: string
  path?: string
  icon?: string
}

export interface TabItem {
  key: string
  label: string
  path: string
  closable?: boolean
  icon?: string
}

export type StatusType = 'success' | 'error' | 'warning' | 'info' | 'default'

export interface StatusOption {
  value: number | string
  label: string
  type: StatusType
}

export const USER_STATUS_OPTIONS: StatusOption[] = [
  { value: 0, label: '禁用', type: 'error' },
  { value: 1, label: '启用', type: 'success' },
]

export const COMMON_STATUS_OPTIONS: StatusOption[] = [
  { value: 0, label: '禁用', type: 'error' },
  { value: 1, label: '启用', type: 'success' },
]

export interface FileUploadResponse {
  id: string
  name: string
  url: string
  size: number
  type: string
}

export interface ExportOptions {
  filename?: string
  format?: 'xlsx' | 'csv' | 'pdf'
  columns?: string[]
}
