import type { Ref } from 'vue'
import type { BreadcrumbItem } from '@/types'
import { createGlobalState } from '@vueuse/core'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const useGlobalBreadcrumbsState = createGlobalState(() => ({
  breadcrumbs: ref<BreadcrumbItem[]>([]),
}))

export interface UseBreadcrumbReturn {
  breadcrumbs: Ref<BreadcrumbItem[]>
  setBreadcrumbs: (items: BreadcrumbItem[]) => void
  pushBreadcrumb: (item: BreadcrumbItem) => void
  popBreadcrumb: () => BreadcrumbItem | undefined
  clearBreadcrumbs: () => void
  generateFromRoute: () => BreadcrumbItem[]
}

export function useBreadcrumb(): UseBreadcrumbReturn {
  const route = useRoute()
  const state = useGlobalBreadcrumbsState()

  const breadcrumbs = computed(() => state.breadcrumbs.value)

  function setBreadcrumbs(items: BreadcrumbItem[]): void {
    state.breadcrumbs.value = items
  }

  function pushBreadcrumb(item: BreadcrumbItem): void {
    state.breadcrumbs.value.push(item)
  }

  function popBreadcrumb(): BreadcrumbItem | undefined {
    return state.breadcrumbs.value.pop()
  }

  function clearBreadcrumbs(): void {
    state.breadcrumbs.value = []
  }

  function generateFromRoute(): BreadcrumbItem[] {
    const items: BreadcrumbItem[] = []
    const matched = route.matched.filter(r => r.meta?.title)

    matched.forEach((r) => {
      items.push({
        label: r.meta?.title as string,
        path: r.path,
        icon: r.meta?.icon as string | undefined,
      })
    })

    state.breadcrumbs.value = items
    return items
  }

  return {
    breadcrumbs,
    setBreadcrumbs,
    pushBreadcrumb,
    popBreadcrumb,
    clearBreadcrumbs,
    generateFromRoute,
  }
}

export function useRouteBreadcrumb() {
  const route = useRoute()

  const routeBreadcrumbs = computed<BreadcrumbItem[]>(() => {
    const items: BreadcrumbItem[] = []
    const matched = route.matched.filter(r => r.meta?.title)

    matched.forEach((r) => {
      items.push({
        label: r.meta?.title as string,
        path: r.path,
        icon: r.meta?.icon as string | undefined,
      })
    })

    return items
  })

  return {
    routeBreadcrumbs,
  }
}
