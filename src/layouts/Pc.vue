<script setup lang="ts">
import type { MenuOption } from 'naive-ui'
import type { VNodeChild } from 'vue'
import { NBreadcrumb, NBreadcrumbItem, NLayout, NLayoutContent, NLayoutSider, NMenu } from 'naive-ui'
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import Header from '@/components/layouts/pc/Header.vue'
import Logo from '@/components/layouts/pc/Logo.vue'
import TabsBar from '@/components/layouts/pc/TabsBar.vue'
import { useRouteEnhancements } from '@/composables'
import { useAppStore, usePermissionStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const appStore = useAppStore()
const permissionStore = usePermissionStore()
const { breadcrumbs, showBreadcrumb } = useRouteEnhancements()

interface AppMenuOption {
  label: string
  key: string
  icon?: () => VNodeChild
  permissions?: string[]
  children?: AppMenuOption[]
}

const rawMenuOptions: AppMenuOption[] = [
  {
    label: '仪表盘',
    key: '/pc/dashboard',
    icon: () => h('div', { class: 'i-carbon-dashboard' }),
  },
  {
    label: '学期管理',
    key: '/pc/term',
    icon: () => h('div', { class: 'i-carbon-calendar' }),
    permissions: ['term:read'],
  },
  {
    label: '班级管理',
    key: '/pc/class',
    icon: () => h('div', { class: 'i-carbon-group' }),
    permissions: ['class:read'],
  },
  {
    label: '学生管理',
    key: '/pc/student',
    icon: () => h('div', { class: 'i-carbon-user' }),
    permissions: ['user:read'],
  },
  {
    label: '教师管理',
    key: '/pc/teacher',
    icon: () => h('div', { class: 'i-carbon-user-avatar' }),
    permissions: ['user:read'],
  },
  {
    label: '测试项目',
    key: '/pc/test-items',
    icon: () => h('div', { class: 'i-carbon-task' }),
    permissions: ['test-item:read'],
  },
  {
    label: '测试成绩',
    key: '/pc/test-results',
    icon: () => h('div', { class: 'i-carbon-document' }),
    permissions: ['test-record:read'],
  },
  {
    label: '系统管理',
    key: '/pc/system',
    icon: () => h('div', { class: 'i-carbon-settings' }),
    children: [
      {
        label: '同步中心',
        key: '/pc/system/sync-center',
        icon: () => h('div', { class: 'i-carbon-data-refinery' }),
        permissions: ['term:update', 'class:update', 'department:update', 'user:update'],
      },
      {
        label: '用户管理',
        key: '/pc/system/user',
        icon: () => h('div', { class: 'i-carbon-user-multiple' }),
        permissions: ['user:read'],
      },
      {
        label: '角色管理',
        key: '/pc/system/role',
        icon: () => h('div', { class: 'i-carbon-user-role' }),
        permissions: ['role:read'],
      },
      {
        label: '部门管理',
        key: '/pc/system/department',
        icon: () => h('div', { class: 'i-carbon-building' }),
        permissions: ['department:read'],
      },
      {
        label: '审计日志',
        key: '/pc/system/audit-log',
        icon: () => h('div', { class: 'i-carbon-document-attachment' }),
        permissions: ['audit-log:read'],
      },
      {
        label: '权限策略',
        key: '/pc/system/casbin',
        icon: () => h('div', { class: 'i-carbon-security' }),
        permissions: ['casbin:read', 'casbin:write'],
      },
    ],
  },
]

const menuOptions = computed<MenuOption[]>(() => filterMenuOptions(rawMenuOptions))
const activeKey = computed(() => route.path)
const currentYear = new Date().getFullYear()
const activeDepartmentName = computed(() => permissionStore.activeDepartment?.name || '默认工作区')

function handleMenuSelect(key: string) {
  router.push(key)
}

function handleBreadcrumbClick(path: string) {
  router.push(path)
}

function filterMenuOptions(options: AppMenuOption[]): MenuOption[] {
  return options
    .filter(option => !option.permissions || permissionStore.hasAnyPermissionCodes(option.permissions))
    .map((option) => {
      const nextOption: MenuOption = {
        label: option.label,
        key: option.key,
        icon: option.icon,
      }

      if (option.children) {
        nextOption.children = filterMenuOptions(option.children)
      }

      return nextOption
    })
    .filter((option) => {
      if (!option.children) {
        return true
      }
      return option.children.length > 0
    })
}
</script>

<template>
  <NLayout has-sider class="admin-layout-shell">
    <NLayoutSider
      bordered
      :width="260"
      :collapsed-width="74"
      :collapsed="appStore.sidebarCollapsed"
      collapse-mode="width"
      :native-scrollbar="false"
      show-trigger="arrow-circle"
      class="admin-sider"
      trigger-style="right: -18px; top: 40px;"
      @collapse="appStore.setSidebarCollapsed(true)"
      @expand="appStore.setSidebarCollapsed(false)"
    >
      <div class="sider-shell">
        <Logo :collapsed="appStore.sidebarCollapsed" />

        <div v-if="!appStore.sidebarCollapsed" class="sider-intro-card">
          <div class="sider-kicker">
            数智体测管理平台
          </div>
          <p class="sider-title">
            把学期、班级、项目和成绩统一到一条稳定的工作流里。
          </p>
          <div class="sider-department">
            <span class="sider-department-dot" />
            <span>{{ activeDepartmentName }}</span>
          </div>
        </div>

        <NMenu
          :value="activeKey"
          :options="menuOptions"
          :collapsed="appStore.sidebarCollapsed"
          :collapsed-width="74"
          :collapsed-icon-size="20"
          :indent="18"
          :root-indent="18"
          class="admin-menu"
          @update:value="handleMenuSelect"
        />

        <div class="sider-footer">
          <div class="sider-footer-status">
            <span class="sider-footer-dot" />
            <span v-if="!appStore.sidebarCollapsed">运行稳定</span>
          </div>
          <span v-if="!appStore.sidebarCollapsed" class="sider-version">
            v1.0.0
          </span>
        </div>
      </div>
    </NLayoutSider>

    <NLayout class="admin-main-layout">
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

      <TabsBar />

      <NLayoutContent
        :native-scrollbar="false"
        class="admin-main-content"
      >
        <div class="content-backdrop" />

        <div class="content-wrapper">
          <RouterView v-slot="{ Component }">
            <transition name="fade-transform" mode="out-in">
              <keep-alive :include="[]">
                <component :is="Component" />
              </keep-alive>
            </transition>
          </RouterView>
        </div>

        <footer class="admin-footer">
          <div class="footer-content">
            <span>数智体测管理平台 © {{ currentYear }}</span>
            <span class="footer-divider" />
            <span>教学数据运营后台</span>
            <span class="footer-divider" />
            <span>{{ activeDepartmentName }}</span>
          </div>
        </footer>
      </NLayoutContent>
    </NLayout>
  </NLayout>
</template>

<style scoped>
.admin-layout-shell {
  width: 100vw;
  height: 100vh;
  background:
    radial-gradient(circle at top, rgba(31, 143, 95, 0.12), transparent 28%),
    linear-gradient(180deg, #f9fbf8 0%, #eef4ef 100%);
}

.admin-sider {
  position: relative;
  overflow: hidden;
  backdrop-filter: blur(18px);
}

.admin-sider::before {
  content: '';
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at top left, rgba(34, 197, 94, 0.14), transparent 34%),
    linear-gradient(180deg, rgba(255, 255, 255, 0.9) 0%, rgba(245, 248, 243, 0.96) 100%);
  pointer-events: none;
}

.sider-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  height: 100%;
  padding-bottom: 18px;
}

.sider-intro-card {
  margin: 0 16px 12px;
  padding: 14px;
  border: 1px solid rgba(255, 255, 255, 0.68);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.78);
  box-shadow: 0 24px 50px -42px rgba(15, 23, 42, 0.4);
}

.sider-kicker {
  color: #1f8f5f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.sider-title {
  margin: 8px 0 0;
  color: #0f172a;
  font-size: 14px;
  line-height: 1.6;
}

.sider-department {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding: 8px 10px;
  border-radius: 999px;
  background: rgba(240, 253, 244, 0.95);
  color: #166534;
  font-size: 12px;
}

.sider-department-dot,
.sider-footer-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #1f8f5f;
}

.admin-menu {
  flex: 1;
  overflow-y: auto;
  padding: 0 10px;
}

.sider-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin: 16px 14px 0;
  padding: 12px 14px;
  border: 1px solid rgba(255, 255, 255, 0.7);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.76);
  color: #64748b;
  font-size: 12px;
}

.sider-footer-status {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.sider-version {
  padding: 4px 8px;
  border-radius: 999px;
  background: rgba(248, 250, 252, 0.92);
}

.admin-main-layout {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: transparent;
}

.admin-main-content {
  position: relative;
  flex: 1;
  overflow: auto;
  background: transparent;
}

.content-backdrop {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(circle at top right, rgba(14, 165, 233, 0.08), transparent 24%),
    radial-gradient(circle at bottom left, rgba(34, 197, 94, 0.08), transparent 24%);
  pointer-events: none;
}

.content-wrapper {
  position: relative;
  min-height: calc(100vh - 170px);
  max-width: 1520px;
  margin: 0 auto;
  padding: 14px 20px 24px;
}

.breadcrumb-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  vertical-align: middle;
}

.breadcrumb-icon {
  font-size: 14px;
  line-height: 1;
}

.admin-footer {
  position: relative;
  padding: 0 20px 16px;
}

.footer-content {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.72);
  color: #64748b;
  font-size: 12px;
  box-shadow: 0 12px 40px -34px rgba(15, 23, 42, 0.4);
}

.footer-divider {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: rgba(100, 116, 139, 0.45);
}

.fade-transform-enter-active,
.fade-transform-leave-active {
  transition:
    opacity 0.26s ease,
    transform 0.26s ease;
}

@media (prefers-reduced-motion: reduce) {
  .fade-transform-enter-active,
  .fade-transform-leave-active {
    transition: none;
  }
}

.fade-transform-enter-from {
  opacity: 0;
  transform: translateY(14px) scale(0.988);
}

.fade-transform-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.988);
}

@media (prefers-reduced-motion: reduce) {
  .fade-transform-enter-from,
  .fade-transform-leave-to {
    opacity: 1;
    transform: none;
  }
}

@media (max-width: 768px) {
  .content-wrapper {
    padding: 14px 14px 24px;
  }

  .admin-footer {
    padding: 0 14px 16px;
  }
}
</style>
