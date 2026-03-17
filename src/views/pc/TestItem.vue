<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { CreateTestItemRequest, ListTestItemRequest, TestItemResp, UpdateTestItemRequest } from '@/api'
import {
  NButton,
  NDataTable,
  NInput,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { testItemApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const numberFormatter = new Intl.NumberFormat('zh-CN')

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const formatTypeOptions = [
  { label: '整数成绩', value: 'number' },
  { label: '小数成绩', value: 'decimal' },
  { label: '区间成绩', value: 'range' },
  { label: '时间成绩', value: 'time_format' },
] as const

const genderLimitOptions = [
  { label: '男女均可', value: 'all' },
  { label: '仅男生', value: 'male' },
  { label: '仅女生', value: 'female' },
] as const

const statusOptions = [
  { label: '启用中', value: true },
  { label: '已停用', value: false },
]

const searchForm = reactive<ListTestItemRequest>({
  name: '',
  code: '',
  isActive: undefined,
})

const {
  data: testItems,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<TestItemResp, ListTestItemRequest>({
  requestFn: params => testItemApi.list(params),
})

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const formData = reactive<CreateTestItemRequest & { id?: string }>({
  name: '',
  code: '',
  description: '',
  scoreFormatType: 'number',
  unit: '',
  minValue: 0,
  maxValue: 100,
  decimalPlaces: 0,
  genderLimit: 'all',
  isActive: true,
})

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const activeItemCount = computed(() => testItems.value.filter(item => item.isActive).length)
const presetItemCount = computed(() => testItems.value.filter(item => item.isPreset).length)
const selectedStatusLabel = computed(() => {
  return statusOptions.find(item => item.value === searchForm.isActive)?.label || '全部状态'
})
const activeFilterCount = computed(() => {
  return [searchForm.name, searchForm.code, searchForm.isActive]
    .filter(value => value !== '' && value !== undefined && value !== null)
    .length
})

const pageStats = computed(() => [
  {
    label: '项目总量',
    value: numberFormatter.format(totalCount.value),
    hint: '包含预置项目与自定义项目',
    icon: 'i-carbon-folder-open',
  },
  {
    label: '启用项目',
    value: numberFormatter.format(activeItemCount.value),
    hint: '当前页可直接参与录分与统计的项目',
    icon: 'i-carbon-checkmark-filled',
  },
  {
    label: '预置项目',
    value: numberFormatter.format(presetItemCount.value),
    hint: '预置项目可编辑但不允许直接删除',
    icon: 'i-carbon-catalog',
  },
  {
    label: '筛选状态',
    value: activeFilterCount.value > 0 ? `${activeFilterCount.value} 项` : '默认视图',
    hint: activeFilterCount.value > 0 ? '当前列表已按条件收窄' : '可按名称、编码和状态快速定位',
    icon: 'i-carbon-filter',
  },
])

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入测试项目名称', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入项目编码', trigger: 'blur' },
  ],
  scoreFormatType: [
    { required: true, message: '请选择成绩格式', trigger: 'change' },
  ],
  unit: [
    { required: true, message: '请输入单位', trigger: 'blur' },
  ],
  genderLimit: [
    { required: true, message: '请选择性别限制', trigger: 'change' },
  ],
}

const columns: DataTableColumns<TestItemResp> = [
  {
    title: '项目名称',
    key: 'name',
    ellipsis: { tooltip: true },
    render: row => h('div', { class: 'flex items-center gap-2' }, [
      h('span', row.name),
      row.isPreset ? h(NTag, { size: 'small', round: true, bordered: false }, () => '预置') : null,
    ]),
  },
  {
    title: '项目编码',
    key: 'code',
    width: 160,
  },
  {
    title: '格式',
    key: 'scoreFormatType',
    width: 120,
    render: row => h(NTag, { size: 'small', round: true, type: row.scoreFormatType === 'time_format' ? 'warning' : 'default' }, () =>
      formatTypeOptions.find(item => item.value === row.scoreFormatType)?.label || row.scoreFormatType),
  },
  {
    title: '单位',
    key: 'unit',
    width: 100,
  },
  {
    title: '范围',
    key: 'range',
    width: 180,
    render: row => `${row.minValue} ~ ${row.maxValue} ${row.unit}`.trim(),
  },
  {
    title: '小数位',
    key: 'decimalPlaces',
    width: 90,
    render: row => row.scoreFormatType === 'time_format' ? '-' : `${row.decimalPlaces} 位`,
  },
  {
    title: '性别限制',
    key: 'genderLimit',
    width: 110,
    render: row => h(NTag, {
      size: 'small',
      round: true,
      type: row.genderLimit === 'all' ? 'default' : 'warning',
    }, () => genderLimitOptions.find(item => item.value === row.genderLimit)?.label || row.genderLimit),
  },
  {
    title: '状态',
    key: 'isActive',
    width: 100,
    render: row => h(
      NTag,
      {
        type: row.isActive ? 'success' : 'default',
        size: 'small',
        round: true,
      },
      () => row.isActive ? '启用' : '停用',
    ),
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
    width: 180,
    fixed: 'right',
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        type: 'error',
        secondary: true,
        disabled: row.isPreset,
        onClick: () => handleDelete(row),
      }, () => row.isPreset ? '预置项' : '删除'),
    ]),
  },
]

const modalTitle = computed(() => modalType.value === 'create' ? '新建测试项目' : '编辑测试项目')

const modalFields = computed(() => [
  {
    name: 'name',
    label: '项目名称',
    type: 'input' as const,
    placeholder: '请输入项目名称',
  },
  {
    name: 'code',
    label: '项目编码',
    type: 'input' as const,
    placeholder: '请输入唯一编码，如 run_50m',
  },
  {
    name: 'scoreFormatType',
    label: '成绩格式',
    type: 'select' as const,
    options: [...formatTypeOptions],
    placeholder: '请选择成绩格式',
  },
  {
    name: 'unit',
    label: '单位',
    type: 'input' as const,
    placeholder: '请输入单位，如 秒 / cm / 次',
  },
  {
    name: 'minValue',
    label: '最小值',
    type: 'number' as const,
    step: 0.1,
  },
  {
    name: 'maxValue',
    label: '最大值',
    type: 'number' as const,
    step: 0.1,
  },
  {
    name: 'decimalPlaces',
    label: '小数位限制',
    type: 'number' as const,
    min: 0,
    max: 4,
    step: 1,
  },
  {
    name: 'genderLimit',
    label: '性别限制',
    type: 'select' as const,
    options: [...genderLimitOptions],
    placeholder: '请选择性别限制',
  },
  {
    name: 'isActive',
    label: '启用状态',
    type: 'switch' as const,
  },
  {
    name: 'description',
    label: '描述',
    type: 'textarea' as const,
    placeholder: '请输入项目说明与示例',
    rows: 4,
    span: 2 as const,
  },
])

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.isActive = undefined
  handleSearch()
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    description: '',
    scoreFormatType: 'number',
    unit: '',
    minValue: 0,
    maxValue: 100,
    decimalPlaces: 0,
    genderLimit: 'all',
    isActive: true,
  })
  showModal.value = true
}

function handleEdit(row: TestItemResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    description: row.description,
    scoreFormatType: row.scoreFormatType,
    unit: row.unit,
    minValue: row.minValue,
    maxValue: row.maxValue,
    decimalPlaces: row.decimalPlaces,
    genderLimit: row.genderLimit,
    isActive: row.isActive,
  })
  showModal.value = true
}

async function handleSubmit() {
  formLoading.value = true
  try {
    if (modalType.value === 'create') {
      const response = await testItemApi.create(formData)
      if (response.code === 0) {
        message.success('创建成功')
        showModal.value = false
        refresh()
      }
      else {
        message.error(response.message)
      }
    }
    else if (formData.id) {
      const response = await testItemApi.update(formData.id, formData as UpdateTestItemRequest)
      if (response.code === 0) {
        message.success('更新成功')
        showModal.value = false
        refresh()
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

function handleDelete(row: TestItemResp) {
  dialog.warning({
    title: '确认删除',
    content: `确定要删除测试项目「${row.name}」吗？此操作不可恢复。`,
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await testItemApi.delete(row.id)
          if (response.code === 0) {
            message.success('删除成功')
            refresh()
          }
          else {
            message.error(response.message)
          }
        }
        catch (err) {
          message.error(err instanceof Error ? err.message : '删除失败')
        }
      })
    },
  })
}
</script>

<template>
  <DesktopPageShell
    badge="项目配置"
    title="测试项目管理"
    description="把项目说明、成绩格式、分值边界和适用范围收拢到一个页面里，减少录分和统计时的理解成本。"
    helper="建议优先确认 800/1000 米、仰卧起坐、引体向上的适用性别与单位，避免录分时出现错误输入。"
    :stats="pageStats"
    filters-description="支持按项目名称、编码和启用状态筛选，便于快速回到某个项目配置。"
  >
    <template #actions>
      <NButton type="primary" @click="handleCreate">
        添加测试项目
      </NButton>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="项目名称">
            <NInput
              v-model:value="searchForm.name"
              placeholder="请输入项目名称"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="项目编码">
            <NInput
              v-model:value="searchForm.code"
              placeholder="请输入项目编码"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="启用状态">
            <NSelect
              v-model:value="searchForm.isActive"
              clearable
              :options="statusOptions"
              placeholder="请选择状态"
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
          项目列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，预置项目不允许删除，但可以按业务要求停用、调整边界或修改说明。
        </p>
      </div>

      <div class="page-table-tools">
        <span class="page-chip">
          <span class="i-carbon-checkmark" aria-hidden="true" />
          {{ selectedStatusLabel }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-catalog" aria-hidden="true" />
          预置 {{ numberFormatter.format(presetItemCount) }} 项
        </span>
      </div>
    </div>

    <NDataTable
      :columns="columns"
      :data="testItems"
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
      :form-rules="formRules"
      :fields="modalFields"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />
  </DesktopPageShell>
</template>
