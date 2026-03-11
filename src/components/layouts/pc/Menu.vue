<script setup lang="ts">
import type { MenuOption } from 'naive-ui'
import { NIcon, NMenu } from 'naive-ui'
import { computed, h } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

const menuOptions: MenuOption[] = [
  {
    label: () => h('span', {}, '首页'),
    key: '/pc/dashboard',
    icon: () => h(NIcon, null, () => h('div', { class: 'i-icon-park-outline-home' })),
  },
  {
    label: () => h('span', {}, '学期管理'),
    key: '/pc/term',
    icon: () => h(NIcon, null, () => h('div', { class: 'i-icon-park-outline-calendar' })),
  },
  {
    label: () => h('span', {}, '班级管理'),
    key: '/pc/class',
    icon: () => h(NIcon, null, () => h('div', { class: 'i-icon-park-outline-classroom' })),
  },
  {
    label: () => h('span', {}, '项目管理'),
    key: '/pc/test-items',
    icon: () => h(NIcon, null, () => h('div', { class: 'i-icon-park-outline-list' })),
  },
  {
    label: () => h('span', {}, '成绩管理'),
    key: '/pc/test-results',
    icon: () => h(NIcon, null, () => h('div', { class: 'i-icon-park-outline-view-grid-detail' })),
  },
]

const activeKey = computed(() => {
  return route.path
})

function handleActiveKeyChange(key: string) {
  router.push(key)
}
</script>

<template>
  <NMenu :options="menuOptions" :default-value="activeKey" @update:value="handleActiveKeyChange" />
</template>
