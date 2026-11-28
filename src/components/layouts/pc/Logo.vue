<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores'

const props = defineProps<{
  collapsed?: boolean
}>()

const appStore = useAppStore()

const collapsed = computed(() => props.collapsed ?? appStore.sidebarCollapsed)

const systemName = '数智体测管理平台'
</script>

<template>
  <div
    class="logo-container"
    :class="{ 'is-collapsed': collapsed }"
  >
    <router-link to="/pc/dashboard" class="logo-link">
      <div class="logo-content">
        <span class="system-name">
          {{ systemName }}
        </span>
      </div>
    </router-link>
  </div>
</template>

<style scoped>
.logo-container {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 16px;
  border-bottom: 1px solid var(--n-border-color);
  transition: all 0.3s ease;
}

.logo-container.is-collapsed {
  padding: 0 8px;
}

.logo-link {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  text-decoration: none;
  outline: none;
}

.logo-content {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  justify-content: center;
}

.is-collapsed .logo-content {
  gap: 0;
}

.system-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--n-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.is-collapsed .system-name {
  font-size: 12px;
  line-height: 1.25;
  text-align: center;
  white-space: normal;
  word-break: break-all;
}
</style>
