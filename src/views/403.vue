<script setup lang="ts">
import { NButton, NResult } from 'naive-ui'
import { useRouter } from 'vue-router'

const router = useRouter()
</script>

<template>
  <div class="forbidden-page">
    <NResult
      status="403"
      title="没有访问权限"
      description="当前账号在所选部门下没有这个页面的访问权限。"
    >
      <template #footer>
        <NButton type="primary" @click="router.push('/pc/dashboard')">
          返回首页
        </NButton>
      </template>
    </NResult>
  </div>
</template>

<style scoped>
.forbidden-page {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: calc(100vh - 160px);
}
</style>
