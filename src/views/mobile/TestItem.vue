<script setup lang="ts">
import type { TestItemResp } from '@/api'
import { NButton, NEmpty, NInput, NSpin } from 'naive-ui'
import { computed, onMounted, reactive, ref } from 'vue'
import { testItemApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'

const { message } = useNaiveUIHooks()

const loading = ref(false)
const loadingMore = ref(false)
const testItems = ref<TestItemResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 6
const statusFilter = ref<'all' | 'active' | 'inactive'>('all')

const filters = reactive({
  keyword: '',
})

const statusTabs = [
  { key: 'all', label: '全部项目' },
  { key: 'active', label: '启用中' },
  { key: 'inactive', label: '已停用' },
] as const

const hasMore = computed(() => testItems.value.length < total.value)
const helperText = computed(() => total.value ? `共找到 ${total.value} 个项目，当前已展示 ${testItems.value.length} 个。` : '在手机端快速查看项目状态、单位和分值区间。')

function resolveStatusValue() {
  if (statusFilter.value === 'all')
    return undefined

  return statusFilter.value === 'active'
}

function getScoreRange(item: TestItemResp) {
  if (item.minValue == null && item.maxValue == null)
    return '未设置'

  return `${item.minValue ?? '-'} - ${item.maxValue ?? '-'}`
}

async function fetchTestItems(options?: { append?: boolean }) {
  const append = options?.append ?? false

  if (append) {
    loadingMore.value = true
  }
  else {
    loading.value = true
  }

  try {
    const response = await testItemApi.list({
      page: page.value,
      pageSize,
      name: filters.keyword || undefined,
      isActive: resolveStatusValue(),
      sortBy: 'createdAt',
      order: 'desc',
    })

    if (response.code === 0 && response.data) {
      total.value = response.data.pagination.total
      testItems.value = append
        ? [...testItems.value, ...response.data.list]
        : response.data.list
      return
    }

    message.error(response.message || '测试项目加载失败')
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '测试项目加载失败')
  }
  finally {
    loading.value = false
    loadingMore.value = false
  }
}

async function refreshTestItems() {
  page.value = 1
  await fetchTestItems()
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value)
    return

  page.value += 1
  await fetchTestItems({ append: true })
}

onMounted(() => {
  refreshTestItems()
})
</script>

<template>
  <MobilePageShell
    badge="测试项目"
    title="项目配置"
    description="把测试项目的启停状态、单位和分值区间压缩进更适合移动端的内容卡片。"
    :helper="helperText"
  >
    <template #hero-extra>
      <div class="text-white px-4 py-3 rounded-[24px] bg-slate-900 shadow-[0_18px_46px_-24px_rgba(15,23,42,0.55)]">
        <div class="text-[11px] text-white/60 tracking-[0.16em] uppercase">
          项目总数
        </div>
        <div class="text-3xl leading-none font-semibold mt-2">
          {{ total }}
        </div>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" strong secondary @click="refreshTestItems">
        刷新列表
      </NButton>
    </template>

    <MobileSectionCard variant="soft" compact>
      <div class="flex gap-3 items-center">
        <NInput
          v-model:value="filters.keyword"
          clearable
          placeholder="搜索测试项目"
          round
          @keyup.enter="refreshTestItems"
        >
          <template #prefix>
            <div class="i-carbon-search text-slate-400" />
          </template>
        </NInput>
        <NButton type="primary" @click="refreshTestItems">
          查询
        </NButton>
      </div>
    </MobileSectionCard>

    <div class="px-1 pb-1 flex gap-2 overflow-x-auto">
      <button
        v-for="tab in statusTabs"
        :key="tab.key"
        type="button"
        class="text-sm font-medium px-4 py-2 rounded-full shrink-0 transition-colors"
        :class="statusFilter === tab.key ? 'bg-slate-900 text-white shadow-[0_16px_32px_-20px_rgba(15,23,42,0.45)]' : 'bg-white/82 text-slate-500'"
        @click="statusFilter = tab.key; refreshTestItems()"
      >
        {{ tab.label }}
      </button>
    </div>

    <MobileSectionCard title="项目列表" description="保留一眼可读的状态、单位和分值范围信息。">
      <NSpin :show="loading">
        <div v-if="testItems.length" class="space-y-3">
          <article
            v-for="item in testItems"
            :key="item.id"
            class="px-4 py-4 rounded-[24px] bg-slate-50/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]"
          >
            <div class="flex gap-3 items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex gap-2 items-center">
                  <h3 class="text-base text-slate-900 font-semibold truncate">
                    {{ item.name }}
                  </h3>
                  <span
                    class="text-[11px] px-2 py-0.5 rounded-full"
                    :class="item.isActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'"
                  >
                    {{ item.isActive ? '启用中' : '已停用' }}
                  </span>
                </div>
                <p class="text-sm text-slate-600 leading-6 mt-2">
                  {{ item.description || '暂无项目说明' }}
                </p>
              </div>
            </div>

            <div class="text-[13px] text-slate-500 mt-4 gap-3 grid grid-cols-2">
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  计量单位
                </div>
                <div class="text-slate-700 mt-1">
                  {{ item.unit || '未设置' }}
                </div>
              </div>
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  分值区间
                </div>
                <div class="text-slate-700 mt-1">
                  {{ getScoreRange(item) }}
                </div>
              </div>
            </div>
          </article>
        </div>

        <NEmpty v-else description="暂无测试项目" class="py-6" />

        <div v-if="hasMore" class="mt-4">
          <NButton secondary block :loading="loadingMore" @click="loadMore">
            加载更多
          </NButton>
        </div>
      </NSpin>
    </MobileSectionCard>
  </MobilePageShell>
</template>
