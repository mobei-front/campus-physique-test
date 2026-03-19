<script setup lang="ts">
import type { FormInst, FormRules } from 'naive-ui'
import type { ChangePasswordRequest } from '@/api'
import { useFullscreen, useNow } from '@vueuse/core'
import {
  NButton,
  NDropdown,
  NSelect,
  NSpace,
  NTooltip,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading, useRouteEnhancements } from '@/composables'
import { usePermissionStore, useTermStore, useUserStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const termStore = useTermStore()
const { message, dialog } = useNaiveUIHooks()
const { pageTitle, refreshRoute } = useRouteEnhancements()
const { wrap } = useLoading()
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen()
const now = useNow({ interval: 60_000 })

const currentDateLabel = computed(() => new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
}).format(now.value))

const userName = computed(() => userStore.displayName || '未登录')
const userRole = computed(() => userStore.userRole || '普通用户')
const activeDepartmentLabel = computed(() => permissionStore.activeDepartment?.name || '未选择部门')
const currentDepartmentValue = computed(() => permissionStore.currentDepartmentId || null)
const selectedTermValue = computed(() => termStore.selectedTermId || null)

const pageDescriptionMap: Record<string, string> = {
  '仪表盘 - 物理测试管理系统': '集中查看平台运行态、近期重点与高频入口，让后台操作更聚焦。',
  '学期管理 - 物理测试管理系统': '围绕学期周期维护时间边界，减少成绩归属与统计口径的混乱。',
  '班级管理 - 物理测试管理系统': '按部门和班级编码快速筛选班级，并直接联动后续成绩处理。',
  '学生管理 - 物理测试管理系统': '把学生基础档案和学籍映射放在核心业务入口，方便与班级、成绩流程连续协作。',
  '教师管理 - 物理测试管理系统': '统一维护教师账号与教师身份，同步影响系统用户、班级教师分配和后续录分流程。',
  '测试项目 - 物理测试管理系统': '把测试项目说明、计分边界和启停状态收拢到一个清晰界面里。',
  '测试结果 - 物理测试管理系统': '从学生、班级、学期到项目多维检索成绩，支持导入导出与统计分析。',
  '用户管理 - 物理测试管理系统': '统一管理账号、角色与部门上下文，让权限链路一目了然。',
}

const pageDescription = computed(() => {
  return pageDescriptionMap[pageTitle.value] || '保持当前业务链路稳定，同时让每一步操作更直接、更容易理解。'
})

const departmentOptions = computed(() => {
  return permissionStore.departments.map(department => ({
    label: department.isPrimary ? `${department.name} (主部门)` : department.name,
    value: department.id,
  }))
})

const termOptions = computed(() => {
  return termStore.options.map(term => ({
    label: term.isCurrent ? `${term.label} (当前)` : term.label,
    value: term.value,
  }))
})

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
    label: '工作台偏好',
    key: 'preferences',
    icon: () => h('div', { class: 'i-carbon-settings-adjust' }),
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

// 修改密码相关
const showPasswordModal = ref(false)
const passwordFormData = reactive<ChangePasswordRequest & { confirmPassword: string }>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const passwordFields = [
  {
    name: 'oldPassword',
    label: '旧密码',
    type: 'password' as const,
    placeholder: '请输入旧密码',
  },
  {
    name: 'newPassword',
    label: '新密码',
    type: 'password' as const,
    placeholder: '请输入新密码',
  },
  {
    name: 'confirmPassword',
    label: '确认密码',
    type: 'password' as const,
    placeholder: '请再次输入新密码',
  },
]

const passwordFormRules: FormRules = {
  oldPassword: [
    { required: true, message: '请输入旧密码', trigger: 'blur' },
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, max: 64, message: '密码长度为6-64个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请确认新密码', trigger: 'blur' },
    {
      validator: (_rule, value: string) => value === passwordFormData.newPassword,
      message: '两次输入的密码不一致',
      trigger: 'blur',
    },
  ],
}

async function handlePasswordSubmit() {
  const payload: ChangePasswordRequest = {
    oldPassword: passwordFormData.oldPassword,
    newPassword: passwordFormData.newPassword,
  }

  const success = await wrap(() => userStore.changePassword(payload))
  if (success) {
    showPasswordModal.value = false
    message.success('密码修改成功')
  }
}

async function handleUserDropdownSelect(key: string) {
  switch (key) {
    case 'password':
      showPasswordModal.value = true
      break
    case 'profile':
    case 'preferences':
      message.info('该功能正在完善中')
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

async function handleDepartmentChange(departmentId: string) {
  const success = await permissionStore.switchDepartment(departmentId)
  if (!success) {
    message.error(permissionStore.contextError || '切换部门失败')
    return
  }

  const routePermissions = route.meta.permissions as string[] | undefined
  if (routePermissions && !permissionStore.hasAnyPermissionCodes(routePermissions)) {
    await router.push('/403')
    return
  }

  message.success('部门已切换')
}

function handleTermChange(termId: string) {
  termStore.setSelectedTerm(termId)
  message.success('当前学期已切换')
}

async function handleRefreshPage() {
  await refreshRoute()
}

void termStore.initialize()
</script>

<template>
  <header class="workspace-header">
    <div class="workspace-overview">
      <div class="workspace-kicker">
        教学运营台
        <span class="workspace-divider" />
        <span>{{ currentDateLabel }}</span>
      </div>

      <div class="workspace-main">
        <div class="workspace-copy">
          <h2 class="workspace-title">
            {{ pageTitle.replace(' - 物理测试管理系统', '') }}
          </h2>
          <p class="workspace-description">
            {{ pageDescription }}
          </p>
        </div>

        <div class="workspace-context">
          <span class="workspace-context-dot" />
          <span>{{ activeDepartmentLabel }}</span>
        </div>
      </div>

      <div class="breadcrumb-wrapper">
        <slot name="breadcrumb" />
      </div>
    </div>

    <div class="workspace-actions">
      <NSpace :size="10" align="center">
        <NSelect
          v-if="departmentOptions.length > 0"
          :value="currentDepartmentValue"
          :options="departmentOptions"
          size="small"
          class="department-switcher"
          placeholder="选择部门"
          @update:value="handleDepartmentChange"
        />

        <NSelect
          v-if="termOptions.length > 0"
          :value="selectedTermValue"
          :options="termOptions"
          size="small"
          class="term-switcher"
          placeholder="选择学期"
          @update:value="handleTermChange"
        />

        <NTooltip placement="bottom">
          <template #trigger>
            <NButton quaternary circle aria-label="刷新页面" @click="handleRefreshPage">
              <template #icon>
                <div class="i-carbon-renew" aria-hidden="true" />
              </template>
            </NButton>
          </template>
          刷新当前页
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

        <NDropdown
          :options="userDropdownOptions"
          @select="handleUserDropdownSelect"
        >
          <button type="button" class="workspace-user-card" aria-label="用户菜单">
            <div class="workspace-user-avatar" aria-hidden="true">
              {{ userName.charAt(0).toUpperCase() }}
            </div>
            <div class="workspace-user-copy">
              <div class="workspace-user-name">
                {{ userName }}
              </div>
              <div class="workspace-user-role">
                {{ userRole }}
              </div>
            </div>
            <div class="i-carbon-chevron-down text-sm text-slate-400" aria-hidden="true" />
          </button>
        </NDropdown>
      </NSpace>
    </div>
  </header>

  <!-- 修改密码对话框 -->
  <FormModal
    v-model:show="showPasswordModal"
    title="修改密码"
    :form-model="passwordFormData"
    :form-rules="passwordFormRules"
    :fields="passwordFields"
    @submit="handlePasswordSubmit"
    @cancel="showPasswordModal = false"
  />
</template>

<style scoped>
.workspace-header {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 20px;
  align-items: start;
  padding: 18px 24px 16px;
  border-bottom: 1px solid rgba(15, 23, 42, 0.06);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.82) 100%);
  backdrop-filter: blur(18px);
}

.workspace-overview {
  min-width: 0;
}

.workspace-kicker {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: #64748b;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.workspace-divider {
  width: 4px;
  height: 4px;
  border-radius: 999px;
  background: #1f8f5f;
}

.workspace-main {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
  margin-top: 8px;
}

.workspace-copy {
  min-width: 0;
}

.workspace-title {
  margin: 0;
  color: #0f172a;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.workspace-description {
  max-width: 36rem;
  margin: 6px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.65;
}

.workspace-context {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 14px;
  background: rgba(248, 250, 252, 0.9);
  color: #475569;
  font-size: 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.workspace-context-dot {
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #1f8f5f;
  box-shadow: 0 0 0 4px rgba(31, 143, 95, 0.12);
}

.breadcrumb-wrapper {
  display: flex;
  align-items: center;
  min-height: 24px;
  margin-top: 10px;
}

.workspace-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
}

.department-switcher {
  width: 240px;
}

.term-switcher {
  width: 240px;
}

.workspace-user-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 18px;
  background: rgba(255, 255, 255, 0.86);
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.workspace-user-card:hover {
  border-color: rgba(31, 143, 95, 0.2);
  box-shadow: 0 18px 34px -26px rgba(15, 23, 42, 0.28);
  transform: translateY(-1px);
}

.workspace-user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 16px;
  background: linear-gradient(135deg, #1f8f5f 0%, #4ade80 100%);
  color: white;
  font-size: 16px;
  font-weight: 700;
}

.workspace-user-copy {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.workspace-user-name {
  color: #0f172a;
  font-size: 14px;
  font-weight: 600;
}

.workspace-user-role {
  color: #64748b;
  font-size: 12px;
}

@media (max-width: 1100px) {
  .workspace-header {
    grid-template-columns: 1fr;
  }

  .workspace-actions {
    justify-content: flex-start;
  }

  .workspace-actions :deep(.n-space) {
    flex-wrap: wrap;
  }
}

@media (max-width: 768px) {
  .workspace-header {
    padding: 18px 18px 16px;
  }

  .workspace-main {
    flex-direction: column;
  }

  .department-switcher {
    width: 200px;
  }

  .workspace-user-copy {
    display: none;
  }
}
</style>
