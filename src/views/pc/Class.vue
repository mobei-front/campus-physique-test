<script setup lang="ts">
import type { DataTableColumns } from 'naive-ui'
import type { ClassConflictDetailResp, ClassResp, ConflictResolutionHistoryResp, CreateClassRequest, ListClassRequest, ResolveClassConflictRequest, UpdateClassRequest, UserResp } from '@/api'
import {
  NButton,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NRadio,
  NRadioGroup,
  NSelect,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { classApi, departmentApi, userApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useTable } from '@/composables/useTable'

const { message } = useNaiveUIHooks()
const router = useRouter()
const numberFormatter = new Intl.NumberFormat('zh-CN')

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const statusOptions = [
  { label: '启用中', value: 1 },
  { label: '已停用', value: 0 },
]

const syncStatusMeta: Record<string, { type: 'default' | 'success' | 'warning' | 'error', label: string }> = {
  unsynced: { type: 'default', label: '未同步' },
  synced: { type: 'success', label: '已同步' },
  conflict: { type: 'warning', label: '待处理冲突' },
  failed: { type: 'error', label: '同步失败' },
}

const searchForm = reactive<ListClassRequest>({
  name: '',
  code: '',
  departmentId: '',
  teacherId: '',
  status: undefined,
})

const {
  data: classes,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<ClassResp, ListClassRequest>({
  requestFn: params => classApi.list(params),
})

const departments = ref<Array<{ id: string, name: string }>>([])
const teachers = ref<UserResp[]>([])
const showModal = ref(false)
const showConflictModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const conflictLoading = ref(false)
const formData = reactive({
  id: '',
  name: '',
  code: '',
  departmentId: '',
  externalId: '',
  headTeacherId: '',
  teacherIds: [] as string[],
  useStudentStatusNoMapping: false,
  allowSync: false,
})
const conflictForm = reactive<ResolveClassConflictRequest & { id: string }>({
  id: '',
  strategy: 'use_local',
  className: '',
  departmentId: '',
  useStudentStatusNoMapping: false,
})
const activeConflictRow = ref<ClassResp | null>(null)
const conflictDetail = ref<ClassConflictDetailResp | null>(null)
const conflictHistory = ref<ConflictResolutionHistoryResp[]>([])

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const pendingConflictCount = computed(() => classes.value.filter(item => item.syncStatus === 'conflict').length)
const mappedClassCount = computed(() => classes.value.filter(item => item.useStudentStatusNoMapping).length)
const activeFilterCount = computed(() => {
  return [searchForm.name, searchForm.code, searchForm.departmentId, searchForm.teacherId, searchForm.status]
    .filter(value => value !== '' && value !== undefined && value !== null)
    .length
})

const columns: DataTableColumns<ClassResp> = [
  {
    title: '班级名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '班级编码',
    key: 'code',
    ellipsis: { tooltip: true },
  },
  {
    title: '所属部门',
    key: 'departmentName',
    ellipsis: { tooltip: true },
  },
  {
    title: '学籍号映射',
    key: 'useStudentStatusNoMapping',
    width: 110,
    render: (row: ClassResp) => h(NTag, {
      type: row.useStudentStatusNoMapping ? 'warning' : 'default',
      size: 'small',
      round: true,
    }, () => row.useStudentStatusNoMapping ? '已启用' : '未启用'),
  },
  {
    title: '同步状态',
    key: 'syncStatus',
    width: 120,
    render: (row: ClassResp) => {
      const meta = syncStatusMeta[row.syncStatus] || {
        type: 'default' as const,
        label: '未同步',
      }
      return h(NTag, { type: meta.type, size: 'small', round: true }, () => meta.label)
    },
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row: ClassResp) => h(NTag, {
      type: row.status === 1 ? 'success' : 'warning',
      size: 'small',
      round: true,
    }, () => row.status === 1 ? '启用中' : '已停用'),
  },
  {
    title: '体育教师',
    key: 'headTeacherName',
    ellipsis: { tooltip: true },
    render: (row: ClassResp) => row.headTeacherName || '未设置',
  },
  {
    title: '学生人数',
    key: 'studentCount',
    width: 100,
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 180,
    render: (row: ClassResp) => dateTimeFormatter.format(new Date(row.createdAt)),
  },
  {
    title: '操作',
    key: 'actions',
    width: 320,
    fixed: 'right',
    render: (row: ClassResp) => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      row.syncStatus === 'conflict'
        ? h(NButton, {
            size: 'small',
            type: 'warning',
            secondary: true,
            onClick: () => handleResolveConflict(row),
          }, () => '修正冲突')
        : null,
      h(NButton, {
        size: 'small',
        type: 'primary',
        secondary: true,
        onClick: () => handleEnter(row.id),
      }, () => '进入成绩'),
    ]),
  },
]

const departmentOptions = computed(() => {
  return departments.value.map(dept => ({
    label: dept.name,
    value: dept.id,
  }))
})

const teacherOptions = computed(() => {
  return teachers.value.map(teacher => ({
    label: `${teacher.nickName || teacher.userName} (${teacher.userName})`,
    value: teacher.id,
  }))
})
const selectedDepartmentLabel = computed(() => {
  return departmentOptions.value.find(item => item.value === searchForm.departmentId)?.label || '全部部门'
})
const selectedTeacherLabel = computed(() => {
  return teacherOptions.value.find(item => item.value === searchForm.teacherId)?.label || '全部教师'
})

const pageStats = computed(() => [
  {
    label: '班级总量',
    value: numberFormatter.format(totalCount.value),
    hint: '当前筛选命中的班级数量',
    icon: 'i-carbon-folder-open',
  },
  {
    label: '数据范围',
    value: '全局班级',
    hint: '班级数据不再跟随学期切换或筛选',
    icon: 'i-carbon-data-base',
  },
  {
    label: '待处理冲突',
    value: numberFormatter.format(pendingConflictCount.value),
    hint: pendingConflictCount.value > 0 ? '建议优先处理同步冲突后再录分' : '当前页暂无同步冲突',
    icon: 'i-carbon-warning',
  },
  {
    label: '映射配置',
    value: numberFormatter.format(mappedClassCount.value),
    hint: '当前页已启用学籍号映射的班级',
    icon: 'i-carbon-ibm-watson-machine-learning',
  },
])

const modalTitle = computed(() => modalType.value === 'create' ? '新建班级' : '编辑班级')

const modalFields = computed(() => [
  {
    name: 'name',
    label: '班级名称',
    type: 'input' as const,
    placeholder: '请输入班级名称',
  },
  {
    name: 'code',
    label: '班级编码',
    type: 'input' as const,
    placeholder: '请输入班级编码',
  },
  {
    name: 'departmentId',
    label: '所属部门',
    type: 'select' as const,
    options: departmentOptions.value,
    placeholder: '请选择所属部门',
  },
  {
    name: 'externalId',
    label: '学工映射 ID',
    type: 'input' as const,
    placeholder: '可留空',
  },
  {
    name: 'headTeacherId',
    label: '负责人教师',
    type: 'select' as const,
    options: teacherOptions.value,
    placeholder: '请选择负责人教师',
  },
  {
    name: 'teacherIds',
    label: '协作教师',
    type: 'select' as const,
    options: teacherOptions.value,
    multiple: true,
    placeholder: '可选择多个教师',
    span: 2 as const,
  },
  {
    name: 'useStudentStatusNoMapping',
    label: '启用学籍号映射',
    type: 'switch' as const,
  },
  {
    name: 'allowSync',
    label: '允许同步',
    type: 'switch' as const,
  },
])

async function fetchDepartments() {
  if (departments.value.length > 0)
    return

  try {
    const response = await departmentApi.list()
    if (response.code === 0 && response.data?.list) {
      departments.value = response.data.list.map((dept: any) => ({ id: dept.id, name: dept.name }))
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取部门列表失败')
  }
}

async function fetchTeachers() {
  if (teachers.value.length > 0)
    return

  try {
    const response = await userApi.list()
    if (response.code === 0 && response.data) {
      teachers.value = response.data.list.filter(user => user.role === 'teacher' && user.status === 1)
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取教师列表失败')
  }
}

fetchDepartments()
fetchTeachers()

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.departmentId = ''
  searchForm.teacherId = ''
  searchForm.status = undefined
  handleSearch()
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: '',
    name: '',
    code: '',
    departmentId: '',
    externalId: '',
    headTeacherId: '',
    teacherIds: [],
    useStudentStatusNoMapping: false,
    allowSync: false,
  })
  showModal.value = true
}

function handleEdit(row: ClassResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    departmentId: row.departmentId,
    externalId: row.externalId || '',
    headTeacherId: row.headTeacherId || '',
    teacherIds: row.teacherIds || [],
    useStudentStatusNoMapping: row.useStudentStatusNoMapping,
    allowSync: row.allowSync,
  })
  showModal.value = true
}

async function handleResolveConflict(row: ClassResp) {
  activeConflictRow.value = row
  Object.assign(conflictForm, {
    id: row.id,
    strategy: 'use_local',
    className: row.name,
    departmentId: row.departmentId,
    useStudentStatusNoMapping: row.useStudentStatusNoMapping,
  })
  try {
    const response = await classApi.conflictDetail(row.id)
    if (response.code === 0) {
      conflictDetail.value = response.data
    }
  }
  catch {
    conflictDetail.value = null
  }
  try {
    const historyResponse = await classApi.conflictHistory(row.id, { page: 1, pageSize: 10 })
    if (historyResponse.code === 0 && historyResponse.data) {
      conflictHistory.value = historyResponse.data.list
    }
  }
  catch {
    conflictHistory.value = []
  }
  showConflictModal.value = true
}

async function handleSubmit() {
  formLoading.value = true
  try {
    const payload: CreateClassRequest = {
      name: formData.name,
      code: formData.code,
      departmentId: formData.departmentId,
      externalId: formData.externalId || undefined,
      headTeacherId: formData.headTeacherId || undefined,
      teacherIds: formData.teacherIds.length > 0 ? formData.teacherIds : undefined,
      useStudentStatusNoMapping: formData.useStudentStatusNoMapping,
      allowSync: formData.allowSync,
    }

    if (modalType.value === 'create') {
      const response = await classApi.create(payload)
      if (response.code === 0) {
        message.success('班级创建成功')
        showModal.value = false
        refresh()
      }
      else {
        message.error(response.message)
      }
    }
    else if (formData.id) {
      const response = await classApi.update(formData.id, payload as UpdateClassRequest)
      if (response.code === 0) {
        message.success('班级更新成功')
        showModal.value = false
        refresh()
      }
      else {
        message.error(response.message)
      }
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '保存失败')
  }
  finally {
    formLoading.value = false
  }
}

function handleEnter(id: string) {
  router.push({
    path: '/pc/test-results',
    query: { classId: id },
  })
}

async function handleSubmitConflict() {
  conflictLoading.value = true
  try {
    const payload: ResolveClassConflictRequest = {
      strategy: conflictForm.strategy,
      className: conflictForm.className || undefined,
      departmentId: conflictForm.departmentId || undefined,
      useStudentStatusNoMapping: conflictForm.useStudentStatusNoMapping,
    }
    const response = await classApi.resolveConflict(conflictForm.id, payload)
    if (response.code === 0) {
      message.success('冲突修正成功')
      showConflictModal.value = false
      refresh()
    }
    else {
      message.error(response.message)
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '冲突修正失败')
  }
  finally {
    conflictLoading.value = false
  }
}
</script>

<template>
  <DesktopPageShell
    badge="班级联动"
    title="班级管理"
    description="围绕班级归属、负责教师和成绩联动来管理教学班，减少老师在班级页和成绩页之间反复切换。"
    helper="开启学籍号映射后，录分、导出和学生识别都会优先使用学籍号。"
    :stats="pageStats"
    filters-description="支持按班级名称、编码、部门、负责人教师和状态筛选，适合快速定位全局班级数据。"
  >
    <template #actions>
      <NButton type="primary" @click="handleCreate">
        新建班级
      </NButton>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="班级名称">
            <NInput
              v-model:value="searchForm.name"
              placeholder="请输入班级名称"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="班级编码">
            <NInput
              v-model:value="searchForm.code"
              placeholder="请输入班级编码"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="所属部门">
            <NSelect
              v-model:value="searchForm.departmentId"
              :options="departmentOptions"
              placeholder="请选择部门"
              clearable
            />
          </NFormItem>
          <NFormItem label="负责人教师">
            <NSelect
              v-model:value="searchForm.teacherId"
              :options="teacherOptions"
              placeholder="请选择负责人教师"
              clearable
            />
          </NFormItem>
          <NFormItem label="状态">
            <NSelect
              v-model:value="searchForm.status"
              :options="statusOptions"
              placeholder="请选择状态"
              clearable
            />
          </NFormItem>
        </div>

        <div class="page-filter-actions">
          <div class="page-filter-actions-main">
            <NButton type="primary" @click="handleSearch">
              查询
            </NButton>
            <NButton @click="handleReset">
              重置
            </NButton>
          </div>

          <div class="page-filter-meta">
            <span class="page-chip">
              <span class="i-carbon-filter" aria-hidden="true" />
              {{ activeFilterCount > 0 ? `已启用 ${activeFilterCount} 个筛选条件` : '当前未启用筛选条件' }}
            </span>
          </div>
        </div>
      </NForm>
    </template>

    <div class="page-table-toolbar">
      <div>
        <h3 class="page-table-title">
          班级列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，可直接编辑班级配置、处理同步冲突，或跳转到成绩页查看该班数据。
        </p>
      </div>

      <div class="page-table-tools">
        <span class="page-chip">
          <span class="i-carbon-building" aria-hidden="true" />
          {{ selectedDepartmentLabel }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-user" aria-hidden="true" />
          {{ selectedTeacherLabel }}
        </span>
      </div>
    </div>

    <NDataTable
      :columns="columns"
      :data="classes"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1500"
      class="page-data-table"
      remote
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
    />

    <FormModal
      v-model:show="showModal"
      :title="modalTitle"
      :loading="formLoading"
      :form-model="formData"
      :fields="modalFields"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />

    <NModal v-model:show="showConflictModal" preset="card" title="处理班级同步冲突" style="width: 620px">
      <NForm label-placement="top">
        <NFormItem label="冲突说明">
          <div class="text-sm text-amber-800 leading-6 px-4 py-3 rounded-2xl bg-amber-50">
            {{ activeConflictRow?.conflictReason || '当前班级存在名称或归属冲突，请先确认保留哪一份数据。' }}
          </div>
        </NFormItem>
        <div v-if="conflictDetail" class="mb-4 gap-4 grid grid-cols-2">
          <div class="text-sm leading-6 px-4 py-4 rounded-2xl bg-slate-50">
            <div class="font-semibold mb-2">
              当前系统配置
            </div>
            <div>班级名称：{{ conflictDetail.local.className }}</div>
            <div>所属部门：{{ conflictDetail.local.departmentName }}（{{ conflictDetail.local.departmentCode }}）</div>
            <div>学籍号映射：{{ conflictDetail.local.useStudentStatusNoMapping ? '启用' : '关闭' }}</div>
          </div>
          <div class="text-sm leading-6 px-4 py-4 rounded-2xl bg-emerald-50">
            <div class="font-semibold mb-2">
              同步来源数据
            </div>
            <div>班级名称：{{ conflictDetail.bridge.className }}</div>
            <div>所属部门：{{ conflictDetail.bridge.departmentName }}（{{ conflictDetail.bridge.departmentCode }}）</div>
            <div>学籍号映射：{{ conflictDetail.bridge.useStudentStatusNoMapping ? '启用' : '关闭' }}</div>
          </div>
        </div>
        <div v-if="conflictHistory.length" class="mb-4">
          <div class="text-sm text-slate-700 font-medium mb-2">
            最近修正历史
          </div>
          <div class="space-y-2">
            <div
              v-for="history in conflictHistory"
              :key="history.id"
              class="text-sm px-4 py-3 rounded-2xl bg-slate-50"
            >
              <div class="flex items-center justify-between">
                <span class="font-medium">{{ history.strategy }}</span>
                <span class="text-xs text-slate-400">{{ history.createdAt }}</span>
              </div>
              <div class="text-slate-500 mt-1">
                {{ history.conflictReason || '无冲突说明' }}
              </div>
            </div>
          </div>
        </div>
        <NFormItem label="修正策略">
          <NRadioGroup v-model:value="conflictForm.strategy">
            <NSpace>
              <NRadio value="use_local">
                保留当前系统配置
              </NRadio>
              <NRadio value="use_bridge">
                覆盖为同步来源数据
              </NRadio>
              <NRadio value="manual">
                手动确认后保存
              </NRadio>
            </NSpace>
          </NRadioGroup>
        </NFormItem>

        <template v-if="conflictForm.strategy === 'manual'">
          <NFormItem label="班级名称">
            <NInput v-model:value="conflictForm.className" placeholder="请输入班级名称" />
          </NFormItem>
          <NFormItem label="所属部门">
            <NSelect v-model:value="conflictForm.departmentId" :options="departmentOptions" placeholder="请选择部门" />
          </NFormItem>
        </template>

        <div class="flex gap-3 justify-end">
          <NButton @click="showConflictModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="conflictLoading" @click="handleSubmitConflict">
            确认修正
          </NButton>
        </div>
      </NForm>
    </NModal>
  </DesktopPageShell>
</template>
