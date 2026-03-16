<script setup lang="ts">
import type { DataTableColumns } from 'naive-ui'
import type { ClassResp, ListClassRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NInput,
  NSelect,
  NSpace,
} from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { classApi, departmentApi } from '@/api'

import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const router = useRouter()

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
  departmentId: undefined,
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

const departments = ref<Array<{ value: string, label: string }>>([])

const columns: DataTableColumns<ClassResp> = [
  {
    title: '班级编码',
    key: 'code',
    width: 50,
  },
  {
    title: '班级名称',
    key: 'name',
    ellipsis: { tooltip: true },
    width: 100,
  },
  {
    title: '所属部门',
    key: 'departmentName',
    width: 60,
    ellipsis: { tooltip: true },
  },
  {
    title: '体育教师',
    key: 'teacherName',
    width: 50,
    ellipsis: { tooltip: true },
  },
  {
    title: '学生人数',
    key: 'studentCount',
    width: 50,
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 80,
    render: row => dateTimeFormatter.format(new Date(row.createdAt)),
  },
  {
    title: '测试人数',
    key: 'testProportion',
    width: 100,
    fixed: 'right',
    render(row) {
      // 确保测试人数能正常显示，避免undefined
      return `${row.testCount ?? 0}/${row.studentCount ?? 0}`
    },
  },
  {
    title: '操作',
    key: 'actions',
    width: 50,
    fixed: 'right',
    render: (row) => {
      return h(NSpace, null, () => [
        h(NButton, {
          size: 'small',
          type: 'primary',
          onClick: () => handleEnter(row.id),
        }, () => '进入'),
      ])
    },
  },
]

const departmentOptions = computed(() => {
  return departments.value.map(dept => ({
    label: dept.label,
    value: dept.value,
  }))
})

async function fetchDepartmentOption() {
  if (departments.value.length > 0)
    return

  try {
    const response = await departmentApi.getOptions()
    if (response.code === 0 && response.data) {
      departments.value = response.data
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
  searchForm.name = null
  searchForm.code = null
  searchForm.departmentId = null
  searchForm.status = undefined
  handleSearch()
}

function handleEnter(id: string) {
  // 跳转到测试成绩页面，并传递班级ID作为路由参数
  router.push({
    path: '/pc/test-results',
    query: { classId: id },
  })
}

onMounted(async () => {
  await fetchDepartmentOption()
})
</script>

<template>
  <NCard title="班级管理" :bordered="false">
    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
        <NFormItem label="班级编码">
          <NInput
            v-model:value="searchForm.code"
            placeholder="请输入班级编码"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="班级名称">
          <NInput
            v-model:value="searchForm.name"
            placeholder="请输入班级名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="所属部门">
          <NSelect
            v-model:value="searchForm.departmentId"
            placeholder="请选择部门"
            :options="departmentOptions"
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
        :scroll-x="1000"
        remote
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </NSpace>
  </NCard>
</template>
