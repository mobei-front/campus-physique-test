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
  <div class="login-shell">
    <div class="login-orb login-orb-left" />
    <div class="login-orb login-orb-right" />

    <main class="login-stage">
      <section class="login-brand-panel">
        <div class="brand-lockup">
          <img
            src="/logo.png"
            alt="数智体测平台"
            class="logo-image"
          >
          <div>
            <p class="brand-school">
              江西工业贸易职业技术学院
            </p>
            <p class="brand-subtitle">
              Physical Test Operations Console
            </p>
          </div>
        </div>

        <div class="brand-copy">
          <span class="brand-badge">教学运营工作台</span>
          <h1 class="system-title">
            数智体测平台
          </h1>
          <p class="system-description">
            把学期、班级、项目、成绩和移动端查询入口收拢到一套更稳定的体测业务界面里，减少老师在多个页面之间来回切换。
          </p>
        </div>

        <div class="brand-highlight-grid">
          <article class="brand-highlight-card">
            <p class="brand-highlight-title">
              统一工作流
            </p>
            <p class="brand-highlight-copy">
              登录后直接进入当前角色的主工作台，高频入口集中展示。
            </p>
          </article>

          <article class="brand-highlight-card">
            <p class="brand-highlight-title">
              清晰权限入口
            </p>
            <p class="brand-highlight-copy">
              常规账号、注册申请与统一认证入口分层呈现，避免误点与理解成本。
            </p>
          </article>

          <article class="brand-highlight-card">
            <p class="brand-highlight-title">
              低学习成本
            </p>
            <p class="brand-highlight-copy">
              表单反馈、密码重置说明和登录方式都在同一块区域内完成说明。
            </p>
          </article>
        </div>
      </section>

      <section class="login-card-panel">
        <div class="login-card-head">
          <p class="login-card-kicker">
            账号访问
          </p>
          <h2 class="login-card-title">
            登录、注册或切换认证方式
          </h2>
          <p class="login-card-description">
            常规账号适合后台日常使用，统一认证适合校园身份快速接入。
          </p>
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

        <p class="login-footer-note">
          如需重置密码或开通权限，请联系平台管理员。
        </p>
      </section>
    </main>
  </div>
</template>

<style scoped>
.login-shell {
  position: relative;
  min-height: 100vh;
  overflow: hidden;
  background:
    radial-gradient(circle at top left, rgba(34, 197, 94, 0.2), transparent 32%),
    radial-gradient(circle at bottom right, rgba(14, 165, 233, 0.14), transparent 28%),
    linear-gradient(145deg, #f3faf4 0%, #eef6ee 46%, #e7f3e8 100%);
}

.login-orb {
  position: absolute;
  border-radius: 999px;
  filter: blur(18px);
  pointer-events: none;
}

.login-orb-left {
  top: 8%;
  left: -72px;
  width: 240px;
  height: 240px;
  background: rgba(34, 197, 94, 0.18);
}

.login-orb-right {
  right: -84px;
  bottom: 10%;
  width: 280px;
  height: 280px;
  background: rgba(14, 165, 233, 0.12);
}

.login-stage {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(360px, 420px);
  gap: 40px;
  align-items: center;
  min-height: 100vh;
  max-width: 1180px;
  margin: 0 auto;
  padding: 48px 24px;
}

.login-brand-panel {
  padding: 12px 0;
}

.brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.7);
  box-shadow: 0 24px 60px -42px rgba(15, 23, 42, 0.24);
}

.logo-image {
  height: 56px;
  width: auto;
  object-fit: contain;
}

.brand-school,
.brand-subtitle {
  margin: 0;
}

.brand-school {
  color: #0f172a;
  font-size: 15px;
  font-weight: 600;
}

.brand-subtitle {
  margin-top: 4px;
  color: #64748b;
  font-size: 12px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.brand-copy {
  max-width: 38rem;
  margin-top: 28px;
}

.brand-badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.06);
  color: #4b5563;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.system-title {
  margin: 18px 0 0;
  font-size: clamp(38px, 6vw, 64px);
  font-weight: 700;
  line-height: 0.98;
  letter-spacing: -0.05em;
  color: #10223a;
}

.system-description {
  max-width: 34rem;
  margin: 20px 0 0;
  color: #4b5563;
  font-size: 17px;
  line-height: 1.85;
}

.brand-highlight-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
  margin-top: 28px;
}

.brand-highlight-card {
  min-height: 148px;
  padding: 18px 18px 20px;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.74);
  box-shadow: 0 24px 60px -42px rgba(15, 23, 42, 0.24);
  backdrop-filter: blur(16px);
}

.brand-highlight-title {
  margin: 0;
  color: #0f172a;
  font-size: 15px;
  font-weight: 700;
}

.brand-highlight-copy {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.7;
}

.login-card-panel {
  width: 100%;
}

.login-card-head {
  max-width: 28rem;
  margin-bottom: 18px;
}

.login-card-kicker {
  margin: 0;
  color: #1f8f5f;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.login-card-title {
  margin: 10px 0 0;
  color: #0f172a;
  font-size: 28px;
  line-height: 1.15;
  font-weight: 700;
}

.login-card-description {
  margin: 10px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.7;
}

.login-card {
  width: 100%;
  border: 1px solid rgba(255, 255, 255, 0.72);
  border-radius: 28px;
  background: rgba(255, 255, 255, 0.82);
  box-shadow: 0 28px 80px -42px rgba(15, 23, 42, 0.26);
  backdrop-filter: blur(20px);
}

:deep(.n-card__content) {
  padding: 28px 30px;
}

:deep(.n-tabs-nav) {
  justify-content: center;
}

.tab-content {
  padding: 18px 0 4px;
}

.login-footer-note {
  margin: 14px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.6;
}

@media (max-width: 1024px) {
  .login-stage {
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 32px 20px;
  }

  .brand-highlight-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .login-stage {
    padding: 24px 16px 28px;
  }

  .brand-lockup {
    width: 100%;
    align-items: flex-start;
  }

  .system-title {
    font-size: 40px;
  }

  .logo-image {
    height: 48px;
  }

  .login-card-title {
    font-size: 24px;
  }

  :deep(.n-card__content) {
    padding: 22px 20px;
  }
}
</style>
