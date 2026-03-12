<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import type { CreateTermRequest, ListTermRequest, TermResp, UpdateTermRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NDatePicker,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref, watch } from 'vue'
import { termApi } from '@/api'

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

// 用于 NDatePicker 的响应式日期值（日期范围）
const dateRangeValue = ref<any>(null)

// 监听日期范围变化，同步到 searchForm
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
const formRef = ref<FormInst | null>(null)
const formLoading = ref(false)
const formData = reactive<CreateTermRequest & { id?: string }>({
  name: '',
  code: '',
  startDate: '',
  endDate: '',
})

// 日期范围值，用于模态框中的日期范围选择器
const dateRange = ref<any>(null)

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

const modalTitle = computed(() => '编辑学期')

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



function handleEdit(row: TermResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    startDate: row.startDate,
    endDate: row.endDate,
  })
  // 将开始日期和结束日期转换为日期范围值
  dateRange.value = [row.startDate, row.endDate]
  showModal.value = true
}

async function handleSubmit() {
  // 从日期范围中更新开始日期和结束日期
  if (dateRange.value && dateRange.value.length === 2) {
    formData.startDate = dateRange.value[0]
    formData.endDate = dateRange.value[1]
  }

  formLoading.value = true

  try {
    // 验证表单
    await formRef.value?.validate()

    if (formData.id) {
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
      <NButton @click="getCurrentTerm">
        获取当前学期
      </NButton>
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
        <NFormItem label="日期范围">
          <NDatePicker
            v-model:value="dateRangeValue"
            type="daterange"
            placeholder="请选择日期范围"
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

    <NModal
      v-model:show="showModal"
      :title="modalTitle"
      preset="card"
      style="width: 500px"
    >
      <NForm
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="100"
      >
        <NFormItem label="学期名称" path="name">
          <NInput
            v-model:value="formData.name"
            placeholder="请输入学期名称"
          />
        </NFormItem>
        <NFormItem label="学期编码" path="code">
          <NInput
            v-model:value="formData.code"
            placeholder="请输入学期编码"
          />
        </NFormItem>
        <NFormItem label="日期范围">
          <NDatePicker
            v-model:value="dateRange"
            type="daterange"
            placeholder="请选择日期范围"
          />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="formLoading" @click="handleSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </NCard>
</template>
