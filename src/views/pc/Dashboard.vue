<script setup lang="ts">
import type { TermResp } from '@/api'
import { NButton, NEmpty, NSpin } from 'naive-ui'
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { classApi, termApi, testItemApi, testResultApi, userApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'

const router = useRouter()
const { message } = useNaiveUIHooks()

const loading = ref(false)
const userCount = ref(0)
const classTotal = ref(0)
const testItemTotal = ref(0)
const resultTotal = ref(0)
const currentTerm = ref<TermResp | null>(null)

const numberFormatter = new Intl.NumberFormat('zh-CN')
const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  month: 'long',
  day: 'numeric',
  weekday: 'long',
})

const quickActions = [
  {
    title: '学期编排',
    description: '先确认学期起止时间，再衔接班级与成绩归属。',
    icon: 'i-carbon-calendar',
    path: '/pc/term',
  },
  {
    title: '班级联动',
    description: '从班级视角进入成绩检索，减少重复筛选。',
    icon: 'i-carbon-group',
    path: '/pc/class',
  },
  {
    title: '项目维护',
    description: '快速检查测试项目名称、单位与计分边界。',
    icon: 'i-carbon-task',
    path: '/pc/test-items',
  },
  {
    title: '成绩总览',
    description: '导入、导出和统计都集中在成绩页完成。',
    icon: 'i-carbon-document',
    path: '/pc/test-results',
  },
]

const dashboardStats = computed(() => [
  {
    label: '系统用户',
    value: numberFormatter.format(userCount.value),
    hint: '当前后台账号总量',
    icon: 'i-carbon-user-multiple',
  },
  {
    label: '班级总数',
    value: numberFormatter.format(classTotal.value),
    hint: '已接入教学班',
    icon: 'i-carbon-group',
  },
  {
    label: '测试项目',
    value: numberFormatter.format(testItemTotal.value),
    hint: '已配置体测项目',
    icon: 'i-carbon-task',
  },
  {
    label: '成绩记录',
    value: numberFormatter.format(resultTotal.value),
    hint: currentTerm.value ? `${currentTerm.value.name} 持续更新中` : '等待学期数据同步',
    icon: 'i-carbon-document',
  },
])

const currentTermSummary = computed(() => {
  if (!currentTerm.value) {
    return '当前还没有可用学期信息，建议先在学期管理里确认周期配置。'
  }

  return `${currentTerm.value.name} 正在执行，建议优先检查班级归属与测试成绩录入节奏。`
})

const focusItems = computed(() => {
  return [
    {
      title: '成绩处理链路',
      detail: resultTotal.value > 0
        ? `当前已累计 ${numberFormatter.format(resultTotal.value)} 条成绩记录，可直接进入成绩页做统计与导出。`
        : '还没有成绩数据，建议先确认测试项目和班级，再开始录入。',
    },
    {
      title: '项目覆盖度',
      detail: testItemTotal.value > 0
        ? `已配置 ${numberFormatter.format(testItemTotal.value)} 个测试项目，录入前可先核对单位和分值边界。`
        : '测试项目尚未配置，录入成绩前需要先完善项目定义。',
    },
    {
      title: '班级上下文',
      detail: classTotal.value > 0
        ? `当前共有 ${numberFormatter.format(classTotal.value)} 个班级可用，支持直接跳转到成绩管理。`
        : '班级数量为空时，建议先检查班级同步或部门权限上下文。',
    },
  ]
})

async function fetchDashboard() {
  loading.value = true

  const [termResult, userResult, classResult, itemResult, resultResult] = await Promise.allSettled([
    termApi.getCurrent(),
    userApi.list({ pageSize: 1 }),
    classApi.list({ page: 1, pageSize: 1 }),
    testItemApi.list({ page: 1, pageSize: 1 }),
    testResultApi.list({ page: 1, pageSize: 1 }),
  ])

  let successCount = 0

  if (termResult.status === 'fulfilled' && termResult.value.code === 0) {
    currentTerm.value = termResult.value.data
    successCount += 1
  }

  if (userResult.status === 'fulfilled' && userResult.value.code === 0 && userResult.value.data) {
    userCount.value = userResult.value.data.pagination.total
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

  if (resultResult.status === 'fulfilled' && resultResult.value.code === 0 && resultResult.value.data) {
    resultTotal.value = resultResult.value.data.pagination.total
    successCount += 1
  }

  if (successCount === 0) {
    message.error('概览数据加载失败，请稍后重试')
  }

  loading.value = false
}

onMounted(() => {
  fetchDashboard()
})
</script>

<template>
  <DesktopPageShell
    badge="后台总览"
    title="平台运营概览"
    description="把学期、班级、项目、成绩和系统账号的关键状态收拢到一屏，减少在后台页面间来回切换。"
    :helper="currentTermSummary"
    :stats="dashboardStats"
  >
    <template #actions>
      <NButton type="primary" @click="fetchDashboard">
        刷新概览
      </NButton>
      <NButton secondary @click="router.push('/pc/test-results')">
        进入成绩页
      </NButton>
    </template>

    <template #heroExtra>
      <div class="dashboard-date-card">
        <div class="dashboard-date-kicker">
          今日工作台
        </div>
        <div class="dashboard-date-value">
          {{ dateFormatter.format(new Date()) }}
        </div>
      </div>
    </template>

    <NSpin :show="loading">
      <div class="dashboard-grid">
        <section class="dashboard-card">
          <div class="dashboard-section-head">
            <div>
              <h3 class="dashboard-section-title">
                高频入口
              </h3>
              <p class="dashboard-section-copy">
                保留原有业务链路，但把常用操作收拢成更直观的入口。
              </p>
            </div>
          </div>

          <div class="dashboard-action-grid">
            <button
              v-for="action in quickActions"
              :key="action.title"
              type="button"
              class="dashboard-action-card"
              @click="router.push(action.path)"
            >
              <div class="dashboard-action-icon">
                <div :class="action.icon" class="text-xl" />
              </div>
              <div>
                <div class="dashboard-action-title">
                  {{ action.title }}
                </div>
                <p class="dashboard-action-copy">
                  {{ action.description }}
                </p>
              </div>
            </button>
          </div>
        </section>

        <section class="dashboard-card">
          <div class="dashboard-section-head">
            <div>
              <h3 class="dashboard-section-title">
                当前建议
              </h3>
              <p class="dashboard-section-copy">
                根据当前数据状态给出简洁的下一步建议，帮助值守时快速判断优先级。
              </p>
            </div>
          </div>

          <div v-if="focusItems.length" class="dashboard-focus-list">
            <article v-for="item in focusItems" :key="item.title" class="dashboard-focus-item">
              <div class="dashboard-focus-index">
                <span class="i-carbon-arrow-right" />
              </div>
              <div>
                <h4 class="dashboard-focus-title">
                  {{ item.title }}
                </h4>
                <p class="dashboard-focus-copy">
                  {{ item.detail }}
                </p>
              </div>
            </article>
          </div>
          <NEmpty v-else description="暂无建议数据" class="py-10" />
        </section>
      </div>
    </NSpin>
  </DesktopPageShell>
</template>

<style scoped>
.dashboard-date-card {
  padding: 16px 18px;
  border-radius: 24px;
  background: #0f172a;
  color: white;
  box-shadow: 0 24px 60px -34px rgba(15, 23, 42, 0.55);
}

.dashboard-date-kicker {
  color: rgba(255, 255, 255, 0.64);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.dashboard-date-value {
  margin-top: 10px;
  font-size: 24px;
  font-weight: 700;
  line-height: 1.3;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.dashboard-card {
  padding: 22px;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.86);
}

.dashboard-section-head {
  margin-bottom: 18px;
}

.dashboard-section-title {
  margin: 0;
  color: #0f172a;
  font-size: 20px;
  font-weight: 700;
}

.dashboard-section-copy {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 14px;
  line-height: 1.7;
}

.dashboard-action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.dashboard-action-card {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  border: 1px solid rgba(15, 23, 42, 0.04);
  border-radius: 20px;
  background: linear-gradient(180deg, #fcfdfc 0%, #f7faf7 100%);
  text-align: left;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease,
    border-color 0.2s ease;
}

.dashboard-action-card:hover {
  border-color: rgba(31, 143, 95, 0.18);
  box-shadow: 0 22px 44px -34px rgba(15, 23, 42, 0.26);
  transform: translateY(-1px);
}

.dashboard-action-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 16px;
  background: rgba(31, 143, 95, 0.12);
  color: #1f8f5f;
}

.dashboard-action-title {
  color: #0f172a;
  font-size: 15px;
  font-weight: 700;
}

.dashboard-action-copy {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.7;
}

.dashboard-focus-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.dashboard-focus-item {
  display: flex;
  align-items: flex-start;
  gap: 14px;
  padding: 16px;
  border-radius: 20px;
  background: rgba(248, 250, 252, 0.88);
}

.dashboard-focus-index {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  background: rgba(31, 143, 95, 0.12);
  color: #1f8f5f;
}

.dashboard-focus-title {
  margin: 0;
  color: #0f172a;
  font-size: 15px;
  font-weight: 700;
}

.dashboard-focus-copy {
  margin: 8px 0 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.8;
}

@media (max-width: 1024px) {
  .dashboard-grid,
  .dashboard-action-grid {
    grid-template-columns: 1fr;
  }
}
</style>
