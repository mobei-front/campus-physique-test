<script setup lang="ts">
import { useNow } from '@vueuse/core'
import { NLayout, NLayoutContent } from 'naive-ui'
import { computed, nextTick, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useNetworkStatus } from '@/composables/useNetworkStatus'
import { usePermissionStore, useUserStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const { online } = useNetworkStatus()
const permissionStore = usePermissionStore()
const userStore = useUserStore()
const now = useNow({ interval: 60_000 })

const rawMenuItems = [
  {
    key: '/mobile/dashboard',
    label: '首页',
    icon: 'i-carbon-home',
  },
  {
    key: '/mobile/test-results',
    label: '成绩',
    icon: 'i-carbon-document',
    permissions: ['test-record:read'],
  },
  {
    key: '/mobile/class',
    label: '班级',
    icon: 'i-carbon-group',
    permissions: ['class:read'],
  },
  {
    key: '/mobile/profile',
    label: '我的',
    icon: 'i-carbon-user',
  },
]

const menuItems = computed(() => {
  const userRole = userStore.userRole
  return rawMenuItems.filter((item) => {
    if (userRole === 'student' && item.key === '/mobile/class') {
      return false
    }
    if (!item.permissions) {
      return true
    }
    return permissionStore.hasAnyPermissionCodes(item.permissions)
  })
})

const dateLabelFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  weekday: 'short',
})

const activeKey = computed(() => {
  const path = route.path
  const matchedItem = menuItems.value.find(item => path.startsWith(item.key))
  return matchedItem?.key || '/mobile/dashboard'
})

const isTabRoute = computed(() => menuItems.value.some(item => item.key === activeKey.value && route.path.startsWith(item.key)))
const currentDateLabel = computed(() => dateLabelFormatter.format(now.value))
const menuGridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${Math.max(menuItems.value.length, 1)}, minmax(0, 1fr))`,
}))
const leadingActionLabel = computed(() => isTabRoute.value ? '打开功能导航' : '返回上一页')

function handleMenuClick(key: string) {
  router.push(key)
}

function handleLeadingAction() {
  if (!isTabRoute.value && window.history.length > 1) {
    router.back()
    return
  }

  router.push('/mobile/dashboard')
}

watch(() => route.fullPath, async () => {
  await nextTick()
  window.scrollTo({ top: 0 })
})
</script>

<template>
  <NLayout w-screen h-screen-dvh class="mobile-layout text-slate-900 bg-[#f4f7f1] relative overflow-hidden">
    <div class="bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.18),_transparent_38%),linear-gradient(180deg,_#f9fbf8_0%,_#f2f5ef_46%,_#edf3eb_100%)] pointer-events-none inset-0 absolute" />
    <div class="rounded-full bg-primary-100/65 h-48 w-48 pointer-events-none top-28 absolute blur-3xl -left-18" />
    <div class="rounded-full bg-lime-100/70 h-52 w-52 pointer-events-none top-22 absolute blur-3xl -right-16" />

    <div class="border-b border-white/60 bg-white/70 top-0 sticky z-40 backdrop-blur-xl">
      <div class="mx-auto px-4 pb-3 pt-[calc(env(safe-area-inset-top,0px)+12px)] flex gap-3 max-w-[560px] items-center">
        <button
          type="button"
          class="text-slate-700 border border-white/70 rounded-2xl bg-white/75 flex shrink-0 h-11 w-11 shadow-[0_12px_32px_-22px_rgba(15,23,42,0.45)] transition-transform items-center justify-center active:scale-95"
          :aria-label="leadingActionLabel"
          :title="leadingActionLabel"
          @click="handleLeadingAction"
        >
          <div
            :class="isTabRoute ? 'i-carbon-apps' : 'i-carbon-arrow-left'"
            class="text-lg"
          />
        </button>

        <div class="flex-1 min-w-0">
          <div class="text-[11px] text-slate-400 tracking-[0.2em] flex gap-2 uppercase items-center">
            <span>数智体测管理平台</span>
            <span class="rounded-full bg-primary-500 h-1 w-1" />
            <span>{{ currentDateLabel }}</span>
          </div>
          <div class="mt-1 flex gap-2 items-center">
            <h1 class="text-[17px] text-slate-900 font-semibold truncate">
              {{ route.meta?.title || '数智体测管理平台' }}
            </h1>
            <span
              class="text-[11px] font-medium px-2 py-0.5 rounded-full inline-flex shrink-0 items-center"
              :class="online ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'"
            >
              {{ online ? '在线' : '离线' }}
            </span>
          </div>
        </div>

        <button
          type="button"
          class="text-slate-700 border border-white/70 rounded-2xl bg-white/75 flex shrink-0 h-11 w-11 shadow-[0_12px_32px_-22px_rgba(15,23,42,0.45)] transition-transform items-center justify-center active:scale-95"
          aria-label="回到首页"
          title="回到首页"
          @click="router.push('/mobile/dashboard')"
        >
          <div class="i-carbon-home text-lg" />
        </button>
      </div>
    </div>

    <NLayoutContent
      :native-scrollbar="false"
      content-style="padding-bottom: 118px;"
      class="flex-1 relative overflow-y-auto"
    >
      <RouterView v-slot="{ Component }">
        <transition name="fade-slide" mode="out-in">
          <component :is="Component" />
        </transition>
      </RouterView>
    </NLayoutContent>

    <div class="px-4 pb-[calc(env(safe-area-inset-bottom,0px)+14px)] pointer-events-none inset-x-0 bottom-0 fixed z-40">
      <div class="mx-auto p-2 border border-white/70 rounded-[30px] bg-white/82 max-w-[560px] pointer-events-auto shadow-[0_28px_80px_-34px_rgba(15,23,42,0.55)] backdrop-blur-2xl">
        <div class="gap-1 grid" :style="menuGridStyle">
          <button
            v-for="item in menuItems"
            :key="item.key"
            type="button"
            class="px-2 rounded-[22px] flex flex-col h-14 transition-all duration-200 items-center justify-center"
            :aria-label="item.label"
            :title="item.label"
            :aria-current="activeKey === item.key ? 'page' : undefined"
            :class="activeKey === item.key
              ? 'bg-primary-50 text-primary-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.96)]'
              : 'text-slate-400'"
            @click="handleMenuClick(item.key)"
          >
            <div
              :class="item.icon"
              class="text-xl mb-1"
            />
            <span class="text-[11px] font-medium">{{ item.label }}</span>
          </button>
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
  transition: all 0.24s ease;
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(12px) scale(0.985);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px) scale(0.985);
}
</style>
