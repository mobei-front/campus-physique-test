import type { LayoutMode } from '@/types'
import { useStorage } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { ref } from 'vue'

export interface AppState {
  sidebarCollapsed: boolean
  showSettings: boolean
  pageLoading: boolean
  mobileMenuOpen: boolean
}

export const useAppStore = defineStore('app', () => {
  const sidebarCollapsed = useStorage('app-sidebar-collapsed', false)
  const layout = useStorage<LayoutMode>('app-layout', 'side')
  const showSettings = ref(false)
  const pageLoading = ref(false)
  const mobileMenuOpen = ref(false)

  function toggleSidebar(): void {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function setSidebarCollapsed(collapsed: boolean): void {
    sidebarCollapsed.value = collapsed
  }

  function setLayout(newLayout: LayoutMode): void {
    layout.value = newLayout
  }

  function toggleSettings(): void {
    showSettings.value = !showSettings.value
  }

  function setPageLoading(loading: boolean): void {
    pageLoading.value = loading
  }

  function toggleMobileMenu(): void {
    mobileMenuOpen.value = !mobileMenuOpen.value
  }

  function closeMobileMenu(): void {
    mobileMenuOpen.value = false
  }

  return {
    sidebarCollapsed,
    layout,
    showSettings,
    pageLoading,
    mobileMenuOpen,

    toggleSidebar,
    setSidebarCollapsed,
    setLayout,
    toggleSettings,
    setPageLoading,
    toggleMobileMenu,
    closeMobileMenu,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAppStore, import.meta.hot))
}
