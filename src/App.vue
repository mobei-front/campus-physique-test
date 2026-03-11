<script setup lang="ts">
import {
  darkTheme,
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
import { useAppStore } from '@/stores'
import { naiveUIThemeOverrides } from '@/theme/naive-ui-theme'

const appStore = useAppStore()

const naiveTheme = computed(() => appStore.isDark ? darkTheme : lightTheme)

const themeOverrides = computed(() => ({
  ...naiveUIThemeOverrides,
  ...appStore.themeOverride,
}))
</script>

<template>
  <NConfigProvider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN" :theme="naiveTheme">
    <NLoadingBarProvider>
      <NNotificationProvider>
        <NMessageProvider>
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
