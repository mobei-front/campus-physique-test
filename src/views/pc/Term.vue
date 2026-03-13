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
          type: 'error',
          onClick: () => handleDelete(row.id),
        }, () => '删除'),
      ])
    },
  },
]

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


  </NCard>
</template>
