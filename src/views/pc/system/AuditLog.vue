<script setup lang="ts">
import type { DataTableColumns } from 'naive-ui'
import type { AuditLogResp, ListAuditLogRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NDatePicker,
  NDescriptions,
  NDescriptionsItem,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSelect,
  NSpace,
  NTag,
} from 'naive-ui'
import { h, reactive, ref } from 'vue'
import { auditLogApi } from '@/api'
import { useTable } from '@/composables/useTable'

const searchForm = reactive<ListAuditLogRequest>({
  traceId: '',
  userName: '',
  method: undefined,
  action: '',
  status: undefined,
  startTime: undefined,
  endTime: undefined,
})

const {
  data: logs,
  loading,
  pagination,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<AuditLogResp, ListAuditLogRequest>({
  requestFn: params => auditLogApi.list(params),
})

const showDetail = ref(false)
const currentLog = ref<AuditLogResp | null>(null)

const methodOptions = [
  { label: 'GET', value: 'GET' },
  { label: 'POST', value: 'POST' },
  { label: 'PUT', value: 'PUT' },
  { label: 'DELETE', value: 'DELETE' },
  { label: 'PATCH', value: 'PATCH' },
]

const statusOptions = [
  { label: '成功', value: 'success' },
  { label: '失败', value: 'error' },
]

const columns: DataTableColumns<AuditLogResp> = [
  {
    title: '追踪ID',
    key: 'traceId',
    width: 180,
    ellipsis: { tooltip: true },
  },
  {
    title: '用户',
    key: 'userName',
    width: 120,
  },
  {
    title: '方法',
    key: 'method',
    width: 80,
    render: (row) => {
      const colorMap: Record<string, string> = {
        GET: 'success',
        POST: 'info',
        PUT: 'warning',
        DELETE: 'error',
        PATCH: 'warning',
      }
      return h(NTag, { type: colorMap[row.method] as any || 'default', size: 'small' }, () => row.method)
    },
  },
  {
    title: '路径',
    key: 'path',
    ellipsis: { tooltip: true },
  },
  {
    title: '操作',
    key: 'action',
    width: 100,
  },
  {
    title: '资源',
    key: 'resource',
    width: 120,
    ellipsis: { tooltip: true },
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render: (row) => {
      const statusMap: Record<string, { type: 'success' | 'error', label: string }> = {
        success: { type: 'success', label: '成功' },
        error: { type: 'error', label: '失败' },
      }
      const status = statusMap[row.status] || { type: 'error', label: row.status }
      return h(NTag, { type: status.type, size: 'small' }, () => status.label)
    },
  },
  {
    title: '状态码',
    key: 'statusCode',
    width: 80,
  },
  {
    title: 'IP',
    key: 'clientIp',
    width: 140,
  },
  {
    title: '耗时(ms)',
    key: 'latency',
    width: 100,
    render: row => row.latency?.toFixed(2) ?? '-',
  },
  {
    title: '时间',
    key: 'createdAt',
    width: 180,
    render: row => new Date(row.createdAt).toLocaleString(),
  },
  {
    title: '操作',
    key: 'actions',
    width: 80,
    fixed: 'right',
    render: (row) => {
      return h(NButton, {
        size: 'small',
        onClick: () => handleViewDetail(row),
      }, () => '详情')
    },
  },
]

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  Object.assign(searchForm, {
    traceId: '',
    userName: '',
    method: undefined,
    action: '',
    status: undefined,
    startTime: undefined,
    endTime: undefined,
  })
  handleSearch()
}

function handleViewDetail(row: AuditLogResp) {
  currentLog.value = row
  showDetail.value = true
}

function handleDateRangeChange(value: [number, number] | null) {
  if (value) {
    searchForm.startTime = new Date(value[0]).toISOString()
    searchForm.endTime = new Date(value[1]).toISOString()
  }
  else {
    searchForm.startTime = undefined
    searchForm.endTime = undefined
  }
}

function formatJson(str: string | undefined | null): string {
  if (!str)
    return ''
  try {
    return JSON.stringify(JSON.parse(str), null, 2)
  }
  catch {
    return str
  }
}
</script>

<template>
  <NCard title="审计日志" :bordered="false">
    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
        <NFormItem label="追踪ID">
          <NInput
            v-model:value="searchForm.traceId"
            placeholder="请输入追踪ID"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="用户名">
          <NInput
            v-model:value="searchForm.userName"
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="方法">
          <NSelect
            v-model:value="searchForm.method"
            :options="methodOptions"
            placeholder="选择方法"
            clearable
            style="width: 120px"
          />
        </NFormItem>
        <NFormItem label="状态">
          <NSelect
            v-model:value="searchForm.status"
            :options="statusOptions"
            placeholder="选择状态"
            clearable
            style="width: 100px"
          />
        </NFormItem>
        <NFormItem label="时间范围">
          <NDatePicker
            type="datetimerange"
            clearable
            @update:value="handleDateRangeChange"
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
        :data="logs"
        :loading="loading"
        :pagination="pagination"
        :scroll-x="1500"
        remote
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </NSpace>

    <NModal
      v-model:show="showDetail"
      title="审计日志详情"
      preset="card"
      style="width: 800px"
    >
      <NDescriptions
        v-if="currentLog"
        :column="2"
        bordered
        label-placement="left"
      >
        <NDescriptionsItem label="追踪ID">
          {{ currentLog.traceId }}
        </NDescriptionsItem>
        <NDescriptionsItem label="SpanID">
          {{ currentLog.spanId }}
        </NDescriptionsItem>
        <NDescriptionsItem label="用户">
          {{ currentLog.userName || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="用户ID">
          {{ currentLog.userId || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="方法">
          {{ currentLog.method }}
        </NDescriptionsItem>
        <NDescriptionsItem label="状态码">
          {{ currentLog.statusCode }}
        </NDescriptionsItem>
        <NDescriptionsItem label="路径" :span="2">
          {{ currentLog.path }}
        </NDescriptionsItem>
        <NDescriptionsItem label="查询参数" :span="2">
          {{ currentLog.query || '-' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="操作">
          {{ currentLog.action }}
        </NDescriptionsItem>
        <NDescriptionsItem label="资源">
          {{ currentLog.resource }}{{ currentLog.resourceId ? ` / ${currentLog.resourceId}` : '' }}
        </NDescriptionsItem>
        <NDescriptionsItem label="状态">
          {{ currentLog.status }}
        </NDescriptionsItem>
        <NDescriptionsItem label="耗时">
          {{ currentLog.latency?.toFixed(2) ?? '-' }}ms
        </NDescriptionsItem>
        <NDescriptionsItem label="IP地址">
          {{ currentLog.clientIp }}
        </NDescriptionsItem>
        <NDescriptionsItem label="创建时间">
          {{ new Date(currentLog.createdAt).toLocaleString() }}
        </NDescriptionsItem>
        <NDescriptionsItem label="User-Agent" :span="2">
          {{ currentLog.userAgent }}
        </NDescriptionsItem>
        <NDescriptionsItem v-if="currentLog.errorMsg" label="错误信息" :span="2">
          {{ currentLog.errorMsg }}
        </NDescriptionsItem>
        <NDescriptionsItem v-if="currentLog.requestBody" label="请求体" :span="2">
          <pre class="code-block">{{ formatJson(currentLog.requestBody) }}</pre>
        </NDescriptionsItem>
      </NDescriptions>
    </NModal>
  </NCard>
</template>

<style scoped>
.code-block {
  margin: 0;
  padding: 8px;
  background: var(--n-color-modal);
  border-radius: 4px;
  font-size: 12px;
  overflow: auto;
  max-height: 200px;
}
</style>
