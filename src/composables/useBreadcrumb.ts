import type { Ref } from 'vue'
import type { BreadcrumbItem } from '@/types'
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'

const globalBreadcrumbs = ref<BreadcrumbItem[]>([])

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

  const breadcrumbs = computed(() => globalBreadcrumbs.value)

  function setBreadcrumbs(items: BreadcrumbItem[]): void {
    globalBreadcrumbs.value = items
  }

  function pushBreadcrumb(item: BreadcrumbItem): void {
    globalBreadcrumbs.value.push(item)
  }

  function popBreadcrumb(): BreadcrumbItem | undefined {
    return globalBreadcrumbs.value.pop()
  }

  function clearBreadcrumbs(): void {
    globalBreadcrumbs.value = []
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

    globalBreadcrumbs.value = items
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
