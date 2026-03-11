<script setup lang="ts">
import { NButton, NSpace } from 'naive-ui'
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { casApi } from '@/api'
import { useAppMessage } from '@/composables'

const router = useRouter()
const { error, loading: showLoading } = useAppMessage()

const loading = ref(false)

async function handleCasLogin() {
  loading.value = true

  try {
    const response = await casApi.getLoginUrl(`${window.location.origin}/auth/callback`)

    if (response.code === 0 && response.data?.loginUrl) {
      window.location.href = response.data.loginUrl
    }
    else {
      error(response.message || '获取 CAS 登录地址失败')
    }
  }
  catch (err) {
    error(err instanceof Error ? err.message : 'CAS 登录配置错误')
  }
  finally {
    loading.value = false
  }
}

// function handleNotConfigured(method: string) {
//   error(`${method} 登录方式未配置，请联系管理员`)
// }

onMounted(() => {
  const urlParams = new URLSearchParams(window.location.search)
  const ticket = urlParams.get('ticket')

  if (ticket) {
    showLoading('正在验证登录...')
  }
})
</script>

<template>
  <div flex flex-col gap-3>
    <NButton
      type="primary"
      block
      :loading="loading"
      @click="handleCasLogin"
    >
      <template #icon>
        <div i-icon-park-outline-people-safe />
      </template>
      统一认证登录
    </NButton>

    <NSpace vertical>
      <!-- <NButton secondary block @click="handleNotConfigured('Passkey')">
        <template #icon>
          <div i-icon-park-outline-key />
        </template>
        Passkey 登录
      </NButton>

      <NButton secondary block @click="handleNotConfigured('二维码')">
        <template #icon>
          <div i-icon-park-outline-scan-code />
        </template>
        扫码登录
      </NButton> -->
    </NSpace>
  </div>
</template>
