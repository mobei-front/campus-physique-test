<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { ClassResp, CreateClassRequest, ListClassRequest, UpdateClassRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { classApi, departmentApi } from '@/api'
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

const searchForm = reactive<ListClassRequest>({
  name: '',
  code: '',
  departmentId: '',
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

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const formData = reactive<CreateClassRequest & { id?: string }>({
  name: '',
  code: '',
  departmentId: '',
  headTeacherId: '',
})

const departments = ref<Array<{ id: string, name: string }>>([])

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入班级名称', trigger: 'blur' },
    { min: 1, max: 50, message: '班级名称长度为1-50个字符', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入班级编码', trigger: 'blur' },
    { min: 1, max: 20, message: '班级编码长度为1-20个字符', trigger: 'blur' },
  ],
  departmentId: [
    { required: true, message: '请选择部门', trigger: 'change' },
  ],
}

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
    title: '班主任',
    key: 'headTeacherName',
    ellipsis: { tooltip: true },
  },
  {
    title: '学生人数',
    key: 'studentCount',
    width: 100,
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

const modalTitle = computed(() => modalType.value === 'create' ? '新建班级' : '编辑班级')

const departmentOptions = computed(() => {
  return departments.value.map(dept => ({
    label: dept.name,
    value: dept.id,
  }))
})

async function fetchDepartments() {
  if (departments.value.length > 0)
    return

  try {
    const response = await departmentApi.list()
    if (response.code === 0 && response.data && response.data.list) {
      departments.value = response.data.list.map((dept: any) => ({ id: dept.id, name: dept.name }))
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取部门列表失败')
  }
}

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.departmentId = ''
  searchForm.status = undefined
  handleSearch()
}

function handleCreate() {
  fetchDepartments()
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    departmentId: '',
    headTeacherId: '',
  })
  showModal.value = true
}

function handleEdit(row: ClassResp) {
  fetchDepartments()
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    departmentId: row.departmentId,
    headTeacherId: row.headTeacherId || '',
  })
  showModal.value = true
}

async function handleSubmit() {
  formLoading.value = true

  try {
    if (modalType.value === 'create') {
      const response = await classApi.create(formData)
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
      const response = await classApi.update(formData.id, formData as UpdateClassRequest)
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
    content: '确定要删除该班级吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await classApi.delete(id)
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
  <NCard title="班级管理" :bordered="false">
    <template #header-extra>
      <NButton type="primary" @click="handleCreate">
        新建班级
      </NButton>
    </template>

    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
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
        :data="classes"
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
          label: '班级名称',
          type: 'input',
          placeholder: '请输入班级名称',
        },
        {
          name: 'code',
          label: '班级编码',
          type: 'input',
          placeholder: '请输入班级编码',
        },
        {
          name: 'departmentId',
          label: '所属部门',
          type: 'select',
          placeholder: '请选择部门',
          options: departmentOptions,
        },
        {
          name: 'headTeacherId',
          label: '班主任',
          type: 'input',
          placeholder: '请输入班主任ID',
        },
      ]"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />
  </NCard>
</template>
