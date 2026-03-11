<script setup lang="ts">
import { NButton, NResult } from 'naive-ui'
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/')
}
</script>

<template>
  <div w="screen" h="screen" flex flex-col gap-4 items-center justify-center>
    <NResult status="404" title="404" description="页面未找到">
      <template #footer>
        <NButton type="primary" @click="goHome">
          返回首页
        </NButton>
      </template>
    </NResult>
  </div>
</template>
