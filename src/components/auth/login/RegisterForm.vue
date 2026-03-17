<script setup lang="ts">
import type { FormInst, FormItemRule, FormRules } from 'naive-ui'
import type { RegisterRequest } from '@/api'
import { NButton, NForm, NFormItem, NInput } from 'naive-ui'
import { computed, ref } from 'vue'
import { useAppMessage } from '@/composables'
import { useUserStore } from '@/stores/user'

const emit = defineEmits<{
  success: []
  switchToLogin: []
}>()

const userStore = useUserStore()
const { success, error } = useAppMessage()

const formRef = ref<FormInst>()
const loading = ref(false)
const formData = ref<RegisterRequest & { confirmPassword: string }>({
  userName: '',
  email: '',
  password: '',
  confirmPassword: '',
  nickName: '',
})

function validatePasswordSame(rule: FormItemRule, value: string): boolean {
  return value === formData.value.password
}

const formRules: FormRules = {
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度应为 3-50 个字符', trigger: 'blur' },
    { pattern: /^\w+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 100, message: '密码长度应为 6-100 个字符', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validatePasswordSame, message: '两次输入的密码不一致', trigger: 'blur' },
  ],
  nickName: [
    { max: 50, message: '昵称最长 50 个字符', trigger: 'blur' },
  ],
}

const isFormValid = computed(() => {
  return (
    formData.value.userName.length >= 3
    && formData.value.email.includes('@')
    && formData.value.password.length >= 6
    && formData.value.password === formData.value.confirmPassword
  )
})

async function handleRegister() {
  try {
    await formRef.value?.validate()
  }
  catch {
    return
  }

  loading.value = true

  try {
    const result = await userStore.register({
      userName: formData.value.userName,
      email: formData.value.email,
      password: formData.value.password,
      nickName: formData.value.nickName || undefined,
    })

    if (result) {
      success('注册成功，请登录')
      emit('success')
    }
    else {
      error(userStore.error || '注册失败')
    }
  }
  catch (err) {
    error(err instanceof Error ? err.message : '注册失败')
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="register-form-stack" @submit.prevent="handleRegister">
    <NForm ref="formRef" :model="formData" :rules="formRules" label-placement="top">
      <NFormItem path="userName" label="用户名">
        <NInput
          v-model:value="formData.userName"
          placeholder="字母、数字、下划线"
          :disabled="loading"
          clearable
        />
      </NFormItem>

      <NFormItem path="email" label="邮箱">
        <NInput
          v-model:value="formData.email"
          placeholder="请输入邮箱地址"
          :disabled="loading"
          clearable
        />
      </NFormItem>

      <NFormItem path="nickName" label="昵称">
        <NInput
          v-model:value="formData.nickName"
          placeholder="选填"
          :disabled="loading"
          clearable
        />
      </NFormItem>

      <NFormItem path="password" label="密码">
        <NInput
          v-model:value="formData.password"
          type="password"
          placeholder="至少 6 位字符"
          show-password-on="click"
          :disabled="loading"
          clearable
        />
      </NFormItem>

      <NFormItem path="confirmPassword" label="确认密码">
        <NInput
          v-model:value="formData.confirmPassword"
          type="password"
          placeholder="再次输入密码"
          show-password-on="click"
          :disabled="loading"
          clearable
        />
      </NFormItem>
    </NForm>

    <NButton
      type="primary"
      block
      attr-type="submit"
      :loading="loading"
      :disabled="!isFormValid"
    >
      注册
    </NButton>

    <div class="register-form-footer">
      <span text-gray-500>已有账号？</span>
      <NButton text type="primary" size="small" @click="emit('switchToLogin')">
        立即登录
      </NButton>
    </div>
  </form>
</template>

<style scoped>
.register-form-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.register-form-footer {
  font-size: 13px;
  text-align: center;
}
</style>
