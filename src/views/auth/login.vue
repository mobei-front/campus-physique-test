<script setup lang="ts">
import { NCard, NTabPane, NTabs } from 'naive-ui'
import { computed, ref } from 'vue'
import CasLoginForm from '@/components/auth/login/CasLoginForm.vue'
import LoginForm from '@/components/auth/login/LoginForm.vue'
import RegisterForm from '@/components/auth/login/RegisterForm.vue'
import { useAppStore } from '@/stores'

type TabType = 'login' | 'register' | 'other'

const activeTab = ref<TabType>('login')
const appStore = useAppStore()

const isDark = computed(() => appStore.isDark)

function handleRegisterSuccess() {
  activeTab.value = 'login'
}
</script>

<template>
  <div class="login-container">
    <div class="login-header">
      <div class="logo-wrapper">
        <img
          :src="isDark ? '/logo-white.png' : '/logo.png'"
          alt="数智体测平台"
          class="logo-image"
        >
      </div>
      <h1 class="system-title">
        数智体测平台
      </h1>
      <!-- <p class="system-subtitle">
        Smart Physical Test Platform
      </p> -->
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

    <footer class="login-footer">
      <!-- <p>© 2024 数智体测平台 · 智慧体育解决方案</p> -->
    </footer>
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

:deep(.dark) .login-container {
  background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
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

:deep(.dark) .system-title {
  color: #f9fafb;
}

.system-subtitle {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
  letter-spacing: 1px;
}

:deep(.dark) .system-subtitle {
  color: #9ca3af;
}

.login-card {
  max-width: 420px;
  width: 100%;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border-radius: 16px;
}

:deep(.dark) .login-card {
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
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

.login-footer p {
  font-size: 13px;
  color: #9ca3af;
  margin: 0;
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
