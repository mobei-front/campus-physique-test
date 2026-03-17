<script setup lang="ts">
import type { FormInst, FormRules } from 'naive-ui'
import type { LoginRequest } from '@/api'
import { NButton, NCheckbox, NForm, NFormItem, NInput } from 'naive-ui'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAppMessage } from '@/composables'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const { success, error } = useAppMessage()

const formRef = ref<FormInst>()
const loading = ref(false)
const formData = ref<LoginRequest & { rememberMe: boolean }>({
  userName: '',
  password: '',
  rememberMe: false,
})

const formRules: FormRules = {
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度应为 3-50 个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 100, message: '密码长度应为 6-100 个字符', trigger: 'blur' },
  ],
}

const isFormValid = computed(() => {
  return formData.value.userName.length >= 3
    && formData.value.password.length >= 6
})

async function handleLogin() {
  try {
    await formRef.value?.validate()
  }
  catch {
    return
  }

  loading.value = true

  try {
    const result = await userStore.login({
      userName: formData.value.userName,
      password: formData.value.password,
    })

    if (result) {
      success('登录成功')

      const redirect = route.query.redirect as string
      if (redirect) {
        router.push(redirect)
      }
      else {
        router.push('/pc/dashboard')
      }
    }
    else {
      error(userStore.error || '登录失败，请检查用户名和密码')
    }
  }
  catch (err) {
    error(err instanceof Error ? err.message : '登录失败')
  }
  finally {
    loading.value = false
  }
}
</script>

<template>
  <form class="login-form-stack" @submit.prevent="handleLogin">
    <NForm ref="formRef" :model="formData" :rules="formRules" label-placement="top" label-width="70">
      <NFormItem path="userName" label="用户名">
        <NInput
          v-model:value="formData.userName"
          placeholder="请输入用户名"
          autocomplete="username"
          :disabled="loading"
          clearable
          autofocus
        />
      </NFormItem>
      <NFormItem path="password" label="密码">
        <NInput
          v-model:value="formData.password"
          type="password"
          placeholder="请输入密码"
          autocomplete="current-password"
          show-password-on="click"
          :disabled="loading"
          clearable
        />
      </NFormItem>
    </NForm>

    <div class="login-form-meta">
      <NCheckbox v-model:checked="formData.rememberMe" :disabled="loading">
        记住我
      </NCheckbox>
      <p class="login-support-copy">
        忘记密码请联系管理员重置。
      </p>
    </div>

    <NButton
      type="primary"
      block
      attr-type="submit"
      :loading="loading"
      :disabled="!isFormValid"
    >
      登录
    </NButton>
  </form>
</template>

<style scoped>
.login-form-stack {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.login-form-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.login-support-copy {
  margin: 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.5;
}
</style>
