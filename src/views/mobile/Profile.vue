<script setup lang="ts">
import { NAvatar, NButton, NCard } from 'naive-ui'
import { useUserStore } from '@/stores'

const userStore = useUserStore()

const menuItems = [
  { icon: 'i-carbon-user', label: '个人信息', path: '/mobile/profile/info' },
  { icon: 'i-carbon-settings', label: '系统设置', path: '/mobile/settings' },
  { icon: 'i-carbon-notification', label: '消息通知', path: '/mobile/notifications' },
  { icon: 'i-carbon-help', label: '帮助中心', path: '/mobile/help' },
  { icon: 'i-carbon-information', label: '关于我们', path: '/mobile/about' },
]

function handleLogout() {
  userStore.logout()
}
</script>

<template>
  <div class="p-4">
    <NCard class="mb-4">
      <div class="flex items-center">
        <NAvatar
          round
          size="large"
          :src="userStore.avatar"
          class="mr-4"
        >
          {{ userStore.displayName?.charAt(0) }}
        </NAvatar>
        <div>
          <div class="text-lg font-bold">
            {{ userStore.displayName }}
          </div>
          <div class="text-sm text-gray-500">
            {{ userStore.userRole }}
          </div>
        </div>
      </div>
    </NCard>

    <NCard class="mb-4">
      <div class="space-y-2">
        <div
          v-for="item in menuItems"
          :key="item.path"
          class="px-4 py-3 border-b flex cursor-pointer items-center justify-between -mx-4 last:border-0 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
        >
          <div class="flex items-center">
            <div :class="item.icon" class="text-xl mr-3" />
            <span>{{ item.label }}</span>
          </div>
          <div class="i-carbon-chevron-right text-gray-400" />
        </div>
      </div>
    </NCard>

    <NButton
      type="error"
      ghost
      block
      @click="handleLogout"
    >
      退出登录
    </NButton>
  </div>
</template>
