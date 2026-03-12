<script setup lang="ts">
import type { FormInst, FormRules } from 'naive-ui'
import type { ChangePasswordRequest, UpdateUserRequest } from '@/api'
import {
  NAvatar,
  NButton,
  NCard,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSpace,
} from 'naive-ui'
import { reactive, ref } from 'vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'
import { useUserStore } from '@/stores'

const userStore = useUserStore()
const { message } = useNaiveUIHooks()
const { wrap } = useLoading()

const showEditModal = ref(false)
const showPasswordModal = ref(false)
const editFormRef = ref<FormInst | null>(null)
const passwordFormRef = ref<FormInst | null>(null)

const editFormData = reactive<UpdateUserRequest>({
  nickName: '',
  phone: '',
  avatar: '',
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
      validator: (rule, value) => {
        return value === passwordFormData.newPassword
      },
      message: '两次输入的密码不一致',
      trigger: 'blur',
    },
  ],
}

const menuItems = [
  { icon: 'i-carbon-user', label: '个人信息', action: 'edit' },
  { icon: 'i-carbon-password', label: '修改密码', action: 'password' },
  { icon: 'i-carbon-settings', label: '系统设置', path: '/mobile/settings' },
  { icon: 'i-carbon-notification', label: '消息通知', path: '/mobile/notifications' },
  { icon: 'i-carbon-help', label: '帮助中心', path: '/mobile/help' },
  { icon: 'i-carbon-information', label: '关于我们', path: '/mobile/about' },
]

function handleMenuClick(item: any) {
  if (item.action === 'edit') {
    handleEditProfile()
  }
  else if (item.action === 'password') {
    handleChangePassword()
  }
}

function handleEditProfile() {
  editFormData.nickName = userStore.user?.nickName || ''
  editFormData.phone = userStore.user?.phone || ''
  editFormData.avatar = userStore.user?.avatar || ''
  showEditModal.value = true
}

function handleChangePassword() {
  passwordFormData.oldPassword = ''
  passwordFormData.newPassword = ''
  passwordFormData.confirmPassword = ''
  showPasswordModal.value = true
}

async function handleEditSubmit() {
  try {
    await editFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    try {
      const success = await userStore.updateProfile(editFormData)
      if (success) {
        message.success('更新成功')
        showEditModal.value = false
      }
      else {
        message.error(userStore.error || '更新失败')
      }
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '更新失败')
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
        showPasswordModal.value = false
      }
      else {
        message.error(userStore.error || '密码修改失败')
      }
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '密码修改失败')
    }
  })
}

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
          :key="item.label"
          class="px-4 py-3 border-b flex cursor-pointer items-center justify-between -mx-4 last:border-0 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
          @click="handleMenuClick(item)"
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

    <NModal
      v-model:show="showEditModal"
      title="编辑个人信息"
      preset="card"
      style="width: 500px"
    >
      <NForm
        ref="editFormRef"
        :model="editFormData"
        :rules="editFormRules"
        label-placement="left"
        label-width="80"
      >
        <NFormItem label="昵称" path="nickName">
          <NInput v-model:value="editFormData.nickName" placeholder="请输入昵称" />
        </NFormItem>
        <NFormItem label="手机号" path="phone">
          <NInput v-model:value="editFormData.phone" placeholder="请输入手机号" />
        </NFormItem>
        <NFormItem label="头像URL" path="avatar">
          <NInput v-model:value="editFormData.avatar" placeholder="请输入头像URL" />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showEditModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleEditSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="showPasswordModal"
      title="修改密码"
      preset="card"
      style="width: 500px"
    >
      <NForm
        ref="passwordFormRef"
        :model="passwordFormData"
        :rules="passwordFormRules"
        label-placement="left"
        label-width="100"
      >
        <NFormItem label="旧密码" path="oldPassword">
          <NInput
            v-model:value="passwordFormData.oldPassword"
            type="password"
            placeholder="请输入旧密码"
            show-password-on="click"
          />
        </NFormItem>
        <NFormItem label="新密码" path="newPassword">
          <NInput
            v-model:value="passwordFormData.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password-on="click"
          />
        </NFormItem>
        <NFormItem label="确认新密码" path="confirmPassword">
          <NInput
            v-model:value="passwordFormData.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password-on="click"
          />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showPasswordModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handlePasswordSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>
