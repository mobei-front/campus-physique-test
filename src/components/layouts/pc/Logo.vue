<script setup lang="ts">
import { computed } from 'vue'
import { useAppStore } from '@/stores'

const props = defineProps<{
  collapsed?: boolean
}>()

const appStore = useAppStore()

const isDark = computed(() => appStore.isDark)
const collapsed = computed(() => props.collapsed ?? appStore.sidebarCollapsed)

const systemName = '数智体测平台'
</script>

<template>
  <div
    class="logo-container"
    :class="{ 'is-collapsed': collapsed }"
  >
    <router-link to="/pc/dashboard" class="logo-link">
      <div class="logo-content">
        <img
          :src="isDark ? '/logo-white.png' : '/logo.png'"
          :alt="systemName"
          class="logo-image"
        >
        <transition name="fade">
          <span v-if="!collapsed" class="system-name">
            {{ systemName }}
          </span>
        </transition>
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

.logo-image {
  height: 40px;
  width: auto;
  object-fit: contain;
  transition: all 0.3s ease;
}

.is-collapsed .logo-image {
  height: 32px;
}

.system-name {
  font-size: 16px;
  font-weight: 600;
  color: var(--n-text-color);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
