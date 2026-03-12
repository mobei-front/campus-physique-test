import { createGlobalState } from '@vueuse/core'
import { ref } from 'vue'

export interface UseLoadingOptions {
  text?: string
}

const useGlobalLoadingState = createGlobalState(() => ({
  loading: ref(false),
  loadingCount: ref(0),
  loadingText: ref(''),
}))

export function useLoading() {
  const { loading, loadingCount, loadingText } = useGlobalLoadingState()

  function start(options?: UseLoadingOptions): void {
    loadingCount.value++
    loading.value = true
    if (options?.text) {
      loadingText.value = options.text
    }
  }

  function stop(): void {
    if (loadingCount.value > 0) {
      loadingCount.value--
    }
    if (loadingCount.value === 0) {
      loading.value = false
      loadingText.value = ''
    }
  }

  function forceStop(): void {
    loadingCount.value = 0
    loading.value = false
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
    loading,
    loadingCount,
    loadingText,
    start,
    stop,
    forceStop,
    wrap,
  }
}
