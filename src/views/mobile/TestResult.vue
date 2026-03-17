<script setup lang="ts">
import type { SelectOption } from 'naive-ui'
import type { TestResultResp } from '@/api'
import {
  NButton,
  NDrawer,
  NDrawerContent,
  NEmpty,
  NInput,
  NSelect,
  NSpin,
} from 'naive-ui'
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { classApi, termApi, testItemApi, testResultApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useUserStore } from '@/stores'

const route = useRoute()
const router = useRouter()
const { message } = useNaiveUIHooks()
const userStore = useUserStore()

const loading = ref(false)
const loadingMore = ref(false)
const showFilters = ref(false)
const results = ref<TestResultResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 8

const classOptions = ref<SelectOption[]>([])
const termOptions = ref<SelectOption[]>([])
const testItemOptions = ref<SelectOption[]>([])

const filters = reactive({
  keyword: '',
  classId: '',
  termId: '',
  testItemId: '',
})

const compactDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
})

const activeFilterCount = computed(() => {
  return [filters.keyword, filters.classId, filters.termId, filters.testItemId].filter(Boolean).length
})
const isStudent = computed(() => userStore.userRole === 'student')

const hasMore = computed(() => results.value.length < total.value)
const selectedClassLabel = computed(() => {
  return classOptions.value.find(item => item.value === filters.classId)?.label || '全部班级'
})
const selectedTermLabel = computed(() => {
  return termOptions.value.find(item => item.value === filters.termId)?.label || '全部学期'
})
const selectedTestItemLabel = computed(() => {
  return testItemOptions.value.find(item => item.value === filters.testItemId)?.label || '全部项目'
})
const emptyDescription = computed(() => {
  if (activeFilterCount.value > 0) {
    return '没有找到符合当前筛选条件的成绩记录。'
  }

  return isStudent.value ? '你当前还没有可展示的成绩记录。' : '当前范围内还没有录入成绩记录。'
})

const selectedFilterLabels = computed(() => {
  const labels: string[] = []

  if (filters.keyword)
    labels.push(`关键词：${filters.keyword}`)

  const classLabel = classOptions.value.find(item => item.value === filters.classId)?.label
  if (classLabel)
    labels.push(`班级：${classLabel}`)

  const termLabel = termOptions.value.find(item => item.value === filters.termId)?.label
  if (termLabel)
    labels.push(`学期：${termLabel}`)

  const testItemLabel = testItemOptions.value.find(item => item.value === filters.testItemId)?.label
  if (testItemLabel)
    labels.push(`项目：${testItemLabel}`)

  return labels
})

const helperText = computed(() => {
  if (!total.value)
    return isStudent.value ? '这里会展示你自己的体测成绩记录。' : '可按学生姓名、班级、学期和测试项目快速缩小检索范围。'

  return `${selectedTermLabel.value} · ${selectedClassLabel.value}，共匹配 ${total.value} 条成绩记录，当前已加载 ${results.value.length} 条。`
})

function formatTestDate(value: string) {
  return compactDateFormatter.format(new Date(value))
}

function sortResultsByDate(list: TestResultResp[]) {
  // 这里保持对当前 TS 目标的兼容，避免直接使用 toSorted。
  // eslint-disable-next-line e18e/prefer-array-to-sorted
  return [...list].sort((left, right) => {
    return new Date(right.testDate).getTime() - new Date(left.testDate).getTime()
  })
}

function resolveQueryClassId() {
  return typeof route.query.classId === 'string' ? route.query.classId : ''
}

async function syncClassQuery() {
  const currentClassId = resolveQueryClassId()
  if (currentClassId === filters.classId) {
    return false
  }

  const nextQuery = { ...route.query }
  if (filters.classId) {
    nextQuery.classId = filters.classId
  }
  else {
    delete nextQuery.classId
  }

  await router.replace({ query: nextQuery })
  return true
}

async function loadOptions() {
  if (isStudent.value) {
    classOptions.value = []
    termOptions.value = []
    testItemOptions.value = []
    return
  }

  const [classResult, termResult, testItemResult] = await Promise.allSettled([
    classApi.getOptions(),
    termApi.getOptions(),
    testItemApi.getOptions(),
  ])

  if (classResult.status === 'fulfilled' && classResult.value.code === 0) {
    classOptions.value = classResult.value.data.map(item => ({ label: item.label, value: item.value }))
  }

  if (termResult.status === 'fulfilled' && termResult.value.code === 0) {
    termOptions.value = termResult.value.data.map(item => ({ label: item.name, value: item.id }))
  }

  if (testItemResult.status === 'fulfilled' && testItemResult.value.code === 0) {
    testItemOptions.value = testItemResult.value.data.map(item => ({ label: item.label, value: item.value }))
  }
}

async function fetchResults(options?: { append?: boolean }) {
  const append = options?.append ?? false

  if (append) {
    loadingMore.value = true
  }
  else {
    loading.value = true
  }

  try {
    const response = await testResultApi.list({
      page: page.value,
      pageSize,
      studentName: isStudent.value ? undefined : filters.keyword || undefined,
      classId: filters.classId || undefined,
      termId: filters.termId || undefined,
      testItemId: filters.testItemId || undefined,
    })

    if (response.code === 0 && response.data) {
      total.value = response.data.pagination.total
      results.value = append
        ? sortResultsByDate([...results.value, ...response.data.list])
        : sortResultsByDate(response.data.list)
      return
    }

    message.error(response.message || '成绩加载失败')
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '成绩加载失败')
  }
  finally {
    loading.value = false
    loadingMore.value = false
  }
}

async function refreshResults() {
  page.value = 1
  await fetchResults()
}

async function applyFilters() {
  showFilters.value = false
  const queryUpdated = await syncClassQuery()
  if (queryUpdated) {
    return
  }
  await refreshResults()
}

async function resetFilters() {
  filters.keyword = ''
  filters.classId = ''
  filters.termId = ''
  filters.testItemId = ''
  showFilters.value = false
  const queryUpdated = await syncClassQuery()
  if (queryUpdated) {
    return
  }
  await refreshResults()
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value)
    return

  page.value += 1
  await fetchResults({ append: true })
}

watch(
  resolveQueryClassId,
  (value) => {
    if (value !== filters.classId) {
      filters.classId = value
      refreshResults()
    }
  },
)

onMounted(async () => {
  await loadOptions()
  filters.classId = resolveQueryClassId()

  await refreshResults()
})
</script>

<template>
  <MobilePageShell
    badge="成绩检索"
    title="测试成绩"
    description="把搜索、筛选和结果浏览组合成适合单手操作的移动端列表，方便在班级现场快速确认成绩。"
    :helper="helperText"
  >
    <template #hero-extra>
      <div class="text-white px-4 py-3 rounded-[24px] bg-slate-900 shadow-[0_18px_46px_-24px_rgba(15,23,42,0.55)]">
        <div class="text-[11px] text-white/60 tracking-[0.16em] uppercase">
          结果总数
        </div>
        <div class="text-3xl leading-none font-semibold mt-2">
          {{ total }}
        </div>
        <div class="text-[11px] text-white/70 leading-5 mt-2">
          {{ selectedClassLabel }} · {{ selectedTermLabel }}
        </div>
      </div>
    </template>

    <template #actions>
      <NButton v-if="!isStudent" type="primary" strong secondary @click="showFilters = true">
        筛选
        <span v-if="activeFilterCount" class="text-xs ml-1 opacity-75">
          {{ activeFilterCount }}
        </span>
      </NButton>
      <NButton tertiary @click="refreshResults">
        刷新
      </NButton>
    </template>

    <MobileSectionCard v-if="!isStudent" variant="soft" compact>
      <div class="flex gap-3 items-center">
        <NInput
          v-model:value="filters.keyword"
          clearable
          placeholder="搜索学生姓名"
          round
          @keyup.enter="refreshResults"
        >
          <template #prefix>
            <div class="i-carbon-search text-slate-400" />
          </template>
        </NInput>
        <NButton type="primary" @click="refreshResults">
          查询
        </NButton>
      </div>
    </MobileSectionCard>

    <div v-if="!isStudent && selectedFilterLabels.length" class="px-1 flex flex-wrap gap-2">
      <span
        v-for="label in selectedFilterLabels"
        :key="label"
        class="text-xs text-slate-500 px-3 py-1.5 rounded-full bg-white/88 inline-flex shadow-[0_14px_32px_-24px_rgba(15,23,42,0.3)] items-center"
      >
        {{ label }}
      </span>
    </div>

    <div v-if="!isStudent" class="px-1 flex flex-wrap gap-2">
      <span class="text-xs text-slate-500 px-3 py-1.5 rounded-full bg-white/88 inline-flex shadow-[0_14px_32px_-24px_rgba(15,23,42,0.3)] items-center">
        当前班级：{{ selectedClassLabel }}
      </span>
      <span class="text-xs text-slate-500 px-3 py-1.5 rounded-full bg-white/88 inline-flex shadow-[0_14px_32px_-24px_rgba(15,23,42,0.3)] items-center">
        当前学期：{{ selectedTermLabel }}
      </span>
      <span class="text-xs text-slate-500 px-3 py-1.5 rounded-full bg-white/88 inline-flex shadow-[0_14px_32px_-24px_rgba(15,23,42,0.3)] items-center">
        测试项目：{{ selectedTestItemLabel }}
      </span>
    </div>

    <MobileSectionCard title="成绩列表" description="默认按测试日期由近到远展示，适合移动端连续浏览。">
      <NSpin :show="loading">
        <div v-if="results.length" class="space-y-3">
          <article
            v-for="result in results"
            :key="result.id"
            class="px-4 py-4 rounded-[24px] bg-slate-50/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]"
          >
            <div class="flex gap-3 items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex gap-2 items-center">
                  <h3 class="text-base text-slate-900 font-semibold truncate">
                    {{ result.studentName }}
                  </h3>
                  <span class="text-[11px] text-slate-500 px-2 py-0.5 rounded-full bg-white">
                    {{ result.gender || '未标注' }}
                  </span>
                </div>
                <p class="text-sm text-slate-600 mt-2">
                  {{ result.className }}
                </p>
              </div>
              <div class="px-3 py-2 text-right rounded-[22px] bg-white shadow-[0_16px_34px_-24px_rgba(15,23,42,0.3)]">
                <div class="text-xl text-primary-700 font-semibold">
                  {{ result.scoreValue }}
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ result.unit }}
                </div>
              </div>
            </div>

            <div class="text-[13px] text-slate-500 mt-4 gap-3 grid grid-cols-2">
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  测试项目
                </div>
                <div class="text-slate-700 mt-1">
                  {{ result.testItemName }}
                </div>
              </div>
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  所属学期
                </div>
                <div class="text-slate-700 mt-1">
                  {{ result.termName }}
                </div>
              </div>
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  测试日期
                </div>
                <div class="text-slate-700 mt-1">
                  {{ formatTestDate(result.testDate) }}
                </div>
              </div>
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  录入人员
                </div>
                <div class="text-slate-700 mt-1 truncate">
                  {{ result.testerName || '系统录入' }}
                </div>
              </div>
            </div>
          </article>
        </div>

        <NEmpty v-else :description="emptyDescription" class="py-6" />

        <div v-if="hasMore" class="mt-4">
          <NButton secondary block :loading="loadingMore" @click="loadMore">
            加载更多
          </NButton>
        </div>
      </NSpin>
    </MobileSectionCard>

    <NDrawer v-if="!isStudent" v-model:show="showFilters" placement="bottom" :height="420">
      <NDrawerContent title="筛选成绩" closable>
        <div class="pb-4 space-y-4">
          <p class="text-sm text-slate-500 leading-6 m-0">
            先缩小班级、学期和项目范围，再浏览结果会更高效。
          </p>

          <NInput
            v-model:value="filters.keyword"
            clearable
            placeholder="输入学生姓名关键词"
          />

          <NSelect
            v-model:value="filters.classId"
            clearable
            :options="classOptions"
            placeholder="选择班级"
          />

          <NSelect
            v-model:value="filters.termId"
            clearable
            :options="termOptions"
            placeholder="选择学期"
          />

          <NSelect
            v-model:value="filters.testItemId"
            clearable
            :options="testItemOptions"
            placeholder="选择测试项目"
          />

          <div class="pt-2 gap-3 grid grid-cols-2">
            <NButton block @click="resetFilters">
              重置
            </NButton>
            <NButton block type="primary" @click="applyFilters">
              应用筛选
            </NButton>
          </div>
        </div>
      </NDrawerContent>
    </NDrawer>
  </MobilePageShell>
</template>
