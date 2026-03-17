<script setup lang="ts">
import type { FormInst, FormRules } from 'naive-ui'
import type { ChangePasswordRequest, StudentResp, UpdateCurrentStudentRequest, UpdateUserRequest } from '@/api'
import {
  NAvatar,
  NButton,
  NDrawer,
  NDrawerContent,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NQrCode,
} from 'naive-ui'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { studentApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'
import { usePermissionStore, useStudentStore, useUserStore } from '@/stores'

interface ShortcutItem {
  icon: string
  label: string
  description: string
  action?: 'edit' | 'password'
  path?: string
  permissions?: string[]
}

const router = useRouter()
const permissionStore = usePermissionStore()
const userStore = useUserStore()
const studentStore = useStudentStore()
const { message } = useNaiveUIHooks()
const { wrap } = useLoading()

const showEditDrawer = ref(false)
const showPasswordDrawer = ref(false)
const showStatusNoDrawer = ref(false)
const showIdentityModal = ref(false)
const editFormRef = ref<FormInst | null>(null)
const passwordFormRef = ref<FormInst | null>(null)
const statusNoFormRef = ref<FormInst | null>(null)
const studentInfo = ref<StudentResp | null>(null)
const isStudent = computed(() => userStore.userRole === 'student')

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
})

const editFormData = reactive<UpdateUserRequest & UpdateCurrentStudentRequest>({
  nickName: '',
  studentName: '',
  phone: '',
  email: '',
  avatar: '',
  studentStatusNo: '',
})

const statusNoFormData = reactive<UpdateCurrentStudentRequest>({
  studentStatusNo: '',
})

const passwordFormData = reactive<ChangePasswordRequest & { confirmPassword: string }>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const editFormRules: FormRules = {
  nickName: [
    { max: 64, message: '昵称最多64个字符', trigger: 'blur' },
  ],
  phone: [
    { pattern: /^1[3-9]\d{9}$/, message: '请输入有效的手机号', trigger: 'blur' },
  ],
  email: [
    { type: 'email', message: '请输入有效邮箱', trigger: 'blur' },
  ],
}

const statusNoRules: FormRules = {
  studentStatusNo: [
    { required: true, message: '请输入学籍号', trigger: 'blur' },
    { pattern: /^[A-Z0-9]+$/i, message: '学籍号仅支持字母和数字', trigger: 'blur' },
  ],
}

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

const shortcutItems = computed<ShortcutItem[]>(() => {
  const items: ShortcutItem[] = isStudent.value
    ? [
        {
          icon: 'i-carbon-user-avatar',
          label: '编辑资料',
          description: '修改昵称、手机号、学生信息',
          action: 'edit',
        },
        {
          icon: 'i-carbon-password',
          label: '修改密码',
          description: '提升账号安全性',
          action: 'password',
        },
        {
          icon: 'i-carbon-document',
          label: '测试成绩',
          description: '进入个人成绩列表',
          path: '/mobile/test-results',
        },
      ]
    : [
        {
          icon: 'i-carbon-user-avatar',
          label: '编辑资料',
          description: '修改当前账号的基本信息',
          action: 'edit',
        },
        {
          icon: 'i-carbon-password',
          label: '修改密码',
          description: '提升账号安全性',
          action: 'password',
        },
        {
          icon: 'i-carbon-document',
          label: '测试成绩',
          description: '进入移动成绩检索',
          path: '/mobile/test-results',
          permissions: ['test-record:read'],
        },
        {
          icon: 'i-carbon-group',
          label: '班级管理',
          description: '查看班级总览与成绩入口',
          path: '/mobile/class',
          permissions: ['class:read'],
        },
        {
          icon: 'i-carbon-task',
          label: '测试项目',
          description: '查看项目启停与分值范围',
          path: '/mobile/test-items',
          permissions: ['test-item:read'],
        },
        {
          icon: 'i-carbon-calendar',
          label: '学期安排',
          description: '查看当前和历史学期',
          path: '/mobile/term',
          permissions: ['term:read'],
        },
      ]

  return items.filter(item => !item.permissions || permissionStore.hasAnyPermissionCodes(item.permissions))
})

const profileDescription = computed(() => {
  const roleLabel = userStore.userRole || '未分配角色'
  if (!isStudent.value) {
    return roleLabel
  }
  const studentNo = studentInfo.value?.studentId || studentInfo.value?.studentNo || ''
  return [roleLabel, studentNo].filter(Boolean).join(' · ')
})

const lastLoginLabel = computed(() => {
  if (!userStore.user?.lastLogin)
    return '暂无最近登录记录'

  return `最近登录：${dateTimeFormatter.format(new Date(userStore.user.lastLogin))}`
})

const accountMeta = computed(() => [
  {
    label: '账号',
    value: userStore.user?.userName || '未设置',
  },
  {
    label: '角色',
    value: userStore.userRole || '未设置',
  },
  {
    label: '手机号',
    value: studentInfo.value?.phone || userStore.user?.phone || '未填写',
  },
  {
    label: '邮箱',
    value: studentInfo.value?.email || userStore.user?.email || '未填写',
  },
])

const studentMeta = computed(() => {
  if (!isStudent.value) {
    return []
  }

  return [
    {
      label: '姓名',
      value: studentInfo.value?.studentName || userStore.displayName || '未设置',
    },
    {
      label: '班级',
      value: studentInfo.value?.className || '未分配',
    },
    {
      label: '学号',
      value: studentInfo.value?.studentId || studentInfo.value?.studentNo || '未设置',
    },
    {
      label: '身份码',
      value: studentInfo.value?.identityCode || '系统生成中',
    },
  ]
})

const profileTitle = computed(() => {
  if (isStudent.value) {
    return studentInfo.value?.studentName || userStore.displayName || userStore.user?.userName || '未命名用户'
  }
  return userStore.displayName || userStore.user?.userName || '未命名用户'
})

const statusBadge = computed(() => {
  if (isStudent.value) {
    return studentInfo.value?.status === 1
      ? { label: '在读', tone: 'bg-emerald-50 text-emerald-700' }
      : { label: '状态受限', tone: 'bg-rose-50 text-rose-600' }
  }

  return userStore.user?.status === 1
    ? { label: '已启用', tone: 'bg-emerald-50 text-emerald-700' }
    : { label: '已停用', tone: 'bg-rose-50 text-rose-600' }
})

const accountOverviewDescription = computed(() => {
  return isStudent.value
    ? '账号信息与学生档案分别展示，方便核对登录身份和体测身份。'
    : '这里展示当前登录账号的基础资料与联系方式。'
})

const shortcutDescription = computed(() => {
  return isStudent.value
    ? '保留和学生相关的高频入口，减少干扰。'
    : '把账号设置和移动端常用业务入口放在一起，方便随手处理。'
})

const shouldForceStudentStatusNo = computed(() => {
  return isStudent.value && !!studentInfo.value?.useStudentStatusNoMapping && !studentInfo.value?.studentStatusNo
})

async function fetchStudentInfo() {
  if (!isStudent.value) {
    studentInfo.value = null
    showStatusNoDrawer.value = false
    return
  }

  try {
    const response = await studentApi.me()
    if (response.code === 0 && response.data) {
      studentInfo.value = response.data
      if (shouldForceStudentStatusNo.value) {
        statusNoFormData.studentStatusNo = ''
        showStatusNoDrawer.value = true
      }
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '获取学生信息失败')
  }
}

function handleEditProfile() {
  editFormData.nickName = userStore.user?.nickName || ''
  editFormData.studentName = isStudent.value ? (studentInfo.value?.studentName || '') : ''
  editFormData.phone = studentInfo.value?.phone || userStore.user?.phone || ''
  editFormData.email = isStudent.value ? (studentInfo.value?.email || userStore.user?.email || '') : ''
  editFormData.avatar = userStore.user?.avatar || ''
  editFormData.studentStatusNo = isStudent.value ? (studentInfo.value?.studentStatusNo || '') : ''
  showEditDrawer.value = true
}

function handleChangePassword() {
  passwordFormData.oldPassword = ''
  passwordFormData.newPassword = ''
  passwordFormData.confirmPassword = ''
  showPasswordDrawer.value = true
}

function handleShortcutClick(item: ShortcutItem) {
  if (item.action === 'edit') {
    handleEditProfile()
    return
  }

  if (item.action === 'password') {
    handleChangePassword()
    return
  }

  if (item.path) {
    router.push(item.path)
  }
}

async function handleEditSubmit() {
  try {
    await editFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    if (!isStudent.value) {
      const success = await userStore.updateProfile({
        nickName: editFormData.nickName,
        phone: editFormData.phone,
        avatar: editFormData.avatar,
      })

      if (!success) {
        message.error(userStore.error || '用户信息更新失败')
        return
      }

      showEditDrawer.value = false
      message.success('个人信息更新成功')
      return
    }

    const [userResult, studentResult] = await Promise.all([
      userStore.updateProfile({
        nickName: editFormData.nickName,
        phone: editFormData.phone,
        avatar: editFormData.avatar,
      }),
      studentApi.updateMe({
        studentName: editFormData.studentName,
        studentStatusNo: editFormData.studentStatusNo || undefined,
        phone: editFormData.phone,
        email: editFormData.email,
      }),
    ])

    if (!userResult) {
      message.error(userStore.error || '用户信息更新失败')
      return
    }
    if (studentResult.code !== 0) {
      message.error(studentResult.message || '学生信息更新失败')
      return
    }

    studentInfo.value = studentResult.data
    await studentStore.fetchCurrent(true)
    showEditDrawer.value = false
    if (shouldForceStudentStatusNo.value) {
      showStatusNoDrawer.value = true
    }
    message.success('个人信息更新成功')
  })
}

async function handleStatusNoSubmit() {
  if (!isStudent.value) {
    return
  }

  try {
    await statusNoFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    const response = await studentApi.updateMe({
      studentStatusNo: statusNoFormData.studentStatusNo,
    })
    if (response.code === 0) {
      studentInfo.value = response.data
      await studentStore.fetchCurrent(true)
      showStatusNoDrawer.value = false
      message.success('学籍号已保存')
    }
    else {
      message.error(response.message)
    }
  })
}

async function handlePasswordSubmit() {
  try {
    await passwordFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    try {
      const success = await userStore.changePassword({
        oldPassword: passwordFormData.oldPassword,
        newPassword: passwordFormData.newPassword,
      })
      if (success) {
        message.success('密码修改成功')
        showPasswordDrawer.value = false
      }
      else {
        message.error(userStore.error || '密码修改失败')
      }
    }
    catch (error) {
      message.error(error instanceof Error ? error.message : '密码修改失败')
    }
  })
}

async function handleLogout() {
  await userStore.logout()
  message.success('已退出登录')
  router.replace('/auth/login')
}

async function handleCopyIdentityCode() {
  if (!isStudent.value || !studentInfo.value?.identityCode) {
    message.warning('身份码尚未生成')
    return
  }
  try {
    await navigator.clipboard.writeText(studentInfo.value.identityCode)
    message.success('身份码已复制')
  }
  catch {
    message.error('复制失败，请手动记录身份码')
  }
}

onMounted(() => {
  if (isStudent.value) {
    void fetchStudentInfo()
  }
})
</script>

<template>
  <MobilePageShell
    badge="个人中心"
    :title="profileTitle"
    :description="profileDescription"
    :helper="lastLoginLabel"
  >
    <template #hero-extra>
      <div class="flex flex-col gap-2 items-end">
        <NAvatar
          round
          :size="68"
          :src="userStore.avatar"
          class="border-3 border-white shadow-[0_20px_40px_-24px_rgba(15,23,42,0.55)]"
        >
          {{ profileTitle.charAt(0) }}
        </NAvatar>
        <span
          class="text-xs px-3 py-1 rounded-full"
          :class="statusBadge.tone"
        >
          {{ statusBadge.label }}
        </span>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" strong secondary @click="handleEditProfile">
        编辑资料
      </NButton>
      <NButton tertiary @click="handleChangePassword">
        修改密码
      </NButton>
    </template>

    <MobileSectionCard title="账号概览" :description="accountOverviewDescription">
      <div class="gap-3 grid grid-cols-2">
        <div
          v-for="item in accountMeta"
          :key="item.label"
          class="px-3 py-3 rounded-[22px] bg-slate-50/88"
        >
          <div class="text-[11px] text-slate-400">
            {{ item.label }}
          </div>
          <div class="text-sm text-slate-800 font-medium mt-2 break-all">
            {{ item.value }}
          </div>
        </div>
      </div>
    </MobileSectionCard>

    <MobileSectionCard v-if="isStudent" title="学生信息" description="这里展示体测系统内部使用的学生档案和身份码。">
      <div class="space-y-3">
        <div
          v-for="item in studentMeta"
          :key="item.label"
          class="px-4 py-3 rounded-[22px] bg-slate-50/88"
        >
          <div class="text-[11px] text-slate-400">
            {{ item.label }}
          </div>
          <div class="text-sm text-slate-800 font-medium mt-2 break-all">
            {{ item.value }}
          </div>
        </div>
      </div>
      <div class="mt-4">
        <NButton type="primary" secondary block @click="showIdentityModal = true">
          出示身份码
        </NButton>
      </div>
    </MobileSectionCard>

    <MobileSectionCard
      v-if="isStudent && shouldForceStudentStatusNo"
      title="学籍号待补录"
      description="当前班级启用了学籍号映射，你需要先补全学籍号后再继续使用系统。"
      variant="accent"
    >
      <NButton block type="primary" @click="showStatusNoDrawer = true">
        立即补充学籍号
      </NButton>
    </MobileSectionCard>

    <MobileSectionCard v-if="shortcutItems.length" title="常用入口" :description="shortcutDescription">
      <div class="space-y-3">
        <button
          v-for="item in shortcutItems"
          :key="item.label"
          type="button"
          class="px-4 py-4 text-left rounded-[24px] bg-slate-50/88 flex w-full transition-colors items-center justify-between hover:bg-slate-100/90"
          @click="handleShortcutClick(item)"
        >
          <div class="flex gap-3 min-w-0 items-center">
            <div class="text-primary-700 rounded-2xl bg-white flex shrink-0 h-12 w-12 shadow-[0_16px_34px_-24px_rgba(15,23,42,0.32)] items-center justify-center">
              <div :class="item.icon" class="text-xl" />
            </div>
            <div class="min-w-0">
              <div class="text-sm text-slate-900 font-semibold">
                {{ item.label }}
              </div>
              <div class="text-xs text-slate-500 leading-5 mt-1">
                {{ item.description }}
              </div>
            </div>
          </div>
          <div class="i-carbon-chevron-right text-slate-300 shrink-0" />
        </button>
      </div>
    </MobileSectionCard>

    <MobileSectionCard title="账号操作" description="退出登录会清空当前设备上的登录态。">
      <NButton secondary block type="error" @click="handleLogout">
        退出登录
      </NButton>
    </MobileSectionCard>

    <NDrawer v-model:show="showEditDrawer" placement="bottom" height="80%" round>
      <NDrawerContent title="编辑资料" closable>
        <NForm ref="editFormRef" :model="editFormData" :rules="editFormRules" label-placement="top">
          <NFormItem label="昵称" path="nickName">
            <NInput v-model:value="editFormData.nickName" placeholder="请输入昵称" />
          </NFormItem>
          <NFormItem v-if="isStudent" label="学生姓名" path="studentName">
            <NInput v-model:value="editFormData.studentName" placeholder="请输入学生姓名" />
          </NFormItem>
          <NFormItem label="手机号" path="phone">
            <NInput v-model:value="editFormData.phone" placeholder="请输入手机号" />
          </NFormItem>
          <NFormItem v-if="isStudent" label="邮箱" path="email">
            <NInput v-model:value="editFormData.email" placeholder="请输入邮箱" />
          </NFormItem>
          <NFormItem v-if="isStudent" label="学籍号" path="studentStatusNo">
            <NInput v-model:value="editFormData.studentStatusNo" placeholder="启用映射时请填写学籍号" />
          </NFormItem>
          <NButton block type="primary" @click="handleEditSubmit">
            保存修改
          </NButton>
        </NForm>
      </NDrawerContent>
    </NDrawer>

    <NDrawer v-model:show="showPasswordDrawer" placement="bottom" height="75%" round>
      <NDrawerContent title="修改密码" closable>
        <NForm ref="passwordFormRef" :model="passwordFormData" :rules="passwordFormRules" label-placement="top">
          <NFormItem label="旧密码" path="oldPassword">
            <NInput v-model:value="passwordFormData.oldPassword" type="password" show-password-on="click" />
          </NFormItem>
          <NFormItem label="新密码" path="newPassword">
            <NInput v-model:value="passwordFormData.newPassword" type="password" show-password-on="click" />
          </NFormItem>
          <NFormItem label="确认密码" path="confirmPassword">
            <NInput v-model:value="passwordFormData.confirmPassword" type="password" show-password-on="click" />
          </NFormItem>
          <NButton block type="primary" @click="handlePasswordSubmit">
            确认修改
          </NButton>
        </NForm>
      </NDrawerContent>
    </NDrawer>

    <NDrawer v-if="isStudent" v-model:show="showStatusNoDrawer" placement="bottom" height="55%" round :mask-closable="false" :closable="!shouldForceStudentStatusNo">
      <NDrawerContent title="补充学籍号" :closable="!shouldForceStudentStatusNo">
        <NForm ref="statusNoFormRef" :model="statusNoFormData" :rules="statusNoRules" label-placement="top">
          <NFormItem label="学籍号" path="studentStatusNo">
            <NInput v-model:value="statusNoFormData.studentStatusNo" placeholder="请输入学籍号" />
          </NFormItem>
          <NButton block type="primary" @click="handleStatusNoSubmit">
            保存学籍号
          </NButton>
        </NForm>
      </NDrawerContent>
    </NDrawer>

    <NModal v-if="isStudent" v-model:show="showIdentityModal" preset="card" class="max-w-[420px]">
      <div class="text-white p-6 rounded-[28px] bg-slate-950 shadow-[0_28px_80px_-40px_rgba(15,23,42,0.9)]">
        <div class="text-[11px] text-white/55 tracking-[0.2em] uppercase">
          学生身份码
        </div>
        <div class="text-2xl font-semibold mt-4">
          {{ studentInfo?.studentName || userStore.displayName || '未命名学生' }}
        </div>
        <div class="text-sm text-white/65 mt-2">
          {{ studentInfo?.className || '未分配班级' }}
        </div>

        <div class="text-slate-900 mt-6 p-5 rounded-[24px] bg-white">
          <div class="text-xs text-slate-400 tracking-[0.18em] uppercase">
            Identity Code
          </div>
          <div class="mt-4 flex justify-center">
            <div class="p-3 rounded-[20px] bg-white shadow-[0_18px_40px_-28px_rgba(15,23,42,0.35)]">
              <NQrCode
                :value="studentInfo?.identityCode || 'UNAVAILABLE'"
                :size="180"
                color="#0f172a"
                background-color="#ffffff"
              />
            </div>
          </div>
          <div class="text-[28px] leading-tight tracking-[0.18em] font-mono font-semibold mt-4 break-all">
            {{ studentInfo?.identityCode || '未生成' }}
          </div>
          <div class="text-xs text-slate-500 leading-5 mt-4">
            现场核验时可直接出示本卡片，工作人员可按身份码进行人工核对或系统关联。
          </div>
        </div>

        <div class="mt-5 gap-3 grid grid-cols-2">
          <NButton strong secondary block @click="handleCopyIdentityCode">
            复制身份码
          </NButton>
          <NButton block type="primary" @click="showIdentityModal = false">
            完成
          </NButton>
        </div>
      </div>
    </NModal>
  </MobilePageShell>
</template>
