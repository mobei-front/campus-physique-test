<script setup lang="ts">
import type { TermResp } from '@/api'
import { NButton, NEmpty, NInput, NSpin } from 'naive-ui'
import { computed, onMounted, reactive, ref } from 'vue'
import { termApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'

const { message } = useNaiveUIHooks()

const loading = ref(false)
const loadingMore = ref(false)
const currentTerm = ref<TermResp | null>(null)
const terms = ref<TermResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 6

const filters = reactive({
  keyword: '',
})

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const hasMore = computed(() => terms.value.length < total.value)
const helperText = computed(() => currentTerm.value ? `当前学期为 ${currentTerm.value.name}。` : '查看当前学期状态，并浏览历史学期安排。')

const currentTermProgress = computed(() => {
  if (!currentTerm.value)
    return 0

  const start = new Date(currentTerm.value.startDate).getTime()
  const end = new Date(currentTerm.value.endDate).getTime()
  const now = Date.now()

  if (now <= start)
    return 0
  if (now >= end)
    return 100

  return Math.round(((now - start) / (end - start)) * 100)
})

function formatTermRange(term: TermResp) {
  return `${dateFormatter.format(new Date(term.startDate))} - ${dateFormatter.format(new Date(term.endDate))}`
}

function resolveTermState(term: TermResp) {
  if (currentTerm.value?.id === term.id) {
    return {
      label: '当前学期',
      tone: 'bg-emerald-50 text-emerald-700',
    }
  }

  if (term.status === 1) {
    return {
      label: '已启用',
      tone: 'bg-sky-50 text-sky-600',
    }
  }

  return {
    label: '已停用',
    tone: 'bg-slate-100 text-slate-500',
  }
}

function resolveScheduleHint(term: TermResp) {
  const now = Date.now()
  const start = new Date(term.startDate).getTime()
  const end = new Date(term.endDate).getTime()

  if (now < start)
    return '尚未开始'
  if (now > end)
    return '已结束'
  return '进行中'
}

async function fetchCurrentTerm() {
  try {
    const response = await termApi.getCurrent()
    if (response.code === 0 && response.data) {
      currentTerm.value = response.data
    }
  }
  catch {
    currentTerm.value = null
  }
}

async function fetchTerms(options?: { append?: boolean }) {
  const append = options?.append ?? false

  if (append) {
    loadingMore.value = true
  }
  else {
    loading.value = true
  }

  try {
    const response = await termApi.list({
      page: page.value,
      pageSize,
      name: filters.keyword || undefined,
      sortBy: 'startDate',
      order: 'desc',
    })

    if (response.code === 0 && response.data) {
      total.value = response.data.pagination.total
      terms.value = append
        ? [...terms.value, ...response.data.list]
        : response.data.list
      return
    }

    message.error(response.message || '学期数据加载失败')
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '学期数据加载失败')
  }
  finally {
    loading.value = false
    loadingMore.value = false
  }
}

async function refreshTerms() {
  page.value = 1
  await Promise.all([fetchCurrentTerm(), fetchTerms()])
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value)
    return

  page.value += 1
  await fetchTerms({ append: true })
}

onMounted(() => {
  refreshTerms()
})
</script>

<template>
  <MobilePageShell
    badge="学期管理"
    title="学期安排"
    description="在手机端先突出当前学期，再补充历史学期列表，减少扫描成本。"
    :helper="helperText"
  >
    <template #hero-extra>
      <div class="text-white px-4 py-3 rounded-[24px] bg-slate-900 shadow-[0_18px_46px_-24px_rgba(15,23,42,0.55)]">
        <div class="text-[11px] text-white/60 tracking-[0.16em] uppercase">
          学期总数
        </div>
        <div class="text-3xl leading-none font-semibold mt-2">
          {{ total }}
        </div>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" strong secondary @click="refreshTerms">
        刷新列表
      </NButton>
    </template>

    <MobileSectionCard v-if="currentTerm" title="当前学期" description="突出当前学期的时间范围和进度。" variant="accent">
      <div class="p-4 rounded-[24px] bg-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]">
        <div class="flex gap-3 items-start justify-between">
          <div class="flex-1 min-w-0">
            <h3 class="text-lg text-slate-900 font-semibold">
              {{ currentTerm.name }}
            </h3>
            <p class="text-sm text-slate-600 mt-2">
              {{ formatTermRange(currentTerm) }}
            </p>
          </div>
          <span class="text-xs text-emerald-700 px-3 py-1 rounded-full bg-emerald-50">
            {{ currentTermProgress }}%
          </span>
        </div>

        <div class="mt-4 rounded-full bg-emerald-100 h-2 overflow-hidden">
          <div class="rounded-full bg-primary-600 h-full transition-all" :style="{ width: `${currentTermProgress}%` }" />
        </div>
      </div>
    </MobileSectionCard>

    <MobileSectionCard variant="soft" compact>
      <div class="flex gap-3 items-center">
        <NInput
          v-model:value="filters.keyword"
          clearable
          placeholder="搜索学期名称"
          round
          @keyup.enter="refreshTerms"
        >
          <template #prefix>
            <div class="i-carbon-search text-slate-400" />
          </template>
        </NInput>
        <NButton type="primary" @click="refreshTerms">
          查询
        </NButton>
      </div>
    </MobileSectionCard>

    <MobileSectionCard title="学期列表" description="按照开始日期倒序显示历史与当前学期。">
      <NSpin :show="loading">
        <div v-if="terms.length" class="space-y-3">
          <article
            v-for="term in terms"
            :key="term.id"
            class="px-4 py-4 rounded-[24px] bg-slate-50/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]"
          >
            <div class="flex gap-3 items-start justify-between">
              <div class="flex-1 min-w-0">
                <h3 class="text-base text-slate-900 font-semibold truncate">
                  {{ term.name }}
                </h3>
                <p class="text-sm text-slate-600 mt-2">
                  {{ formatTermRange(term) }}
                </p>
              </div>
              <span class="text-[11px] px-2 py-0.5 rounded-full" :class="resolveTermState(term).tone">
                {{ resolveTermState(term).label }}
              </span>
            </div>

            <div class="text-[13px] text-slate-500 mt-4 px-3 py-2 rounded-2xl bg-white/75">
              <div class="text-[11px] text-slate-400">
                当前状态
              </div>
              <div class="text-slate-700 mt-1">
                {{ resolveScheduleHint(term) }}
              </div>
            </div>
          </article>
        </div>

        <NEmpty v-else description="暂无学期数据" class="py-6" />

        <div v-if="hasMore" class="mt-4">
          <NButton secondary block :loading="loadingMore" @click="loadMore">
            加载更多
          </NButton>
        </div>
      </NSpin>
    </MobileSectionCard>
  </MobilePageShell>
</template>
