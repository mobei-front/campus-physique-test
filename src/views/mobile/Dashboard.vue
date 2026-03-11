<script setup lang="ts">
import { NCard } from 'naive-ui'

const stats = [
  { label: '待测试学生', value: 128, color: 'text-blue-500' },
  { label: '已完成测试', value: 456, color: 'text-green-500' },
  { label: '待审核结果', value: 23, color: 'text-orange-500' },
]

const quickActions = [
  { label: '录入成绩', icon: 'i-carbon-edit', color: 'bg-blue-500' },
  { label: '查看班级', icon: 'i-carbon-group', color: 'bg-green-500' },
  { label: '测试项目', icon: 'i-carbon-task', color: 'bg-purple-500' },
  { label: '成绩查询', icon: 'i-carbon-search', color: 'bg-orange-500' },
]
</script>

<template>
  <div class="p-4">
    <div class="mb-6">
      <h1 class="text-2xl text-gray-800 font-bold mb-2 dark:text-white">
        测试管理
      </h1>
      <p class="text-sm text-gray-500 dark:text-gray-400">
        欢迎回来，今天是 {{ new Date().toLocaleDateString('zh-CN') }}
      </p>
    </div>

    <div class="mb-6 gap-3 grid grid-cols-3">
      <div
        v-for="stat in stats"
        :key="stat.label"
        class="p-3 text-center rounded-lg bg-white shadow-sm dark:bg-gray-800"
      >
        <div :class="stat.color" class="text-2xl font-bold mb-1">
          {{ stat.value }}
        </div>
        <div class="text-xs text-gray-500 dark:text-gray-400">
          {{ stat.label }}
        </div>
      </div>
    </div>

    <NCard title="快捷操作" size="small" class="mb-6">
      <div class="gap-3 grid grid-cols-4">
        <div
          v-for="action in quickActions"
          :key="action.label"
          class="flex flex-col items-center"
        >
          <div :class="action.color" class="mb-2 rounded-full flex h-12 w-12 items-center justify-center">
            <div :class="action.icon" class="text-xl text-white" />
          </div>
          <div class="text-xs text-gray-600 dark:text-gray-300">
            {{ action.label }}
          </div>
        </div>
      </div>
    </NCard>

    <NCard title="最近测试" size="small">
      <div class="space-y-3">
        <div class="py-2 border-b flex items-center justify-between dark:border-gray-700">
          <div>
            <div class="text-sm font-medium">
              2024软件技术4班 - 50米跑
            </div>
            <div class="text-xs text-gray-500">
              2024-03-15
            </div>
          </div>
          <div class="text-sm text-green-500">
            已完成
          </div>
        </div>
        <div class="py-2 border-b flex items-center justify-between dark:border-gray-700">
          <div>
            <div class="text-sm font-medium">
              2024软件技术4班 - 立定跳远
            </div>
            <div class="text-xs text-gray-500">
              2024-03-14
            </div>
          </div>
          <div class="text-sm text-orange-500">
            进行中
          </div>
        </div>
        <div class="py-2 flex items-center justify-between">
          <div>
            <div class="text-sm font-medium">
              2024软件技术4班 - 引体向上
            </div>
            <div class="text-xs text-gray-500">
              2024-03-13
            </div>
          </div>
          <div class="text-sm text-green-500">
            已完成
          </div>
        </div>
      </div>
    </NCard>
  </div>
</template>
