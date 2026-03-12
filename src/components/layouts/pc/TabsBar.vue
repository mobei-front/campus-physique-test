<script setup lang="ts">
import { NButton, NIcon, NPopover, NScrollbar, NTab, NTabs } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTabsStore } from '@/stores'

const router = useRouter()
const tabsStore = useTabsStore()

const activeKey = computed(() => tabsStore.activeKey)

const canClose = computed(() => tabsStore.tabs.length > 1)

function handleTabChange(key: string) {
  const tab = tabsStore.tabs.find(t => t.key === key)
  if (tab) {
    router.push(tab.path)
  }
}

function handleClose(key: string) {
  if (!canClose.value)
    return
  tabsStore.closeTab(key)
}

function handleRefresh() {
  const tab = tabsStore.tabs.find(t => t.key === tabsStore.activeKey)
  if (tab) {
    router.replace({ path: `/redirect${tab.path}` })
  }
}

function handleCloseOther() {
  if (tabsStore.activeKey) {
    tabsStore.closeOtherTabs(tabsStore.activeKey)
  }
}

function handleCloseLeft() {
  if (tabsStore.activeKey) {
    tabsStore.closeLeftTabs(tabsStore.activeKey)
  }
}

function handleCloseRight() {
  if (tabsStore.activeKey) {
    tabsStore.closeRightTabs(tabsStore.activeKey)
  }
}

function handleCloseAll() {
  tabsStore.closeAllTabs()
}
</script>

<template>
  <div class="tabs-bar">
    <div class="tabs-wrapper">
      <NScrollbar x-scrollable>
        <NTabs
          v-model:value="activeKey"
          type="card"
          :closable="canClose"
          tab-style="min-width: 80px;"
          @update:value="handleTabChange"
          @close="handleClose"
        >
          <NTab
            v-for="tab in tabsStore.tabs"
            :key="tab.key"
            :name="tab.key"
          >
            <div class="tab-content">
              <NIcon v-if="tab.icon" size="14" class="tab-icon">
                <div :class="tab.icon" />
              </NIcon>
              <span class="tab-label">{{ tab.label }}</span>
            </div>
          </NTab>
        </NTabs>
      </NScrollbar>
    </div>

    <div class="tabs-actions">
      <NPopover trigger="click" placement="bottom-end">
        <template #trigger>
          <NButton quaternary size="small" aria-label="标签操作">
            <template #icon>
              <div class="i-carbon-chevron-down" aria-hidden="true" />
            </template>
          </NButton>
        </template>
        <div class="tabs-action-menu">
          <div class="action-item" @click="handleRefresh()">
            <div class="i-carbon-renew" aria-hidden="true" />
            <span>刷新当前</span>
          </div>
          <div class="action-item" @click="handleCloseOther">
            <div class="i-carbon-close-filled" aria-hidden="true" />
            <span>关闭其他</span>
          </div>
          <div class="action-item" @click="handleCloseLeft">
            <div class="i-carbon-arrow-left" aria-hidden="true" />
            <span>关闭左侧</span>
          </div>
          <div class="action-item" @click="handleCloseRight">
            <div class="i-carbon-arrow-right" aria-hidden="true" />
            <span>关闭右侧</span>
          </div>
          <div class="action-item danger" @click="handleCloseAll">
            <div class="i-carbon-close" aria-hidden="true" />
            <span>关闭全部</span>
          </div>
        </div>
      </NPopover>
    </div>
  </div>
</template>

<style scoped>
.tabs-bar {
  display: flex;
  align-items: center;
  background-color: var(--n-color);
  border-bottom: 1px solid var(--n-border-color);
  height: 40px;
  padding: 0 8px;
}

.tabs-wrapper {
  flex: 1;
  overflow: hidden;
}

.tabs-actions {
  display: flex;
  align-items: center;
  padding-left: 8px;
}

.tab-content {
  display: flex;
  align-items: center;
  gap: 4px;
}

.tab-icon {
  display: flex;
  align-items: center;
}

.tab-label {
  font-size: 13px;
}

.tabs-action-menu {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: background-color 0.2s;
}

.action-item:hover {
  background-color: var(--n-color-hover);
}

.action-item.danger {
  color: var(--n-error-color);
}

.action-item.danger:hover {
  background-color: rgba(var(--n-error-color-rgb), 0.1);
}
</style>
