<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { CreateTermRequest, ListTermRequest, TermResp, UpdateTermRequest } from '@/api'
import {
  NButton,
  NCard,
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
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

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

const searchForm = reactive<ListTermRequest>({
  name: '',
  code: '',
  status: undefined,
  startDate: undefined,
  endDate: undefined,
})

// 用于 NDatePicker 的响应式日期值
const startDateValue = ref<any>(null)
const endDateValue = ref<any>(null)

// 监听日期变化，同步到 searchForm
watch(startDateValue, (newValue) => {
  searchForm.startDate = newValue || undefined
})

watch(endDateValue, (newValue) => {
  searchForm.endDate = newValue || undefined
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
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入学期名称', trigger: 'blur' },
    { min: 1, max: 50, message: '学期名称长度为1-50个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入学期编码', trigger: 'blur' },
    { min: 1, max: 20, message: '学期编码长度为1-20个字符', trigger: 'blur' },
  ],
  startDate: [
    { required: true, message: '请选择开始日期', trigger: 'change' },
  ],
  endDate: [
    { required: true, message: '请选择结束日期', trigger: 'change' },
  ],
}

const columns: DataTableColumns<TermResp> = [
  {
    title: '学期名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '学期编码',
    key: 'code',
    ellipsis: { tooltip: true },
  },
  {
    title: '开始日期',
    key: 'startDate',
    width: 150,
    render: row => dateFormatter.format(new Date(row.startDate)),
  },
  {
    title: '结束日期',
    key: 'endDate',
    width: 150,
    render: row => dateFormatter.format(new Date(row.endDate)),
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => {
      const statusMap: Record<number, { type: 'success' | 'error', label: string }> = {
        1: { type: 'success', label: '启用' },
        0: { type: 'error', label: '禁用' },
      }
      const status = statusMap[row.status] || { type: 'error', label: '未知' }
      return h(NTag, { type: status.type, size: 'small' }, () => status.label)
    },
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
    render: (row) => {
      return h(NSpace, null, () => [
        h(NButton, {
          size: 'small',
          onClick: () => handleEdit(row),
        }, () => '编辑'),
        h(NButton, {
          size: 'small',
          type: 'error',
          onClick: () => handleDelete(row.id),
        }, () => '删除'),
      ])
    },
  },
]

const modalTitle = computed(() => modalType.value === 'create' ? '新建学期' : '编辑学期')

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = undefined
  startDateValue.value = null
  endDateValue.value = null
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
  })
  showModal.value = true
}

async function handleSubmit() {
  formLoading.value = true

  try {
    if (modalType.value === 'create') {
      const response = await termApi.create(formData)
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
      const response = await termApi.update(formData.id, formData as UpdateTermRequest)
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

function handleDelete(id: string) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除该学期吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await termApi.delete(id)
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

async function getCurrentTerm() {
  await wrap(async () => {
    try {
      const response = await termApi.getCurrent()
      if (response.code === 0 && response.data) {
        message.success(`当前学期：${response.data.name}`)
      }
      else {
        message.error(response.message)
      }
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '获取当前学期失败')
    }
  })
}
</script>

<template>
  <NCard title="学期管理" :bordered="false">
    <template #header-extra>
      <NSpace>
        <NButton type="primary" @click="handleCreate">
          新建学期
        </NButton>
        <NButton @click="getCurrentTerm">
          获取当前学期
        </NButton>
      </NSpace>
    </template>

    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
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
        <NFormItem label="开始日期">
          <NDatePicker
            v-model:value="startDateValue"
            type="date"
            placeholder="请选择开始日期"
            clearable
          />
        </NFormItem>
        <NFormItem label="结束日期">
          <NDatePicker
            v-model:value="endDateValue"
            type="date"
            placeholder="请选择结束日期"
            clearable
          />
        </NFormItem>
        <NFormItem>
          <NSpace>
            <NButton type="primary" @click="handleSearch">
              查询
            </NButton>
            <NButton @click="handleReset">
              重置
            </NButton>
          </NSpace>
        </NFormItem>
      </NForm>

      <NDataTable
        :columns="columns"
        :data="terms"
        :loading="loading"
        :pagination="pagination"
        :scroll-x="1200"
        remote
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </NSpace>

    <FormModal
      v-model:show="showModal"
      :title="modalTitle"
      :loading="formLoading"
      :form-model="formData"
      :form-rules="formRules"
      :fields="[
        {
          name: 'name',
          label: '学期名称',
          type: 'input',
          placeholder: '请输入学期名称',
        },
        {
          name: 'code',
          label: '学期编码',
          type: 'input',
          placeholder: '请输入学期编码',
        },
        {
          name: 'startDate',
          label: '开始日期',
          type: 'date',
          placeholder: '请选择开始日期',
        },
        {
          name: 'endDate',
          label: '结束日期',
          type: 'date',
          placeholder: '请选择结束日期',
        },
      ]"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />
  </NCard>
</template>
