<script setup lang="ts">
import {
  NCard,
  NGrid,
  NGridItem,
  NSpace,
  NStatistic,
} from 'naive-ui'
import { onMounted, ref } from 'vue'
import { userApi } from '@/api'

const userCount = ref(0)
const loading = ref(false)

async function fetchStats() {
  loading.value = true
  try {
    const response = await userApi.list({ pageSize: 1 })
    if (response.code === 0 && response.data) {
      userCount.value = response.data.pagination.total
    }
  }
  catch (error) {
    console.error('Failed to fetch stats:', error)
  }
  finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchStats()
})
</script>

<template>
  <NSpace vertical size="large">
    <NGrid :cols="4" :x-gap="16" :y-gap="16">
      <NGridItem>
        <NCard :bordered="false">
          <NStatistic label="用户总数" :value="userCount">
            <template #prefix>
              <div class="i-carbon-user-multiple text-xl" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard :bordered="false">
          <NStatistic label="活跃用户" :value="0">
            <template #prefix>
              <div class="i-carbon-activity text-xl" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard :bordered="false">
          <NStatistic label="今日访问" :value="0">
            <template #prefix>
              <div class="i-carbon-view text-xl" />
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard :bordered="false">
          <NStatistic label="系统运行时间" :value="0">
            <template #prefix>
              <div class="i-carbon-time text-xl" />
            </template>
            <template #suffix>
              天
            </template>
          </NStatistic>
        </NCard>
      </NGridItem>
    </NGrid>

    <NGrid :cols="2" :x-gap="16" :y-gap="16">
      <NGridItem>
        <NCard title="最近活动" :bordered="false">
          <div class="empty-placeholder">
            暂无数据
          </div>
        </NCard>
      </NGridItem>
      <NGridItem>
        <NCard title="系统公告" :bordered="false">
          <div class="empty-placeholder">
            暂无公告
          </div>
        </NCard>
      </NGridItem>
    </NGrid>
  </NSpace>
</template>

<style scoped>
.empty-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--n-text-color-3);
}
</style>
