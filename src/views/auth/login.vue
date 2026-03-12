<script setup lang="ts">
import { NCard, NTabPane, NTabs } from 'naive-ui'
import { ref } from 'vue'
import CasLoginForm from '@/components/auth/login/CasLoginForm.vue'
import LoginForm from '@/components/auth/login/LoginForm.vue'
import RegisterForm from '@/components/auth/login/RegisterForm.vue'

type TabType = 'login' | 'register' | 'other'

const activeTab = ref<TabType>('login')

function handleRegisterSuccess() {
  activeTab.value = 'login'
}
</script>

<template>
  <div class="login-container">
    <div class="login-header">
      <div class="logo-wrapper">
        <img
          src="/logo.png"
          alt="数智体测平台"
          class="logo-image"
        >
      </div>
      <h1 class="system-title">
        数智体测平台
      </h1>
    </div>

    <NCard class="login-card" :bordered="false">
      <NTabs v-model:value="activeTab" type="line" animated>
        <NTabPane name="login" tab="登录">
          <div class="tab-content">
            <LoginForm />
          </div>
        </NTabPane>

        <NTabPane name="register" tab="注册">
          <div class="tab-content">
            <RegisterForm @success="handleRegisterSuccess" @switch-to-login="activeTab = 'login'" />
          </div>
        </NTabPane>

        <NTabPane name="other" tab="其他方式">
          <div class="tab-content">
            <CasLoginForm />
          </div>
        </NTabPane>
      </NTabs>
    </NCard>

    <footer class="login-footer" />
  </div>
</template>

<style scoped>
.login-container {
  min-height: 100vh;
  width: 100vw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%);
  padding: 20px;
}

.login-header {
  max-width: 520px;
  width: 90%;
  margin-bottom: 32px;
  text-align: center;
}

.logo-wrapper {
  display: flex;
  justify-content: center;
  margin-bottom: 24px;
}

.logo-image {
  height: 48px;
  width: auto;
  object-fit: contain;
}

.system-title {
  font-size: 32px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 8px 0;
  letter-spacing: 2px;
}

.login-card {
  max-width: 420px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border-radius: 16px;
}

:deep(.n-card__content) {
  padding: 24px 32px;
}

:deep(.n-tabs-nav) {
  justify-content: center;
}

.tab-content {
  padding: 16px 0;
}

.login-footer {
  margin-top: 32px;
  text-align: center;
}

@media (max-width: 640px) {
  .system-title {
    font-size: 24px;
  }

  .logo-image {
    height: 40px;
  }

  :deep(.n-card__content) {
    padding: 16px 20px;
  }
}
</style>
