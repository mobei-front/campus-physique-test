<script setup lang="ts">
import type { TermResp, TestResultResp } from '@/api'
import { NButton, NEmpty, NSpin } from 'naive-ui'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { classApi, studentApi, termApi, testItemApi, testResultApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useUserStore } from '@/stores'

const router = useRouter()
const userStore = useUserStore()
const { message } = useNaiveUIHooks()

const loading = ref(false)
const classTotal = ref(0)
const testItemTotal = ref(0)
const resultTotal = ref(0)
const currentTerm = ref<TermResp | null>(null)
const recentResults = ref<TestResultResp[]>([])
const studentClassName = ref('')
const isStudent = computed(() => userStore.userRole === 'student')

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'numeric',
  day: 'numeric',
  weekday: 'long',
})

const compactDateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: '2-digit',
  day: '2-digit',
})

const greeting = computed(() => {
  const hour = new Date().getHours()

  if (hour < 12)
    return '上午好'
  if (hour < 18)
    return '下午好'
  return '晚上好'
})

const dashboardStats = computed(() => {
  if (isStudent.value) {
    return [
      {
        label: '当前班级',
        value: studentClassName.value || '--',
        icon: 'i-carbon-group',
        tone: 'bg-sky-50 text-sky-600',
      },
      {
        label: '已录成绩',
        value: resultTotal.value,
        icon: 'i-carbon-document',
        tone: 'bg-emerald-50 text-emerald-700',
      },
      {
        label: '测试项目',
        value: testItemTotal.value,
        icon: 'i-carbon-task',
        tone: 'bg-violet-50 text-violet-600',
      },
      {
        label: '当前学期',
        value: currentTerm.value ? '进行中' : '--',
        icon: 'i-carbon-calendar',
        tone: 'bg-amber-50 text-amber-600',
      },
    ]
  }

  return [
    {
      label: '班级总数',
      value: classTotal.value,
      icon: 'i-carbon-group',
      tone: 'bg-sky-50 text-sky-600',
    },
    {
      label: '测试项目',
      value: testItemTotal.value,
      icon: 'i-carbon-task',
      tone: 'bg-violet-50 text-violet-600',
    },
    {
      label: '成绩记录',
      value: resultTotal.value,
      icon: 'i-carbon-document',
      tone: 'bg-emerald-50 text-emerald-700',
    },
    {
      label: '当前学期',
      value: currentTerm.value ? '进行中' : '--',
      icon: 'i-carbon-calendar',
      tone: 'bg-amber-50 text-amber-600',
    },
  ]
})

const quickActions = computed(() => {
  if (isStudent.value) {
    return [
      {
        label: '查看成绩',
        description: '进入个人成绩列表',
        icon: 'i-carbon-document',
        path: '/mobile/test-results',
        tone: 'from-sky-500 to-cyan-400',
      },
      {
        label: '个人档案',
        description: '查看身份码与学籍信息',
        icon: 'i-carbon-user',
        path: '/mobile/profile',
        tone: 'from-emerald-500 to-lime-400',
      },
    ]
  }

  return [
    {
      label: '查看成绩',
      description: '进入移动成绩检索',
      icon: 'i-carbon-document',
      path: '/mobile/test-results',
      tone: 'from-sky-500 to-cyan-400',
    },
    {
      label: '班级管理',
      description: '快速筛选班级数据',
      icon: 'i-carbon-group',
      path: '/mobile/class',
      tone: 'from-emerald-500 to-lime-400',
    },
    {
      label: '测试项目',
      description: '检查项目启停状态',
      icon: 'i-carbon-task',
      path: '/mobile/test-items',
      tone: 'from-violet-500 to-fuchsia-400',
    },
    {
      label: '学期管理',
      description: '查看当前学期安排',
      icon: 'i-carbon-calendar',
      path: '/mobile/term',
      tone: 'from-orange-500 to-amber-400',
    },
  ]
})

const currentTermLabel = computed(() => {
  if (!currentTerm.value)
    return '聚焦本学期的核心数据和高频操作。'

  return `${currentTerm.value.name} · ${compactDateFormatter.format(new Date(currentTerm.value.startDate))} - ${compactDateFormatter.format(new Date(currentTerm.value.endDate))}`
})

function formatTestDate(value: string) {
  return compactDateFormatter.format(new Date(value))
}

async function fetchDashboard() {
  loading.value = true

  if (isStudent.value) {
    const [termResult, itemResult, testResult, studentResult] = await Promise.allSettled([
      termApi.getCurrent(),
      testItemApi.list({ page: 1, pageSize: 1 }),
      testResultApi.list({ page: 1, pageSize: 4, sortBy: 'testDate', order: 'desc' }),
      studentApi.me(),
    ])

    let successCount = 0

    if (termResult.status === 'fulfilled' && termResult.value.code === 0) {
      currentTerm.value = termResult.value.data
      successCount += 1
    }

    if (itemResult.status === 'fulfilled' && itemResult.value.code === 0 && itemResult.value.data) {
      testItemTotal.value = itemResult.value.data.pagination.total
      successCount += 1
    }

    if (testResult.status === 'fulfilled' && testResult.value.code === 0 && testResult.value.data) {
      recentResults.value = testResult.value.data.list
      resultTotal.value = testResult.value.data.pagination.total
      successCount += 1
    }

    if (studentResult.status === 'fulfilled' && studentResult.value.code === 0 && studentResult.value.data) {
      studentClassName.value = studentResult.value.data.className
      successCount += 1
    }

    if (successCount === 0) {
      message.error('获取学生概览失败，请稍后重试')
    }
  }
  else {
    const [termResult, classResult, itemResult, testResult] = await Promise.allSettled([
      termApi.getCurrent(),
      classApi.list({ page: 1, pageSize: 1 }),
      testItemApi.list({ page: 1, pageSize: 1 }),
      testResultApi.list({ page: 1, pageSize: 4, sortBy: 'testDate', order: 'desc' }),
    ])

    let successCount = 0

    if (termResult.status === 'fulfilled' && termResult.value.code === 0) {
      currentTerm.value = termResult.value.data
      successCount += 1
    }
    if (classResult.status === 'fulfilled' && classResult.value.code === 0 && classResult.value.data) {
      classTotal.value = classResult.value.data.pagination.total
      successCount += 1
    }
    if (itemResult.status === 'fulfilled' && itemResult.value.code === 0 && itemResult.value.data) {
      testItemTotal.value = itemResult.value.data.pagination.total
      successCount += 1
    }
    if (testResult.status === 'fulfilled' && testResult.value.code === 0 && testResult.value.data) {
      recentResults.value = testResult.value.data.list
      resultTotal.value = testResult.value.data.pagination.total
      successCount += 1
    }

    if (successCount === 0) {
      message.error('获取后台概览失败，请稍后重试')
    }
  }

  loading.value = false
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <MobilePageShell
    badge="移动工作台"
    :title="`${greeting}，${userStore.displayName || (isStudent ? '同学' : '老师')}`"
    :description="isStudent ? '围绕个人体测档案、成绩与身份码组织移动端首页。' : '把班级、项目、成绩和当前学期的关键状态收拢到一屏，方便手机端快速处理。'"
    :helper="currentTermLabel"
  >
    <template #hero-extra>
      <div class="text-white px-4 py-3 rounded-[24px] bg-slate-900 shadow-[0_18px_46px_-24px_rgba(15,23,42,0.55)]">
        <div class="text-[11px] text-white/60 tracking-[0.16em] uppercase">
          今日概览
        </div>
        <div class="text-2xl font-semibold mt-2">
          {{ dateFormatter.format(new Date()) }}
        </div>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" strong secondary @click="fetchDashboard">
        刷新概览
      </NButton>
      <NButton tertiary @click="router.push(isStudent ? '/mobile/profile' : '/mobile/test-results')">
        {{ isStudent ? '个人档案' : '查看成绩' }}
      </NButton>
    </template>

    <div class="gap-3 grid grid-cols-2">
      <div
        v-for="stat in dashboardStats"
        :key="stat.label"
        class="p-4 border border-white/70 rounded-[26px] bg-white/84 shadow-[0_20px_56px_-36px_rgba(15,23,42,0.36)] overflow-hidden backdrop-blur-xl"
      >
        <div class="flex gap-3 items-start justify-between">
          <div>
            <p class="text-xs text-slate-500">
              {{ stat.label }}
            </p>
            <p class="text-[24px] text-slate-900 leading-none font-semibold mt-3 break-all">
              {{ stat.value }}
            </p>
          </div>
          <div class="rounded-2xl flex h-11 w-11 items-center justify-center" :class="stat.tone">
            <div :class="stat.icon" class="text-xl" />
          </div>
        </div>
      </div>
    </div>

    <MobileSectionCard title="高频操作" description="根据当前角色展示更贴近实际使用场景的入口。">
      <div class="gap-3 grid grid-cols-2">
        <button
          v-for="action in quickActions"
          :key="action.label"
          type="button"
          class="group text-white px-4 py-4 text-left rounded-[24px] shadow-[0_22px_60px_-34px_rgba(15,23,42,0.45)] transition-transform relative overflow-hidden active:scale-[0.98]"
          :class="`bg-gradient-to-br ${action.tone}`"
          @click="router.push(action.path)"
        >
          <div class="bg-[radial-gradient(circle_at_top_right,_rgba(255,255,255,0.32),_transparent_42%)] pointer-events-none inset-0 absolute" />
          <div class="flex gap-3 items-start justify-between relative">
            <div>
              <div class="text-sm font-semibold">
                {{ action.label }}
              </div>
              <div class="text-xs text-white/82 leading-5 mt-2">
                {{ action.description }}
              </div>
            </div>
            <div :class="action.icon" class="text-xl text-white/85" />
          </div>
        </button>
      </div>
    </MobileSectionCard>

    <MobileSectionCard :title="isStudent ? '最近成绩' : '最近测试'" :description="isStudent ? '这里只展示你自己的最近成绩。' : '默认展示最近录入的 4 条成绩记录。'">
      <NSpin :show="loading">
        <div v-if="recentResults.length" class="space-y-3">
          <button
            v-for="result in recentResults"
            :key="result.id"
            type="button"
            class="px-4 py-4 text-left rounded-[24px] bg-slate-50/85 w-full transition-colors hover:bg-slate-100/90"
            @click="router.push('/mobile/test-results')"
          >
            <div class="flex gap-3 items-start justify-between">
              <div class="flex-1 min-w-0">
                <div class="flex gap-2 items-center">
                  <span class="text-sm text-slate-900 font-semibold truncate">
                    {{ result.studentName }}
                  </span>
                  <span class="text-[11px] text-slate-500 px-2 py-0.5 rounded-full bg-white">
                    {{ result.gender || '未标注' }}
                  </span>
                </div>
                <p class="text-sm text-slate-600 mt-2">
                  {{ result.className }}
                </p>
                <p class="text-xs text-slate-400 mt-1">
                  {{ result.testItemName }} · {{ formatTestDate(result.testDate) }}
                </p>
              </div>
              <div class="px-3 py-2 text-right rounded-[20px] bg-white shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                <div class="text-lg text-primary-700 font-semibold">
                  {{ result.scoreValue }}
                </div>
                <div class="text-[11px] text-slate-400">
                  {{ result.unit }}
                </div>
              </div>
            </div>
          </button>
        </div>

        <NEmpty v-else description="暂无最近成绩记录" class="py-6" />
      </NSpin>
    </MobileSectionCard>
  </MobilePageShell>
</template>
