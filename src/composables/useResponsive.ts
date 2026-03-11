import { useBreakpoints, useWindowSize } from '@vueuse/core'
import { computed } from 'vue'

/**
 * 响应式设计断点 composable
 * 提供统一的响应式设计支持
 */
export function useResponsive() {
  const { width, height } = useWindowSize()

  // 定义断点（基于 Tailwind CSS）
  const breakpoints = useBreakpoints({
    'xs': 0,
    'sm': 640,
    'md': 768,
    'lg': 1024,
    'xl': 1280,
    '2xl': 1536,
  })

  // 当前激活的断点
  const activeBreakpoint = breakpoints.active()

  // 常用的响应式状态
  const isMobile = computed(() => width.value < 768)
  const isTablet = computed(() => width.value >= 768 && width.value < 1024)
  const isDesktop = computed(() => width.value >= 1024)

  // 断点检测方法
  const isXs = breakpoints.smaller('sm')
  const isSm = breakpoints.between('sm', 'md')
  const isMd = breakpoints.between('md', 'lg')
  const isLg = breakpoints.between('lg', 'xl')
  const isXl = breakpoints.between('xl', '2xl')
  const is2xl = breakpoints.greater('2xl')

  // 设备类型判断
  const deviceType = computed(() => {
    if (isMobile.value)
      return 'mobile'
    if (isTablet.value)
      return 'tablet'
    return 'desktop'
  })

  // 布局建议
  const layoutSuggestion = computed(() => {
    if (isMobile.value)
      return 'mobile'
    if (isTablet.value)
      return 'tablet'
    return 'desktop'
  })

  return {
    // 尺寸
    width,
    height,

    // 断点
    activeBreakpoint,
    breakpoints,

    // 常用状态
    isMobile,
    isTablet,
    isDesktop,

    // 具体断点
    isXs,
    isSm,
    isMd,
    isLg,
    isXl,
    is2xl,

    // 设备类型
    deviceType,
    layoutSuggestion,
  }
}
