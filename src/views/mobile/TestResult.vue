<script setup lang="ts">
import { NCard, NEmpty, NInput } from 'naive-ui'
import { ref } from 'vue'

const searchValue = ref('')

const results = [
  { id: 1, student: '张三', class: '高一(1)班', test: '50米跑', score: '7.2秒', date: '2024-03-15' },
  { id: 2, student: '李四', class: '高一(1)班', test: '立定跳远', score: '2.1米', date: '2024-03-14' },
  { id: 3, student: '王五', class: '高一(2)班', test: '引体向上', score: '12个', date: '2024-03-13' },
]
</script>

<template>
  <div class="p-4">
    <div class="mb-4">
      <h1 class="text-xl text-gray-800 font-bold mb-3 dark:text-white">
        测试成绩
      </h1>
      <NInput
        v-model:value="searchValue"
        placeholder="搜索学生姓名或班级"
        size="small"
        clearable
      >
        <template #prefix>
          <div class="i-carbon-search" />
        </template>
      </NInput>
    </div>

    <div class="space-y-3">
      <NCard
        v-for="result in results"
        :key="result.id"
        size="small"
        class="mb-3"
      >
        <div class="mb-2 flex items-center justify-between">
          <div class="font-medium">
            {{ result.student }}
          </div>
          <div class="text-blue-500 font-bold">
            {{ result.score }}
          </div>
        </div>
        <div class="text-sm text-gray-500 mb-1">
          {{ result.class }} - {{ result.test }}
        </div>
        <div class="text-xs text-gray-400">
          {{ result.date }}
        </div>
      </NCard>

      <NEmpty v-if="results.length === 0" description="暂无测试成绩" />
    </div>
  </div>
</template>
