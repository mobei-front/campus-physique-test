import { usePreferredDark, useStorage, useToggle } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'

export type ThemeMode = 'light' | 'dark' | 'auto'
export type LayoutMode = 'side' | 'top' | 'mix'

export interface AppState {
  theme: ThemeMode
  sidebarCollapsed: boolean
  layout: LayoutMode
  showSettings: boolean
  pageLoading: boolean
}

const prefersDark = usePreferredDark()

export const useAppStore = defineStore('app', () => {
  const theme = useStorage<ThemeMode>('app-theme', 'auto')
  const sidebarCollapsed = useStorage('app-sidebar-collapsed', false)
  const layout = useStorage<LayoutMode>('app-layout', 'side')
  const showSettings = ref(false)
  const pageLoading = ref(false)
  const [mobileMenuOpen, toggleMobileMenu] = useToggle(false)

  const isDark = computed(() => {
    if (theme.value === 'auto') {
      return prefersDark.value
    }
    return theme.value === 'dark'
  })

  const themeOverride = computed(() => {
    return isDark.value
      ? {
          common: {
            primaryColor: '#22c55e',
            primaryColorHover: '#16a34a',
            primaryColorPressed: '#15803d',
          },
        }
      : {
          common: {
            primaryColor: '#027b3e',
            primaryColorHover: '#22c55e',
            primaryColorPressed: '#166534',
          },
        }
  })

  watch(
    isDark,
    (dark) => {
      if (dark) {
        document.documentElement.classList.add('dark')
      }
      else {
        document.documentElement.classList.remove('dark')
      }
    },
    { immediate: true },
  )

  function setTheme(newTheme: ThemeMode): void {
    theme.value = newTheme
  }

  function toggleTheme(): void {
    const themes: ThemeMode[] = ['light', 'dark', 'auto']
    const currentIndex = themes.indexOf(theme.value)
    const nextIndex = (currentIndex + 1) % themes.length
    theme.value = themes[nextIndex]
  }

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

  function closeMobileMenu(): void {
    mobileMenuOpen.value = false
  }

  return {
    theme,
    isDark,
    themeOverride,
    sidebarCollapsed,
    layout,
    showSettings,
    pageLoading,
    mobileMenuOpen,

    setTheme,
    toggleTheme,
    toggleSidebar,
    setSidebarCollapsed,
    setLayout,
    toggleSettings,
    setPageLoading,
    toggleMobileMenu,
    closeMobileMenu,
  }
})

// HMR 支持
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAppStore, import.meta.hot))
}
