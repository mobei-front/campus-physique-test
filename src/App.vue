<script setup lang="ts">
import type { CSSProperties } from 'vue'
import { useBreakpoints } from '@vueuse/core'
import {
  dateZhCN,
  lightTheme,
  NConfigProvider,
  NDialogProvider,
  NGlobalStyle,
  NLoadingBarProvider,
  NMessageProvider,
  NModalProvider,
  NNotificationProvider,
  zhCN,
} from 'naive-ui'
import { computed } from 'vue'

import { NaiveUIHooksProvider } from '@/components/NaiveUIHooksProvider'
import { naiveUIThemeOverrides } from '@/theme/naive-ui-theme'

const breakpoints = useBreakpoints({
  md: 768,
})

const isMobile = breakpoints.smaller('md')
const messagePlacement = computed(() => isMobile.value ? 'top' : 'top-right')
const messageContainerStyle = computed<CSSProperties>(() => {
  if (isMobile.value) {
    return {}
  }

  return {
    top: '24px',
    right: '24px',
    left: 'auto',
    width: 'min(420px, calc(100vw - 48px))',
  }
})
</script>

<template>
  <NConfigProvider :theme-overrides="naiveUIThemeOverrides" :locale="zhCN" :date-locale="dateZhCN" :theme="lightTheme">
    <NLoadingBarProvider>
      <NNotificationProvider>
        <NMessageProvider :placement="messagePlacement" :container-style="messageContainerStyle">
          <NModalProvider>
            <NDialogProvider>
              <NGlobalStyle />
              <NaiveUIHooksProvider />
              <RouterView />
            </NDialogProvider>
          </NModalProvider>
        </NMessageProvider>
      </NNotificationProvider>
    </NLoadingBarProvider>
  </NConfigProvider>
</template>
