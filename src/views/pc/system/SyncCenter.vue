<script setup lang="ts">
import type { SyncBatchResp, SyncOverviewResp, SyncResultResp, SystemLogResp } from '@/api'
import {
  NButton,
  NCard,
  NEmpty,
  NSelect,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, ref } from 'vue'
import { syncCenterApi, systemLogApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

const overview = ref<SyncOverviewResp | null>(null)
const selectedBridge = ref('')
const lastResult = ref<SyncResultResp | null>(null)
const recentLogs = ref<SystemLogResp[]>([])
const recentBatches = ref<SyncBatchResp[]>([])

const bridgeOptions = computed(() => {
  return (overview.value?.bridgeNames || []).map(name => ({
    label: name,
    value: name,
  }))
})

const pageStats = computed(() => [
  {
    label: '中间库数量',
    value: String(overview.value?.bridgeNames.length || 0),
    hint: '同步动作会从所选中间库读取数据',
    icon: 'i-carbon-db2-database',
  },
  {
    label: '定时同步',
    value: overview.value?.syncEnabled ? '已开启' : '未开启',
    hint: overview.value?.syncEnabled
      ? `每 ${overview.value.syncIntervalMinutes} 分钟执行一次`
      : '当前仅支持手动触发',
    icon: 'i-carbon-time',
  },
  {
    label: '桥接组织',
    value: String(overview.value?.bridgeOrganizationCount || 0),
    hint: 'organization 表中的组织记录数',
    icon: 'i-carbon-building',
  },
  {
    label: '桥接学期',
    value: String(overview.value?.bridgeTermCount || 0),
    hint: '中间库 term 表中的记录数',
    icon: 'i-carbon-calendar',
  },
  {
    label: '桥接班级',
    value: String(overview.value?.bridgeClassCount || 0),
    hint: 'class_info 表中的记录数',
    icon: 'i-carbon-group',
  },
  {
    label: '桥接课程',
    value: String(overview.value?.bridgeCourseCount || 0),
    hint: 'course 表中的记录数，可用于教师分配同步',
    icon: 'i-carbon-data-refinery',
  },
  {
    label: '本地映射班级',
    value: String(overview.value?.localExternalClassCount || 0),
    hint: '已配置外部映射 ID 的本地班级',
    icon: 'i-carbon-group',
  },
])

async function loadOverview() {
  await wrap(async () => {
    const response = await syncCenterApi.overview(selectedBridge.value || undefined)
    if (response.code === 0 && response.data) {
      overview.value = response.data
      if (!selectedBridge.value && response.data.bridgeNames.length > 0) {
        selectedBridge.value = response.data.bridgeNames[0] || ''
      }
    }
    else {
      message.error(response.message || '同步概览加载失败')
    }
  })
}

async function loadRecentLogs() {
  try {
    const response = await systemLogApi.list({
      page: 1,
      pageSize: 8,
      resource: 'sync-center',
      sortBy: 'createdAt',
      order: 'desc',
    })
    if (response.code === 0 && response.data) {
      recentLogs.value = response.data.list
    }
  }
  catch {
    recentLogs.value = []
  }
}

async function loadRecentBatches() {
  try {
    const response = await syncCenterApi.batches({
      page: 1,
      pageSize: 10,
    })
    if (response.code === 0 && response.data) {
      recentBatches.value = response.data.list
    }
  }
  catch {
    recentBatches.value = []
  }
}

async function runSync(action: 'terms' | 'departments' | 'teachers' | 'classes' | 'students' | 'teacherAssignments') {
  const runnerMap = {
    terms: syncCenterApi.syncTerms,
    departments: syncCenterApi.syncDepartments,
    teachers: syncCenterApi.syncTeachers,
    classes: syncCenterApi.syncClasses,
    students: syncCenterApi.syncStudents,
    teacherAssignments: syncCenterApi.syncTeacherAssignments,
  }
  const runner = runnerMap[action]
  await wrap(async () => {
    const response = await runner(selectedBridge.value || undefined)
    if (response.code === 0 && response.data) {
      lastResult.value = response.data
      message.success(response.data.message)
      await loadOverview()
      await loadRecentLogs()
      await loadRecentBatches()
      if (response.data.warnings && response.data.warnings.length > 0) {
        dialog.warning({
          title: '同步提示',
          content: response.data.warnings.join('\n'),
          positiveText: '我知道了',
        })
      }
    }
    else {
      message.error(response.message || '同步失败')
    }
  })
}

void loadOverview()
void loadRecentLogs()
void loadRecentBatches()
</script>

<template>
  <DesktopPageShell
    badge="数据同步"
    title="同步中心"
    description="集中触发与中间库的同步动作，当前支持学期同步和教师/班级分配同步。"
    :helper="overview?.syncEnabled
      ? `已开启定时同步，默认桥接库为 ${overview.syncBridgeName || '未指定'}，动作包括：${overview.syncActions.join('、') || '未配置'}`
      : '教师分配同步依赖班级外部映射 ID 与 bridge course/personnel 数据，缺失映射时会自动跳过。'"
    :stats="pageStats"
  >
    <template #actions>
      <NSelect
        v-model:value="selectedBridge"
        :options="bridgeOptions"
        placeholder="选择中间库"
        clearable
        class="w-60"
      />
      <NButton secondary @click="loadOverview">
        刷新概览
      </NButton>
    </template>

    <div class="gap-4 grid md:grid-cols-2">
      <NCard title="部门同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从中间库 `organization` 表同步学院/部门结构。新增部门会自动创建并刷新部门域策略。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="success" round>
            已支持
          </NTag>
          <NButton type="primary" secondary @click="runSync('departments')">
            执行部门同步
          </NButton>
        </NSpace>
      </NCard>

      <NCard title="教师同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从 `personnel` 表同步教师账号，自动补齐预置教师角色和主部门关系。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="success" round>
            已支持
          </NTag>
          <NButton type="primary" secondary @click="runSync('teachers')">
            执行教师同步
          </NButton>
        </NSpace>
      </NCard>

      <NCard title="班级同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从 `class_info` 表同步班级基础信息，并按学期、部门映射更新本地班级；名称或部门不一致时会标记冲突。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="warning" round>
            会产生冲突标记
          </NTag>
          <NButton type="primary" secondary @click="runSync('classes')">
            执行班级同步
          </NButton>
        </NSpace>
      </NCard>

      <NCard title="学生同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从 `student_info` 表同步学生基础资料，保留原学号并兼容学籍号映射，不会破坏历史成绩。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="success" round>
            已支持
          </NTag>
          <NButton type="primary" secondary @click="runSync('students')">
            执行学生同步
          </NButton>
        </NSpace>
      </NCard>

      <NCard title="学期同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从中间库 `term` 表读取学期数据。不存在则自动创建，已存在则更新学期信息与同步状态。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="success" round>
            已支持
          </NTag>
          <NButton type="primary" @click="runSync('terms')">
            执行学期同步
          </NButton>
        </NSpace>
      </NCard>

      <NCard title="教师分配同步" :bordered="false" class="shadow-sm">
        <p class="text-sm text-slate-500 leading-6">
          从 `course + personnel` 中读取教师账号与班级映射，自动更新本地教师账号并刷新班级教师分配。
        </p>
        <NSpace align="center" justify="space-between" class="mt-5">
          <NTag type="warning" round>
            依赖班级映射 ID
          </NTag>
          <NButton type="primary" secondary @click="runSync('teacherAssignments')">
            执行教师分配同步
          </NButton>
        </NSpace>
      </NCard>
    </div>

    <NCard title="最近同步结果" :bordered="false" class="mt-4 shadow-sm">
      <div v-if="lastResult" class="space-y-3">
        <div class="text-sm text-slate-700">
          {{ lastResult.message }}
        </div>
        <div class="gap-3 grid md:grid-cols-4">
          <div class="p-4 rounded-2xl bg-slate-50">
            <div class="text-xs text-slate-400">
              处理总量
            </div>
            <div class="text-xl font-semibold mt-2">
              {{ lastResult.processedCount }}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50">
            <div class="text-xs text-slate-400">
              新建
            </div>
            <div class="text-xl font-semibold mt-2">
              {{ lastResult.createdCount }}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50">
            <div class="text-xs text-slate-400">
              更新
            </div>
            <div class="text-xl font-semibold mt-2">
              {{ lastResult.updatedCount }}
            </div>
          </div>
          <div class="p-4 rounded-2xl bg-slate-50">
            <div class="text-xs text-slate-400">
              跳过
            </div>
            <div class="text-xl font-semibold mt-2">
              {{ lastResult.skippedCount }}
            </div>
          </div>
        </div>
      </div>
      <NEmpty v-else description="还没有执行同步动作" class="py-8" />
    </NCard>

    <NCard title="同步批次历史" :bordered="false" class="mt-4 shadow-sm">
      <div v-if="recentBatches.length" class="space-y-3">
        <div
          v-for="batch in recentBatches"
          :key="batch.id"
          class="p-4 rounded-2xl bg-slate-50"
        >
          <div class="flex gap-4 items-center justify-between">
            <div class="text-slate-900 font-medium">
              {{ batch.title }}
            </div>
            <NTag :type="batch.status === 'success' ? 'success' : 'warning'" size="small" round>
              {{ batch.status }}
            </NTag>
          </div>
          <div class="text-sm text-slate-600 mt-2">
            {{ batch.message }}
          </div>
          <div class="text-xs text-slate-500 mt-3 gap-2 grid grid-cols-5">
            <div>处理 {{ batch.processedCount }}</div>
            <div>新建 {{ batch.createdCount }}</div>
            <div>更新 {{ batch.updatedCount }}</div>
            <div>分配 {{ batch.assignedCount }}</div>
            <div>跳过 {{ batch.skippedCount }}</div>
          </div>
          <div class="text-xs text-slate-400 mt-2">
            {{ batch.createdAt }} · {{ batch.triggerMode }}{{ batch.userName ? ` · ${batch.userName}` : '' }}
          </div>
        </div>
      </div>
      <NEmpty v-else description="暂无同步批次历史" class="py-8" />
    </NCard>

    <NCard title="最近同步日志" :bordered="false" class="mt-4 shadow-sm">
      <div v-if="recentLogs.length" class="space-y-3">
        <div
          v-for="log in recentLogs"
          :key="log.id"
          class="p-4 rounded-2xl bg-slate-50"
        >
          <div class="flex gap-4 items-center justify-between">
            <div class="text-slate-900 font-medium">
              {{ log.title }}
            </div>
            <NTag :type="log.level === 'warn' || log.level === 'error' ? 'warning' : 'success'" size="small" round>
              {{ log.level }}
            </NTag>
          </div>
          <div class="text-sm text-slate-600 leading-6 mt-2">
            {{ log.message || '无详细说明' }}
          </div>
          <div class="text-xs text-slate-400 mt-2">
            {{ log.createdAt }}{{ log.userName ? ` · ${log.userName}` : '' }}
          </div>
        </div>
      </div>
      <NEmpty v-else description="暂无同步日志" class="py-8" />
    </NCard>
  </DesktopPageShell>
</template>
