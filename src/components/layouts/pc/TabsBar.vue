<script setup lang="ts">
import { NButton, NIcon, NPopover, NScrollbar, NTab, NTabs } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useTabsStore } from '@/stores'

const router = useRouter()
const tabsStore = useTabsStore()

const activeKey = computed(() => tabsStore.activeKey)
const activeIndex = computed(() => tabsStore.tabs.findIndex(tab => tab.key === tabsStore.activeKey))
const activeTabLabel = computed(() => tabsStore.activeTab?.label || '当前页面')
const canClose = computed(() => tabsStore.tabs.length > 1)
const canCloseOthers = computed(() => tabsStore.tabs.some(tab => tab.key !== tabsStore.activeKey && tab.closable !== false))
const canCloseLeft = computed(() => {
  if (activeIndex.value <= 0) {
    return false
  }

  return tabsStore.tabs.slice(0, activeIndex.value).some(tab => tab.closable !== false)
})
const canCloseRight = computed(() => {
  if (activeIndex.value < 0 || activeIndex.value >= tabsStore.tabs.length - 1) {
    return false
  }

  return tabsStore.tabs.slice(activeIndex.value + 1).some(tab => tab.closable !== false)
})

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
  if (tabsStore.activeKey && canCloseOthers.value) {
    tabsStore.closeOtherTabs(tabsStore.activeKey)
  }
}

function handleCloseLeft() {
  if (tabsStore.activeKey && canCloseLeft.value) {
    tabsStore.closeLeftTabs(tabsStore.activeKey)
  }
}

function handleCloseRight() {
  if (tabsStore.activeKey && canCloseRight.value) {
    tabsStore.closeRightTabs(tabsStore.activeKey)
  }
}

function handleCloseAll() {
  tabsStore.closeAllTabs()
}
</script>

<template>
  <div class="tabs-bar-shell">
    <div class="tabs-bar-meta">
      <span class="tabs-bar-dot" />
      <span>{{ activeTabLabel }}</span>
      <span class="tabs-bar-count">{{ tabsStore.tabs.length }} 个标签</span>
    </div>

    <div class="tabs-wrapper">
      <NScrollbar x-scrollable>
        <NTabs
          v-model:value="activeKey"
          type="card"
          :closable="canClose"
          tab-style="min-width: 92px;"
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
              <div class="i-carbon-overflow-menu-horizontal" aria-hidden="true" />
            </template>
          </NButton>
        </template>

        <div class="tabs-action-menu">
          <button type="button" class="action-item" @click="handleRefresh()">
            <div class="i-carbon-renew" aria-hidden="true" />
            <span>刷新当前</span>
          </button>
          <button type="button" class="action-item" :disabled="!canCloseOthers" @click="handleCloseOther">
            <div class="i-carbon-close-filled" aria-hidden="true" />
            <span>关闭其他</span>
          </button>
          <button type="button" class="action-item" :disabled="!canCloseLeft" @click="handleCloseLeft">
            <div class="i-carbon-arrow-left" aria-hidden="true" />
            <span>关闭左侧</span>
          </button>
          <button type="button" class="action-item" :disabled="!canCloseRight" @click="handleCloseRight">
            <div class="i-carbon-arrow-right" aria-hidden="true" />
            <span>关闭右侧</span>
          </button>
          <button type="button" class="action-item danger" :disabled="!canClose" @click="handleCloseAll">
            <div class="i-carbon-close" aria-hidden="true" />
            <span>关闭全部</span>
          </button>
        </div>
      </NPopover>
    </div>
  </div>
</template>

<style scoped>
.tabs-bar-shell {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 12px;
  align-items: center;
  padding: 10px 14px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: rgba(255, 255, 255, 0.72);
  backdrop-filter: blur(16px);
}

.tabs-bar-meta {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #475569;
  font-size: 12px;
  white-space: nowrap;
}

.tabs-bar-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #1f8f5f;
  box-shadow: 0 0 0 4px rgba(31, 143, 95, 0.12);
}

.tabs-bar-count {
  padding: 6px 10px;
  border-radius: 999px;
  background: rgba(248, 250, 252, 0.92);
  color: #64748b;
}

.tabs-wrapper {
  min-width: 0;
  overflow: hidden;
}

.tabs-actions {
  display: flex;
  align-items: center;
}

.tab-content {
  display: flex;
  align-items: center;
  gap: 6px;
}

.tab-icon {
  display: flex;
  align-items: center;
}

.tab-label {
  font-size: 13px;
  font-weight: 500;
}

.tabs-action-menu {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 148px;
}

.action-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: #334155;
  text-align: left;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.action-item:hover:not(:disabled) {
  background: rgba(248, 250, 252, 0.95);
}

.action-item:disabled {
  color: #94a3b8;
  cursor: not-allowed;
}

.action-item.danger {
  color: #dc2626;
}

@media (max-width: 900px) {
  .tabs-bar-shell {
    grid-template-columns: minmax(0, 1fr) auto;
  }

  .tabs-bar-meta {
    display: none;
  }
}
</style>
