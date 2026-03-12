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
import { useUserStore } from '@/stores'

const router = useRouter()
const userStore = useUserStore()
const { message, dialog } = useNaiveUIHooks()

const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()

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
      <div class="breadcrumb-wrapper">
        <slot name="breadcrumb" />
      </div>
    </div>

    <div class="header-right">
      <NSpace :size="8" align="center">
        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle aria-label="搜索">
              <template #icon>
                <div class="i-carbon-search" aria-hidden="true" />
              </template>
            </NButton>
          </template>
          搜索
        </NTooltip>

        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle :aria-label="isFullscreen ? '退出全屏' : '全屏'" @click="toggleFullscreen">
              <template #icon>
                <div :class="isFullscreen ? 'i-carbon-minimize' : 'i-carbon-maximize'" aria-hidden="true" />
              </template>
            </NButton>
          </template>
          {{ isFullscreen ? '退出全屏' : '全屏' }}
        </NTooltip>

        <NTooltip placement="bottom">
          <template #trigger>
            <NBadge :value="5" :max="99" dot>
              <NButton quaternary circle aria-label="消息通知">
                <template #icon>
                  <div class="i-carbon-notification" aria-hidden="true" />
                </template>
              </NButton>
            </NBadge>
          </template>
          消息通知
        </NTooltip>

        <NDropdown
          :options="userDropdownOptions"
          @select="handleUserDropdownSelect"
        >
          <button type="button" class="user-info" aria-label="用户菜单">
            <div class="user-avatar" aria-hidden="true">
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
          </button>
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
  min-height: 24px;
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
