<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { CreateTermRequest, ListTermRequest, TermResp, UpdateTermRequest } from '@/api'
import {
  NButton,
  NDataTable,
  NDatePicker,
  NInput,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref, watch } from 'vue'
import { termApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'
import { useTermStore } from '@/stores'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const termStore = useTermStore()
const numberFormatter = new Intl.NumberFormat('zh-CN')

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const syncStatusMeta: Record<string, { type: 'default' | 'success' | 'warning' | 'error', label: string }> = {
  unsynced: { type: 'default', label: '未同步' },
  synced: { type: 'success', label: '已同步' },
  failed: { type: 'error', label: '同步失败' },
  conflict: { type: 'warning', label: '同步冲突' },
}

const statusOptions = [
  { label: '开启', value: 1 },
  { label: '已关闭', value: 0 },
]

const searchForm = reactive<ListTermRequest>({
  name: '',
  code: '',
  status: undefined,
  startDate: undefined,
  endDate: undefined,
})

const dateRangeValue = ref<[string, string] | null>(null)

watch(dateRangeValue, (newValue) => {
  if (newValue && newValue.length === 2) {
    searchForm.startDate = newValue[0] || undefined
    searchForm.endDate = newValue[1] || undefined
  }
  else {
    searchForm.startDate = undefined
    searchForm.endDate = undefined
  }
})

const {
  data: terms,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<TermResp, ListTermRequest>({
  requestFn: params => termApi.list(params),
})

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const formData = reactive<CreateTermRequest & { id?: string }>({
  name: '',
  code: '',
  startDate: '',
  endDate: '',
  allowSync: false,
})

const formRules: FormRules = {
  name: [{ required: true, message: '请输入学期名称', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
}

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const activeFilterCount = computed(() => {
  return [searchForm.name, searchForm.code, searchForm.status, searchForm.startDate, searchForm.endDate]
    .filter(value => value !== '' && value !== undefined && value !== null)
    .length
})

const pageStats = computed(() => [
  {
    label: '学期总量',
    value: numberFormatter.format(totalCount.value),
    hint: '覆盖手动创建与同步引入的学期',
    icon: 'i-carbon-folder-open',
  },
  {
    label: '当前学期',
    value: termStore.currentTerm?.name || '未设置',
    hint: '成绩录入、统计等需要学期归属的流程会优先使用这里的设置',
    icon: 'i-carbon-calendar',
  },
  {
    label: '筛选状态',
    value: activeFilterCount.value > 0 ? `${activeFilterCount.value} 项` : '未启用',
    hint: activeFilterCount.value > 0 ? '当前列表已按条件收窄' : '可按名称、状态或日期快速定位',
    icon: 'i-carbon-filter',
  },
  {
    label: '日期范围',
    value: dateRangeValue.value ? '已限定' : '全部时间',
    hint: dateRangeValue.value ? `${dateRangeValue.value[0]} 至 ${dateRangeValue.value[1]}` : '默认展示全部学期',
    icon: 'i-carbon-calendar-heat-map',
  },
])

const columns: DataTableColumns<TermResp> = [
  {
    title: '学期名称',
    key: 'name',
    ellipsis: { tooltip: true },
    render: row => h('div', { class: 'flex items-center gap-2' }, [
      h('span', row.name),
      row.isCurrent ? h(NTag, { type: 'success', size: 'small', round: true }, () => '当前') : null,
    ]),
  },
  {
    title: '学期编码',
    key: 'code',
    ellipsis: { tooltip: true },
  },
  {
    title: '时间范围',
    key: 'range',
    width: 220,
    render: row => `${dateFormatter.format(new Date(row.startDate))} - ${dateFormatter.format(new Date(row.endDate))}`,
  },
  {
    title: '同步状态',
    key: 'syncStatus',
    width: 120,
    render: (row) => {
      const meta = syncStatusMeta[row.syncStatus] ?? syncStatusMeta.unsynced ?? {
        type: 'default' as const,
        label: '未同步',
      }
      return h(NTag, { type: meta.type, size: 'small', round: true }, () => meta.label)
    },
  },
  {
    title: '允许同步',
    key: 'allowSync',
    width: 100,
    render: row => row.allowSync ? '是' : '否',
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: row => h(NTag, {
      type: row.status === 1 ? 'success' : 'warning',
      size: 'small',
      round: true,
    }, () => row.status === 1 ? '开启' : '已关闭'),
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 180,
    render: row => dateTimeFormatter.format(new Date(row.createdAt)),
  },
  {
    title: '操作',
    key: 'actions',
    width: 280,
    fixed: 'right',
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        tertiary: true,
        disabled: row.isCurrent,
        onClick: () => handleSetCurrent(row),
      }, () => row.isCurrent ? '当前学期' : '设为当前'),
      h(NButton, {
        size: 'small',
        type: 'warning',
        secondary: true,
        disabled: row.status === 0,
        onClick: () => handleClose(row),
      }, () => row.status === 0 ? '已关闭' : '关闭学期'),
      h(NButton, {
        size: 'small',
        type: 'error',
        secondary: true,
        disabled: row.isCurrent,
        onClick: () => handleDelete(row),
      }, () => '删除'),
    ]),
  },
]

const modalTitle = computed(() => modalType.value === 'create' ? '新建学期' : '编辑学期')

const modalFields = computed(() => [
  {
    name: 'name',
    label: '学期名称',
    type: 'input' as const,
    placeholder: '请输入学期名称',
  },
  {
    name: 'code',
    label: '学期编码',
    type: 'input' as const,
    placeholder: '可留空，系统将自动生成',
  },
  {
    name: 'startDate',
    label: '开始日期',
    type: 'date' as const,
    placeholder: '请选择开始日期',
  },
  {
    name: 'endDate',
    label: '结束日期',
    type: 'date' as const,
    placeholder: '请选择结束日期',
  },
  {
    name: 'allowSync',
    label: '允许同步',
    type: 'switch' as const,
  },
])

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = undefined
  dateRangeValue.value = null
  handleSearch()
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    startDate: '',
    endDate: '',
    allowSync: false,
  })
  showModal.value = true
}

function handleEdit(row: TermResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    startDate: row.startDate,
    endDate: row.endDate,
    allowSync: row.allowSync,
  })
  showModal.value = true
}

async function handleSubmit() {
  formLoading.value = true
  try {
    if (modalType.value === 'create') {
      const response = await termApi.create(formData)
      if (response.code === 0) {
        message.success('学期创建成功')
        showModal.value = false
        await refresh()
        await termStore.initialize(true)
      }
      else {
        message.error(response.message)
      }
    }
    else if (formData.id) {
      const response = await termApi.update(formData.id, formData as UpdateTermRequest)
      if (response.code === 0) {
        message.success('学期更新成功')
        showModal.value = false
        await refresh()
        await termStore.initialize(true)
      }
      else {
        message.error(response.message)
      }
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '操作失败')
  }
  finally {
    formLoading.value = false
  }
}

function handleDelete(row: TermResp) {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除学期「${row.name}」吗？此操作不可恢复。`,
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        const response = await termApi.delete(row.id)
        if (response.code === 0) {
          message.success('删除成功')
          await refresh()
          await termStore.initialize(true)
        }
        else {
          message.error(response.message)
        }
      })
    },
  })
}

async function handleSetCurrent(row: TermResp) {
  await wrap(async () => {
    const response = await termApi.setCurrent(row.id)
    if (response.code === 0) {
      message.success(`已切换到 ${row.name}`)
      await refresh()
      await termStore.initialize(true)
    }
    else {
      message.error(response.message)
    }
  })
}

function handleClose(row: TermResp) {
  dialog.warning({
    title: '关闭学期',
    content: `关闭后学期「${row.name}」的成绩将不可修改，确定继续吗？`,
    positiveText: '确认关闭',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        const response = await termApi.close(row.id)
        if (response.code === 0) {
          message.success('学期已关闭')
          await refresh()
          await termStore.initialize(true)
        }
        else {
          message.error(response.message)
        }
      })
    },
  })
}

async function handleSync() {
  await wrap(async () => {
    const response = await termApi.sync()
    if (response.code === 0) {
      message.success(`同步完成，共处理 ${response.data.length} 个学期`)
      await refresh()
      await termStore.initialize(true)
    }
    else {
      message.error(response.message)
    }
  })
}

void termStore.initialize()
</script>

<template>
  <DesktopPageShell
    badge="学期中枢"
    title="学期管理"
    description="这里负责定义学期边界、同步状态与当前学期设置，成绩录入、统计等需要学期归属的流程会基于这里联动。"
    helper="关闭学期后成绩不可再修改，建议在成绩汇总完成后再执行关闭。"
    :stats="pageStats"
    filters-description="支持按名称、编码、状态和日期范围筛选，适合快速回到某个教学周期。"
  >
    <template #actions>
      <NButton type="primary" @click="handleCreate">
        新建学期
      </NButton>
      <NButton secondary @click="handleSync">
        同步学期
      </NButton>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="学期名称">
            <NInput
              v-model:value="searchForm.name"
              placeholder="请输入学期名称"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="学期编码">
            <NInput
              v-model:value="searchForm.code"
              placeholder="请输入学期编码"
              clearable
              @keyup.enter="handleSearch"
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
          <NFormItem label="日期范围">
            <NDatePicker
              v-model:formatted-value="dateRangeValue"
              value-format="yyyy-MM-dd"
              type="daterange"
              placeholder="请选择日期范围"
              clearable
              class="w-full"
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
          学期列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，可直接完成当前学期切换、关闭与同步操作。
        </p>
      </div>
    </div>

    <NDataTable
      :columns="columns"
      :data="terms"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1480"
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
      :form-rules="formRules"
      :fields="modalFields"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />
  </DesktopPageShell>
</template>
