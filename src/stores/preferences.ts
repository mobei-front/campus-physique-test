import { useLocalStorage } from '@vueuse/core'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed } from 'vue'

export type Language = 'zh-CN' | 'en-US'
export type ThemeMode = 'light' | 'dark' | 'auto'
export type LayoutMode = 'side' | 'top' | 'mix'
export type ContentWidth = 'fluid' | 'fixed'

export interface UserPreferences {
  language: Language
  theme: ThemeMode
  layout: LayoutMode
  contentWidth: ContentWidth
  sidebarCollapsed: boolean
  showBreadcrumb: boolean
  showTabs: boolean
  fixedHeader: boolean
  showFooter: boolean
  colorWeak: boolean
  grayMode: boolean
  animationEnabled: boolean
  notificationEnabled: boolean
  soundEnabled: boolean
  autoSaveEnabled: boolean
}

const DEFAULT_PREFERENCES: UserPreferences = {
  language: 'zh-CN',
  theme: 'auto',
  layout: 'side',
  contentWidth: 'fluid',
  sidebarCollapsed: false,
  showBreadcrumb: true,
  showTabs: true,
  fixedHeader: true,
  showFooter: true,
  colorWeak: false,
  grayMode: false,
  animationEnabled: true,
  notificationEnabled: true,
  soundEnabled: true,
  autoSaveEnabled: true,
}

export const usePreferencesStore = defineStore('preferences', () => {
  const preferences = useLocalStorage<UserPreferences>(
    'user-preferences',
    DEFAULT_PREFERENCES,
  )

  const language = computed({
    get: () => preferences.value.language,
    set: (value: Language) => {
      preferences.value.language = value
    },
  })

  const theme = computed({
    get: () => preferences.value.theme,
    set: (value: ThemeMode) => {
      preferences.value.theme = value
    },
  })

  const layout = computed({
    get: () => preferences.value.layout,
    set: (value: LayoutMode) => {
      preferences.value.layout = value
    },
  })

  const sidebarCollapsed = computed({
    get: () => preferences.value.sidebarCollapsed,
    set: (value: boolean) => {
      preferences.value.sidebarCollapsed = value
    },
  })

  const showBreadcrumb = computed({
    get: () => preferences.value.showBreadcrumb,
    set: (value: boolean) => {
      preferences.value.showBreadcrumb = value
    },
  })

  const showTabs = computed({
    get: () => preferences.value.showTabs,
    set: (value: boolean) => {
      preferences.value.showTabs = value
    },
  })

  const animationEnabled = computed({
    get: () => preferences.value.animationEnabled,
    set: (value: boolean) => {
      preferences.value.animationEnabled = value
    },
  })

  const notificationEnabled = computed({
    get: () => preferences.value.notificationEnabled,
    set: (value: boolean) => {
      preferences.value.notificationEnabled = value
    },
  })

  function updatePreference<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K],
  ): void {
    preferences.value[key] = value
  }

  function updatePreferences(updates: Partial<UserPreferences>): void {
    Object.assign(preferences.value, updates)
  }

  function resetPreferences(): void {
    preferences.value = { ...DEFAULT_PREFERENCES }
  }

  function exportPreferences(): string {
    return JSON.stringify(preferences.value, null, 2)
  }

  function importPreferences(json: string): boolean {
    try {
      const imported = JSON.parse(json) as Partial<UserPreferences>
      updatePreferences(imported)
      return true
    }
    catch {
      return false
    }
  }

  return {
    preferences,
    language,
    theme,
    layout,
    sidebarCollapsed,
    showBreadcrumb,
    showTabs,
    animationEnabled,
    notificationEnabled,
    updatePreference,
    updatePreferences,
    resetPreferences,
    exportPreferences,
    importPreferences,
  }
})

// HMR 支持
if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(usePreferencesStore, import.meta.hot))
}
