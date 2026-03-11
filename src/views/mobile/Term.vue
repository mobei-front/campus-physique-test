<script setup lang="ts">
import { NButton, NCard, NEmpty } from 'naive-ui'

const terms = [
  { id: 1, name: '2024年春季学期', status: '进行中', startDate: '2024-03-01', endDate: '2024-07-15' },
  { id: 2, name: '2023年秋季学期', status: '已结束', startDate: '2023-09-01', endDate: '2024-01-20' },
]
</script>

<template>
  <div class="p-4">
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl text-gray-800 font-bold dark:text-white">
        学期管理
      </h1>
      <NButton size="small">
        添加学期
      </NButton>
    </div>

    <div class="space-y-3">
      <NCard
        v-for="term in terms"
        :key="term.id"
        size="small"
        class="mb-3"
      >
        <div class="mb-2 flex items-center justify-between">
          <div class="font-medium">
            {{ term.name }}
          </div>
          <div
            :class="term.status === '进行中' ? 'text-green-500' : 'text-gray-400'"
            class="text-sm"
          >
            {{ term.status }}
          </div>
        </div>
        <div class="text-xs text-gray-500">
          {{ term.startDate }} 至 {{ term.endDate }}
        </div>
      </NCard>

      <NEmpty v-if="terms.length === 0" description="暂无学期数据" />
    </div>
  </div>
</template>
