<script setup lang="ts">
import { NLayout, NLayoutContent } from 'naive-ui'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const menuItems = [
  {
    key: '/mobile/dashboard',
    label: '首页',
    icon: 'i-carbon-home',
  },
  {
    key: '/mobile/test-results',
    label: '成绩',
    icon: 'i-carbon-document',
  },
  {
    key: '/mobile/class',
    label: '班级',
    icon: 'i-carbon-group',
  },
  {
    key: '/mobile/profile',
    label: '我的',
    icon: 'i-carbon-user',
  },
]

const activeKey = computed(() => {
  const path = route.path
  const matchedItem = menuItems.find(item => path.startsWith(item.key))
  return matchedItem?.key || '/mobile/dashboard'
})

function handleMenuClick(key: string) {
  router.push(key)
}
</script>

<template>
  <NLayout h-screen w-screen class="mobile-layout">
    <!-- 顶部标题栏 -->
    <div
      class="px-4 border-b border-gray-200 bg-white flex h-12 items-center justify-center dark:border-gray-800 dark:bg-gray-900"
      style="position: sticky; top: 0; z-index: 100;"
    >
      <h1 class="text-base text-gray-800 font-semibold dark:text-white">
        {{ route.meta?.title || '数智体测平台' }}
      </h1>
    </div>

    <!-- 主内容区域 -->
    <NLayoutContent
      :native-scrollbar="false"
      content-style="padding-bottom: 60px;"
      class="flex-1 overflow-y-auto"
    >
      <RouterView v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </NLayoutContent>

    <!-- 底部常驻菜单 -->
    <div
      class="safe-area-inset-bottom border-t border-gray-200 bg-white bottom-0 left-0 right-0 fixed dark:border-gray-800 dark:bg-gray-900"
      style="z-index: 100;"
    >
      <div class="flex h-14 items-center justify-around">
        <div
          v-for="item in menuItems"
          :key="item.key"
          class="flex flex-1 flex-col h-full cursor-pointer transition-colors items-center justify-center"
          :class="activeKey === item.key ? 'text-primary' : 'text-gray-500 dark:text-gray-400'"
          @click="handleMenuClick(item.key)"
        >
          <div
            :class="item.icon"
            class="text-xl mb-1"
          />
          <span class="text-xs">{{ item.label }}</span>
        </div>
      </div>
    </div>
  </NLayout>
</template>

<style scoped>
.mobile-layout {
  display: flex;
  flex-direction: column;
}

.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateX(10px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateX(-10px);
}

.safe-area-inset-bottom {
  padding-bottom: env(safe-area-inset-bottom, 0);
}
</style>
