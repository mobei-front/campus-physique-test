import { useClipboard, useDark, useFullscreen, useNetwork, useOnline, usePreferredLanguages, useWindowSize } from '@vueuse/core'
import { computed } from 'vue'

/**
 * 应用增强功能 composable
 * 集成多个 VueUse 功能，提供统一的增强接口
 */
export function useAppEnhancements() {
  // 网络状态
  const online = useOnline()
  const network = useNetwork()

  // 深色模式
  const isDark = useDark({
    storageKey: 'app-theme',
    valueDark: 'dark',
    valueLight: 'light',
  })

  // 全屏模式
  const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()

  // 窗口尺寸
  const { width, height } = useWindowSize()

  // 剪贴板
  const { text: clipboardText, copy, copied, isSupported: clipboardSupported } = useClipboard()

  // 用户语言偏好
  const preferredLanguages = usePreferredLanguages()

  // 响应式断点
  const isMobile = computed(() => width.value < 768)
  const isTablet = computed(() => width.value >= 768 && width.value < 1024)
  const isDesktop = computed(() => width.value >= 1024)

  // 网络状态详情
  const networkStatus = computed(() => ({
    isOnline: online.value,
    isOffline: !online.value,
    connectionType: network.effectiveType?.value || 'unknown',
    downlink: network.downlink?.value || 0,
    rtt: network.rtt?.value || 0,
  }))

  return {
    // 网络状态
    online,
    networkStatus,

    // 主题
    isDark,

    // 全屏
    isFullscreen,
    toggleFullscreen,

    // 窗口尺寸
    windowWidth: width,
    windowHeight: height,
    isMobile,
    isTablet,
    isDesktop,

    // 剪贴板
    clipboardText,
    copyToClipboard: copy,
    clipboardCopied: copied,
    clipboardSupported,

    // 语言偏好
    preferredLanguages,
  }
}
