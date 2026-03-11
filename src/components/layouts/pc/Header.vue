<script setup lang="ts">
import { useFullscreen } from '@vueuse/core'
import {
  NBadge,
  NButton,
  NDropdown,
  NSpace,
  NTooltip,
} from 'naive-ui'
import { computed, h } from 'vue'
import { useRouter } from 'vue-router'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useAppStore, useUserStore } from '@/stores'

const router = useRouter()
const userStore = useUserStore()
const appStore = useAppStore()
const { message, dialog } = useNaiveUIHooks()

const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()

const isDark = computed(() => appStore.isDark)
const userName = computed(() => userStore.displayName || '未登录')
const userRole = computed(() => userStore.userRole || '普通用户')

const userDropdownOptions = [
  {
    label: '个人中心',
    key: 'profile',
    icon: () => h('div', { class: 'i-carbon-user-avatar' }),
  },
  {
    label: '修改密码',
    key: 'password',
    icon: () => h('div', { class: 'i-carbon-locked' }),
  },
  {
    label: '系统设置',
    key: 'settings',
    icon: () => h('div', { class: 'i-carbon-settings' }),
  },
  {
    type: 'divider',
    key: 'd1',
  },
  {
    label: '退出登录',
    key: 'logout',
    icon: () => h('div', { class: 'i-carbon-logout' }),
  },
]

function handleToggleTheme() {
  appStore.toggleTheme()
}

async function handleUserDropdownSelect(key: string) {
  switch (key) {
    case 'profile':
    case 'password':
      message.info('功能开发中')
      break
    case 'settings':
      router.push('/pc/system/settings')
      break
    case 'logout':
      dialog.warning({
        title: '确认退出',
        content: '确定要退出登录吗？',
        positiveText: '确认退出',
        negativeText: '取消',
        onPositiveClick: async () => {
          await userStore.logout()
          message.success('已退出登录')
          router.push('/auth/login')
        },
      })
      break
  }
}
</script>

<template>
  <header class="admin-header">
    <div class="header-left">
      <!-- 折叠按钮 -->
      <!-- <NTooltip placement="bottom">
        <template #trigger>
          <NButton quaternary @click="handleToggleSidebar">
            <template #icon>
              <div :class="appStore.sidebarCollapsed ? 'i-carbon-text-indent-increase' : 'i-carbon-text-indent-decrease'" />
            </template>
          </NButton>
        </template>
        {{ appStore.sidebarCollapsed ? '展开菜单' : '收起菜单' }}
      </NTooltip> -->

      <!-- 面包屑导航 -->
      <div class="breadcrumb-wrapper">
        <slot name="breadcrumb" />
      </div>
    </div>

    <div class="header-right">
      <NSpace :size="8" align="center">
        <!-- 搜索 -->
        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle>
              <template #icon>
                <div class="i-carbon-search" />
              </template>
            </NButton>
          </template>
          搜索
        </NTooltip>

        <!-- 全屏切换 -->
        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle @click="toggleFullscreen">
              <template #icon>
                <div :class="isFullscreen ? 'i-carbon-minimize' : 'i-carbon-maximize'" />
              </template>
            </NButton>
          </template>
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </NTooltip>

        <!-- 消息通知 -->
        <NTooltip placement="bottom">
          <template #trigger>
            <NBadge :value="5" :max="99" dot>
              <NButton quaternary circle>
                <template #icon>
                  <div class="i-carbon-notification" />
                </template>
              </NButton>
            </NBadge>
          </template>
          消息通知
        </NTooltip>

        <!-- 主题切换 -->
        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle @click="handleToggleTheme">
              <template #icon>
                <div :class="isDark ? 'i-carbon-moon' : 'i-carbon-light'" />
              </template>
            </NButton>
          </template>
          {{ isDark ? '浅色模式' : '深色模式' }}
        </NTooltip>

        <!-- 用户信息 -->
        <NDropdown
          :options="userDropdownOptions"
          @select="handleUserDropdownSelect"
        >
          <div class="user-info">
            <div class="user-avatar">
              {{ userName.charAt(0).toUpperCase() }}
            </div>
            <div class="user-details">
              <div class="user-name">
                {{ userName }}
              </div>
              <div class="user-role">
                {{ userRole }}
              </div>
            </div>
          </div>
        </NDropdown>
      </NSpace>
    </div>
  </header>
</template>

<style scoped>
.admin-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 64px;
  padding: 0 16px;
  background-color: var(--n-color);
  border-bottom: 1px solid var(--n-border-color);
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.breadcrumb-wrapper {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 12px;
  cursor: pointer;
  border-radius: 8px;
  transition: background-color 0.2s;
}

.user-info:hover {
  background-color: var(--n-color-hover);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--n-primary-color) 0%, var(--n-primary-color-hover) 100%);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 600;
}

.user-details {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--n-text-color);
}

.user-role {
  font-size: 12px;
  color: var(--n-text-color-3);
}

@media (max-width: 768px) {
  .user-details {
    display: none;
  }
}
</style>
