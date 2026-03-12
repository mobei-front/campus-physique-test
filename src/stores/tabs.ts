import type { TabItem } from '@/types'
import { useStorage } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

export interface TabsState {
  tabs: TabItem[]
  activeKey: string
}

export const useTabsStore = defineStore('tabs', () => {
  const route = useRoute()
  const router = useRouter()

  const tabs = useStorage<TabItem[]>('app-tabs', [])
  const activeKey = ref<string>('')

  const activeTab = computed(() => {
    return tabs.value.find(tab => tab.key === activeKey.value)
  })

  const closableTabs = computed(() => {
    return tabs.value.filter(tab => tab.closable !== false)
  })

  function addTab(tab: TabItem): void {
    const exists = tabs.value.find(t => t.key === tab.key)
    if (!exists) {
      tabs.value.push({
        ...tab,
        closable: tab.closable !== false,
      })
    }
    activeKey.value = tab.key
  }

  function closeTab(key: string): void {
    const index = tabs.value.findIndex(t => t.key === key)
    if (index === -1)
      return

    const tab = tabs.value[index]
    if (!tab || tab.closable === false)
      return

    tabs.value.splice(index, 1)

    if (activeKey.value === key) {
      const newActiveTab = tabs.value[Math.min(index, tabs.value.length - 1)]
      if (newActiveTab) {
        activeKey.value = newActiveTab.key
        router.push(newActiveTab.path)
      }
      else {
        activeKey.value = ''
        router.push('/pc/dashboard')
      }
    }
  }

  function closeOtherTabs(key: string): void {
    tabs.value = tabs.value.filter(t => t.key === key || t.closable === false)
    activeKey.value = key
    const activeTabItem = tabs.value.find(t => t.key === key)
    if (activeTabItem) {
      router.push(activeTabItem.path)
    }
  }

  function closeLeftTabs(key: string): void {
    const index = tabs.value.findIndex(t => t.key === key)
    if (index === -1)
      return

    const tabsToKeep = tabs.value.filter((t, i) => i >= index || t.closable === false)
    tabs.value = tabsToKeep
  }

  function closeRightTabs(key: string): void {
    const index = tabs.value.findIndex(t => t.key === key)
    if (index === -1)
      return

    const tabsToKeep = tabs.value.filter((t, i) => i <= index || t.closable === false)
    tabs.value = tabsToKeep
  }

  function closeAllTabs(): void {
    tabs.value = tabs.value.filter(t => t.closable === false)
    const firstTab = tabs.value[0]
    if (firstTab) {
      activeKey.value = firstTab.key
      router.push(firstTab.path)
    }
    else {
      activeKey.value = ''
      router.push('/pc/dashboard')
    }
  }

  function updateTab(key: string, updates: Partial<TabItem>): void {
    const tab = tabs.value.find(t => t.key === key)
    if (tab) {
      Object.assign(tab, updates)
    }
  }

  function setActiveKey(key: string): void {
    activeKey.value = key
  }

  function clearTabs(): void {
    tabs.value = []
    activeKey.value = ''
  }

  function syncWithRoute(): void {
    if (route.path.startsWith('/redirect') || route.name === 'Redirect') {
      return
    }

    if (route.meta?.title) {
      const tab: TabItem = {
        key: route.path,
        label: route.meta.title as string,
        path: route.path,
        icon: route.meta.icon as string | undefined,
        closable: route.meta.closable !== false,
      }
      addTab(tab)
    }
    activeKey.value = route.path
  }

  watch(
    () => route.path,
    () => {
      syncWithRoute()
    },
    { immediate: true },
  )

  return {
    tabs,
    activeKey,
    activeTab,
    closableTabs,
    addTab,
    closeTab,
    closeOtherTabs,
    closeLeftTabs,
    closeRightTabs,
    closeAllTabs,
    updateTab,
    setActiveKey,
    clearTabs,
    syncWithRoute,
  }
})

// HMR 支持
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTabsStore, import.meta.hot))
}
