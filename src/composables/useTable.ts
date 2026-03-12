import type { DataTableColumns, DataTableRowKey, PaginationProps } from 'naive-ui'
import type { ComputedRef, Ref, ShallowRef } from 'vue'
import type { ApiError, ApiResponse, PageData, PageRequest } from '@/api'
import { tryOnMounted } from '@vueuse/core'
import { computed, ref, shallowRef } from 'vue'

export interface UseTableOptions<T, R extends PageRequest> {
  requestFn: (params: R) => Promise<ApiResponse<PageData<T>>>
  defaultPageSize?: number
  immediate?: boolean
  params?: Partial<R>
  rowKey?: (row: T) => string | number
}

export interface UseTableReturn<T, R extends PageRequest> {
  data: ShallowRef<T[]>
  loading: Ref<boolean>
  error: ShallowRef<ApiError | null>
  pagination: ComputedRef<PaginationProps>
  selectedRowKeys: Ref<DataTableRowKey[]>
  checkedRowKeys: Ref<DataTableRowKey[]>
  searchParams: Ref<Partial<R>>
  refresh: () => Promise<void>
  search: (params?: Partial<R>) => Promise<void>
  reset: () => Promise<void>
  handlePageChange: (page: number) => Promise<void>
  handlePageSizeChange: (pageSize: number) => Promise<void>
  handleCheck: (rowKeys: DataTableRowKey[]) => void
  handleSelect: (rowKeys: DataTableRowKey[]) => void
  clearSelection: () => void
  getRowKey: (row: T) => string | number
}

export function useTable<T, R extends PageRequest = PageRequest>(
  options: UseTableOptions<T, R>,
): UseTableReturn<T, R> {
  const {
    requestFn,
    defaultPageSize = 10,
    immediate = true,
    params: defaultParams = {} as Partial<R>,
    rowKey = (row: T) => ((row as any).id as string | number) || JSON.stringify(row),
  } = options

  const data = shallowRef<T[]>([])
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)
  const selectedRowKeys = ref<DataTableRowKey[]>([])
  const checkedRowKeys = ref<DataTableRowKey[]>([])
  const searchParams = ref<Partial<R>>({ ...defaultParams }) as Ref<Partial<R>> as Ref<Partial<R>>

  const pagination = computed<PaginationProps>(() => ({
    page: page.value,
    pageSize: pageSize.value,
    itemCount: total.value,
    showSizePicker: true,
    pageSizes: [10, 20, 50, 100],
    showQuickJumper: true,
    prefix: ({ itemCount }) => `共 ${itemCount} 条`,
  }))

  async function fetchData(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      const response = await requestFn({
        ...searchParams.value,
        page: page.value,
        pageSize: pageSize.value,
      } as R)

      if (response.code === 0 && response.data) {
        data.value = response.data.list
        total.value = response.data.pagination.total
      }
    }
    catch (err) {
      error.value = err as ApiError
    }
    finally {
      loading.value = false
    }
  }

  async function refresh(): Promise<void> {
    await fetchData()
  }

  async function search(params?: Partial<R>): Promise<void> {
    if (params) {
      const filteredParams = Object.fromEntries(
        Object.entries(params).filter(([_, v]) => v !== undefined && v !== null && v !== ''),
      )
      searchParams.value = filteredParams as Partial<R>
    }
    else {
      searchParams.value = { ...defaultParams }
    }
    page.value = 1
    await fetchData()
  }

  async function reset(): Promise<void> {
    searchParams.value = { ...defaultParams }
    page.value = 1
    pageSize.value = defaultPageSize
    selectedRowKeys.value = []
    checkedRowKeys.value = []
    await fetchData()
  }

  async function handlePageChange(p: number): Promise<void> {
    page.value = p
    await fetchData()
  }

  async function handlePageSizeChange(size: number): Promise<void> {
    pageSize.value = size
    page.value = 1
    await fetchData()
  }

  function handleCheck(rowKeys: DataTableRowKey[]): void {
    checkedRowKeys.value = rowKeys
  }

  function handleSelect(rowKeys: DataTableRowKey[]): void {
    selectedRowKeys.value = rowKeys
  }

  function clearSelection(): void {
    selectedRowKeys.value = []
    checkedRowKeys.value = []
  }

  function getRowKey(row: T): string | number {
    return rowKey(row)
  }

  tryOnMounted(() => {
    if (immediate) {
      fetchData()
    }
  })

  return {
    data,
    loading,
    error,
    pagination,
    selectedRowKeys,
    checkedRowKeys,
    searchParams,
    refresh,
    search,
    reset,
    handlePageChange,
    handlePageSizeChange,
    handleCheck,
    handleSelect,
    clearSelection,
    getRowKey,
  }
}

export function createTableColumns<T>(columns: DataTableColumns<T>): DataTableColumns<T> {
  return columns
}
