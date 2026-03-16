<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { CreateTestItemRequest, ListTestItemRequest, TestItemResp, UpdateTestItemRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NInput,
  NSpace,
  NTag,
  NText,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { testItemApi } from '@/api'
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

const statusOptions = [
  { label: '启用', value: true },
  { label: '停用', value: false },
]

const searchForm = reactive<ListTestItemRequest>({
  name: '',
  isActive: null,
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
  requestFn: async (params) => {
    return await testItemApi.list(params)
  },
})
const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const formData = reactive<CreateTestItemRequest & { id?: string }>({
  name: '',
  description: '',
  unit: null,
  minValue: null,
  maxValue: null,
  dataType: null,
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入测试项目名称', trigger: 'blur' },
    { min: 1, max: 50, message: '测试项目名称长度为1-50个字符', trigger: 'blur' },
  ],
  unit: [
    { required: true, message: '请输入单位', trigger: 'blur' },
    { min: 1, max: 10, message: '单位长度为1-10个字符', trigger: 'blur' },
  ],
  dataType: [
    { required: true, message: '请选择数据类型', trigger: 'blur' },
  ],
  minValue: [
    { required: true, message: '请输入最低分', trigger: 'blur' },
  ],
  maxValue: [
    { required: true, message: '请输入最高分', trigger: 'blur' },
  ],
}

const columns: DataTableColumns<TestItemResp> = [
  {
    title: '测试项目名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '最低分',
    key: 'minValue',
  },
  {
    title: '最高分',
    key: 'maxValue',
  },
  {
    title: '单位',
    key: 'unit',
  },
  {
    title: '描述',
    key: 'description',
    width: 100,
    ellipsis: { tooltip: true },
    render: (row) => {
      return h(NText, {
        style: {
          color: 'red',
          whiteSpace: 'nowrap',
        },
      }, () => row.description || '无')
    },
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => {
      return h(NTag, { type: row.isActive ? 'success' : 'error' }, () => row.isActive ? '启用' : '停用')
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

const modalTitle = computed(() => modalType.value === 'create' ? '新建测试项目' : '编辑测试项目')

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.isActive = undefined
  handleSearch()
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    description: '',
    unit: null,
    dataType: null,
    minValue: null,
    maxValue: null,
    isActive: null,
  })
  showModal.value = true
}

function handleEdit(row: TestItemResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    description: row.description,
    unit: row.unit,
    minValue: row.minValue,
    maxValue: row.maxValue,
    isActive: row.isActive,
    dataType: row.dataType,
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

function handleDelete(id: string) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除该测试项目吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await testItemApi.delete(id)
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
  <NCard title="测试项目管理" :bordered="false">
    <template #header-extra>
      <NButton type="primary" @click="handleCreate">
        添加测试项目
      </NButton>
    </template>
    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
        <NFormItem label="测试项目名称">
          <NInput
            v-model:value="searchForm.name"
            placeholder="请输入测试项目名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="状态">
          <NSelect
            v-model:value="searchForm.isActive"
            placeholder="请选择状态"
            :options="statusOptions"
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
        :data="testItems"
        :loading="loading"
        :pagination="pagination"
        :scroll-x="1200"
        remote
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </NSpace>

    <FormModal
      ref="formModalRef"
      v-model:show="showModal"
      :title="modalTitle"
      :loading="formLoading"
      :form-model="formData"
      :form-rules="formRules"
      :fields="[
        {
          name: 'name',
          label: '测试项目名称',
          type: 'input',
          placeholder: '请输入测试项目名称',
        },
        {
          name: 'description',
          label: '描述',
          type: 'textarea',
          placeholder: '请输入描述',
          rows: 3,
        },
        {
          name: 'unit',
          label: '单位',
          type: 'select',
          placeholder: '请选择单位',
          options: [
            { label: '厘米', value: '厘米' },
            { label: '秒', value: '秒' },
            { label: '千克', value: '千克' },
            { label: '个', value: '个' },
            { label: '毫升', value: '毫升' },
            { label: '分', value: '分' },
            { label: '米', value: '米' },
          ],
        },
        {
          name: 'dataType',
          label: '数据类型',
          type: 'select',
          placeholder: '请选择数据类型',
          options: [
            { label: '整数', value: 'integer' },
            { label: '小数', value: 'decimal' },
            { label: '时间', value: 'string' },
          ],
        },
        {
          name: 'minValue',
          label: '最低分',
          type: 'number',
        },
        {
          name: 'maxValue',
          label: '最高分',
          type: 'number',
        },
        {
          name: 'isActive',
          label: '状态',
          type: 'select',
          placeholder: '请选择状态',
          disabled: modalType === 'create',
          options: statusOptions,
        },
      ]"
      @submit="handleSubmit"
    />
  </NCard>
</template>
