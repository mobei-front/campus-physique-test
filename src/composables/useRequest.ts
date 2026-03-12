import type { ComputedRef, Ref, ShallowRef } from 'vue'
import type { ApiError, ApiResponse, PageData, PageRequest } from '@/api'
import { useDebounceFn, useThrottleFn } from '@vueuse/core'
import { computed, ref, shallowRef } from 'vue'
import { interceptorManager } from '@/api'

export interface UseRequestOptions<T, _P extends unknown[]> {
  immediate?: boolean
  initialData?: T
  onSuccess?: (data: T) => void
  onError?: (error: ApiError) => void
  onFinally?: () => void
  debounce?: number
  throttle?: number
}

export interface UseRequestReturn<T, P extends unknown[]> {
  data: ShallowRef<T | undefined>
  loading: Ref<boolean>
  error: ShallowRef<ApiError | null>
  execute: (...args: P) => Promise<ApiResponse<T>>
  abort: () => void
  isReady: ComputedRef<boolean>
  isEmpty: ComputedRef<boolean>
  reset: () => void
}

export function useRequest<T, P extends unknown[] = []>(
  requestFn: (...args: P) => Promise<ApiResponse<T>>,
  options: UseRequestOptions<T, P> = {},
): UseRequestReturn<T, P> {
  const {
    immediate = false,
    initialData,
    onSuccess,
    onError,
    onFinally,
    debounce,
    throttle,
  } = options

  const data = shallowRef<T | undefined>(initialData)
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)
  const abortController = ref<AbortController | null>(null)

  async function execute(...args: P): Promise<ApiResponse<T>> {
    loading.value = true
    error.value = null
    abortController.value = new AbortController()

    try {
      const response = await requestFn(...args)

      if (response.code === 0) {
        data.value = response.data
        onSuccess?.(response.data)
      }

      return response
    }
    catch (err) {
      const apiError = err as ApiError
      error.value = apiError
      onError?.(apiError)
      throw apiError
    }
    finally {
      loading.value = false
      onFinally?.()
    }
  }

  const debouncedExecute = debounce ? useDebounceFn(execute, debounce) : null
  const throttledExecute = throttle ? useThrottleFn(execute, throttle) : null

  const finalExecute = (debouncedExecute || throttledExecute || execute) as (...args: P) => Promise<ApiResponse<T>>

  function abort(): void {
    abortController.value?.abort()
    loading.value = false
  }

  function reset(): void {
    data.value = initialData
    loading.value = false
    error.value = null
    abortController.value = null
  }

  const isReady = computed(() => !loading.value && data.value !== undefined)
  const isEmpty = computed(() => data.value === undefined || data.value === null)

  if (immediate) {
    finalExecute(...([] as unknown as P))
  }

  return {
    data,
    loading,
    error,
    execute: finalExecute,
    abort,
    isReady,
    isEmpty,
    reset,
  }
}

export interface UseLazyRequestReturn<T, P extends unknown[]> extends UseRequestReturn<T, P> {
  pending: Ref<boolean>
}

export function useLazyRequest<T, P extends unknown[] = []>(
  requestFn: (...args: P) => Promise<ApiResponse<T>>,
  options: Omit<UseRequestOptions<T, P>, 'immediate'> = {},
): UseLazyRequestReturn<T, P> {
  const result = useRequest(requestFn, { ...options, immediate: false })
  const pending = result.loading

  return {
    ...result,
    pending,
  }
}

export interface UsePaginationOptions<T, R extends PageRequest> {
  requestFn: (params: R) => Promise<ApiResponse<PageData<T>>>
  defaultPageSize?: number
  immediate?: boolean
  params?: Partial<R>
}

export interface UsePaginationReturn<T, _R extends PageRequest> {
  list: ShallowRef<T[]>
  loading: Ref<boolean>
  error: ShallowRef<ApiError | null>
  page: Ref<number>
  pageSize: Ref<number>
  total: Ref<number>
  totalPages: ComputedRef<number>
  hasNext: ComputedRef<boolean>
  hasPrev: ComputedRef<boolean>
  refresh: () => Promise<void>
  nextPage: () => Promise<void>
  prevPage: () => Promise<void>
  goToPage: (p: number) => Promise<void>
  changePageSize: (size: number) => Promise<void>
  reset: () => void
}

export function usePagination<T, R extends PageRequest = PageRequest>(
  options: UsePaginationOptions<T, R>,
): UsePaginationReturn<T, R> {
  const {
    requestFn,
    defaultPageSize = 10,
    immediate = true,
    params: defaultParams = {} as Partial<R>,
  } = options

  const list = shallowRef<T[]>([])
  const loading = ref(false)
  const error = shallowRef<ApiError | null>(null)
  const page = ref(1)
  const pageSize = ref(defaultPageSize)
  const total = ref(0)

  const totalPages = computed(() => Math.ceil(total.value / pageSize.value) || 1)
  const hasNext = computed(() => page.value < totalPages.value)
  const hasPrev = computed(() => page.value > 1)

  async function fetch(): Promise<void> {
    loading.value = true
    error.value = null

    try {
      const response = await requestFn({
        ...defaultParams,
        page: page.value,
        pageSize: pageSize.value,
      } as R)

      if (response.code === 0 && response.data) {
        list.value = response.data.list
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
    await fetch()
  }

  async function nextPage(): Promise<void> {
    if (hasNext.value) {
      page.value++
      await fetch()
    }
  }

  async function prevPage(): Promise<void> {
    if (hasPrev.value) {
      page.value--
      await fetch()
    }
  }

  async function goToPage(p: number): Promise<void> {
    if (p >= 1 && p <= totalPages.value) {
      page.value = p
      await fetch()
    }
  }

  async function changePageSize(size: number): Promise<void> {
    pageSize.value = size
    page.value = 1
    await fetch()
  }

  function reset(): void {
    list.value = []
    loading.value = false
    error.value = null
    page.value = 1
    pageSize.value = defaultPageSize
    total.value = 0
  }

  if (immediate) {
    fetch()
  }

  return {
    list,
    loading,
    error,
    page,
    pageSize,
    total,
    totalPages,
    hasNext,
    hasPrev,
    refresh,
    nextPage,
    prevPage,
    goToPage,
    changePageSize,
    reset,
  }
}

export function setupGlobalErrorInterceptor(
  handler: (error: ApiError) => void,
): void {
  interceptorManager.addErrorInterceptor(handler)
}
