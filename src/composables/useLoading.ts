import { ref } from 'vue'

const globalLoading = ref(false)
const loadingCount = ref(0)
const loadingText = ref('')

export interface UseLoadingOptions {
  text?: string
}

export function useLoading() {
  function start(options?: UseLoadingOptions): void {
    loadingCount.value++
    globalLoading.value = true
    if (options?.text) {
      loadingText.value = options.text
    }
  }

  function stop(): void {
    if (loadingCount.value > 0) {
      loadingCount.value--
    }
    if (loadingCount.value === 0) {
      globalLoading.value = false
      loadingText.value = ''
    }
  }

  function forceStop(): void {
    loadingCount.value = 0
    globalLoading.value = false
    loadingText.value = ''
  }

  async function wrap<T>(fn: () => Promise<T>, options?: UseLoadingOptions): Promise<T> {
    start(options)
    try {
      return await fn()
    }
    finally {
      stop()
    }
  }

  return {
    loading: globalLoading,
    loadingCount,
    loadingText,
    start,
    stop,
    forceStop,
    wrap,
  }
}
