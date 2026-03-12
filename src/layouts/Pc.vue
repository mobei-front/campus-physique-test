<script setup lang="ts">
import type { MenuOption } from 'naive-ui'
import { NBreadcrumb, NBreadcrumbItem, NLayout, NLayoutContent, NLayoutSider, NMenu } from 'naive-ui'
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '@/components/layouts/pc/Header.vue'
import Logo from '@/components/layouts/pc/Logo.vue'
import TabsBar from '@/components/layouts/pc/TabsBar.vue'
import { useRouteEnhancements } from '@/composables'
import { useAppStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const { breadcrumbs, showBreadcrumb } = useRouteEnhancements()

const menuOptions: MenuOption[] = [
  {
    label: '仪表盘',
    key: '/pc/dashboard',
    icon: () => h('div', { class: 'i-carbon-dashboard' }),
  },
  {
    label: '学期管理',
    key: '/pc/term',
    icon: () => h('div', { class: 'i-carbon-calendar' }),
  },
  {
    label: '班级管理',
    key: '/pc/class',
    icon: () => h('div', { class: 'i-carbon-group' }),
  },
  {
    label: '测试项目',
    key: '/pc/test-items',
    icon: () => h('div', { class: 'i-carbon-task' }),
  },
  {
    label: '测试成绩',
    key: '/pc/test-results',
    icon: () => h('div', { class: 'i-carbon-document' }),
  },
  {
    label: '系统管理',
    key: '/pc/system',
    icon: () => h('div', { class: 'i-carbon-settings' }),
    children: [
      {
        label: '用户管理',
        key: '/pc/system/user',
        icon: () => h('div', { class: 'i-carbon-user-multiple' }),
      },
      {
        label: '角色管理',
        key: '/pc/system/role',
        icon: () => h('div', { class: 'i-carbon-user-role' }),
      },
      {
        label: '部门管理',
        key: '/pc/system/department',
        icon: () => h('div', { class: 'i-carbon-building' }),
      },
      {
        label: '审计日志',
        key: '/pc/system/audit-log',
        icon: () => h('div', { class: 'i-carbon-document-attachment' }),
      },
      {
        label: '系统设置',
        key: '/pc/system/settings',
        icon: () => h('div', { class: 'i-carbon-settings-adjust' }),
      },
    ],
  },
]

const activeKey = computed(() => route.path)

function handleMenuSelect(key: string) {
  router.push(key)
}

function handleBreadcrumbClick(path: string) {
  router.push(path)
}
</script>

<template>
  <NLayout has-sider class="admin-layout">
    <!-- 侧边栏 -->
    <NLayoutSider
      bordered
      :width="240"
      :collapsed-width="64"
      :collapsed="appStore.sidebarCollapsed"
      collapse-mode="width"
      :native-scrollbar="false"
      show-trigger="arrow-circle"
      trigger-style="right: -20px; top: 50%; transform: translateY(-50%);"
      @collapse="appStore.setSidebarCollapsed(true)"
      @expand="appStore.setSidebarCollapsed(false)"
    >
      <!-- Logo -->
      <Logo :collapsed="appStore.sidebarCollapsed" />

      <!-- 菜单 -->
      <NMenu
        :value="activeKey"
        :options="menuOptions"
        :collapsed="appStore.sidebarCollapsed"
        :collapsed-width="64"
        :collapsed-icon-size="20"
        :indent="20"
        :root-indent="16"
        class="admin-menu"
        @update:value="handleMenuSelect"
      />

      <!-- 侧边栏底部信息 -->
      <div class="sider-footer">
        <div class="version-info">
          <span v-if="!appStore.sidebarCollapsed">v1.0.0</span>
        </div>
      </div>
    </NLayoutSider>

    <!-- 主内容区域 -->
    <NLayout class="main-layout">
      <!-- 头部 -->
      <Header>
        <template #breadcrumb>
          <NBreadcrumb v-if="showBreadcrumb">
            <NBreadcrumbItem
              v-for="(crumb, index) in breadcrumbs"
              :key="crumb.path"
              :clickable="index < breadcrumbs.length - 1"
              @click="index < breadcrumbs.length - 1 && handleBreadcrumbClick(crumb.path)"
            >
              <span class="breadcrumb-item">
                <span v-if="crumb.icon" :class="crumb.icon" class="breadcrumb-icon" aria-hidden="true" />
                <span>{{ crumb.title }}</span>
              </span>
            </NBreadcrumbItem>
          </NBreadcrumb>
        </template>
      </Header>

      <!-- 标签页栏 -->
      <TabsBar />

      <!-- 内容区域 -->
      <NLayoutContent
        :native-scrollbar="false"
        class="main-content"
      >
        <div class="content-wrapper">
          <!-- 路由视图 -->
          <RouterView v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <keep-alive :include="[]">
                <component :is="Component" />
              </keep-alive>
            </transition>
          </RouterView>
        </div>

        <!-- 页脚 -->
        <footer class="admin-footer">
          <div class="footer-content">
            <span>数智体测平台 © 2024</span>
            <span class="divider">|</span>
            <span>技术支持</span>
          </div>
        </footer>
      </NLayoutContent>
    </NLayout>
  </NLayout>
</template>

<style scoped>
.admin-layout {
  height: 100vh;
  width: 100vw;
}

.admin-menu {
  height: calc(100vh - 64px - 40px);
  overflow-y: auto;
}

.sider-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid var(--n-border-color);
  background-color: var(--n-color);
}

.version-info {
  font-size: 12px;
  color: var(--n-text-color-3);
}

.main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
}

.main-content {
  flex: 1;
  overflow: auto;
  background-color: var(--n-color-modal);
}

.content-wrapper {
  min-height: calc(100vh - 64px - 40px - 60px);
  padding: 16px;
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  vertical-align: middle;
}

.breadcrumb-icon {
  font-size: 14px;
  line-height: 1;
}

.admin-footer {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-top: 1px solid var(--n-border-color);
  background-color: var(--n-color);
}

.footer-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--n-text-color-3);
}

.divider {
  color: var(--n-border-color);
}

/* 路由过渡动画 */
.fade-transform-enter-active,
.fade-transform-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}

@media (prefers-reduced-motion: reduce) {
  .fade-transform-enter-active,
  .fade-transform-leave-active {
    transition: none;
  }
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateX(-20px);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateX(20px);
}

@media (prefers-reduced-motion: reduce) {
  .fade-transform-enter-from,
  .fade-transform-leave-to {
    opacity: 1;
    transform: none;
  }
}
</style>
