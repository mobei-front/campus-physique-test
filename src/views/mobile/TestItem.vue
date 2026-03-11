<script setup lang="ts">
import { NButton, NCard, NEmpty, NTag } from 'naive-ui'

const testItems = [
  { id: 1, name: '50米跑', category: '速度', unit: '秒', status: 'active' },
  { id: 2, name: '立定跳远', category: '力量', unit: '米', status: 'active' },
  { id: 3, name: '引体向上', category: '力量', unit: '个', status: 'active' },
  { id: 4, name: '1000米跑', category: '耐力', unit: '分秒', status: 'inactive' },
]
</script>

<template>
  <div class="p-4">
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl text-gray-800 font-bold dark:text-white">
        测试项目
      </h1>
      <NButton size="small">
        添加项目
      </NButton>
    </div>

    <div class="space-y-3">
      <NCard
        v-for="item in testItems"
        :key="item.id"
        size="small"
        class="mb-3"
      >
        <div class="mb-2 flex items-center justify-between">
          <div class="font-medium">
            {{ item.name }}
          </div>
          <NTag
            :type="item.status === 'active' ? 'success' : 'default'"
            size="small"
          >
            {{ item.status === 'active' ? '启用' : '停用' }}
          </NTag>
        </div>
        <div class="text-sm text-gray-500">
          类别：{{ item.category }} | 单位：{{ item.unit }}
        </div>
      </NCard>

      <NEmpty v-if="testItems.length === 0" description="暂无测试项目" />
    </div>
  </div>
</template>
