<script setup lang="ts">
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

import { NaiveUIHooksProvider } from '@/components/NaiveUIHooksProvider'
import { naiveUIThemeOverrides } from '@/theme/naive-ui-theme'
</script>

<template>
  <NConfigProvider :theme-overrides="naiveUIThemeOverrides" :locale="zhCN" :date-locale="dateZhCN" :theme="lightTheme">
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
