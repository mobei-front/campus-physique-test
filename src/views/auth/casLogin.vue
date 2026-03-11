<script setup lang="ts">
import { NResult } from 'naive-ui'
import { onMounted } from 'vue'

const env = import.meta.env

function casLogin() {
  setTimeout(() => {
    window.location.href = env.VITE_CAS_LOGIN_URL
  }, 1000)
}

onMounted(() => {
  casLogin()
})
</script>

<template>
  <div w="screen" h="screen" flex items-center justify-center>
    <NResult status="418" title="加载中..." description="请耐心等待" />
  </div>
</template>
