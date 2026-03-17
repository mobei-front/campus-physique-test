<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules, TreeOption } from 'naive-ui'
import type { CreateRoleRequest, ListRoleRequest, PermissionGroupResp, RoleResp } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSpace,
  NTag,
  NTree,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { roleApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

const searchForm = reactive<ListRoleRequest>({
  name: '',
  code: '',
  status: undefined,
})

const {
  data: roles,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<RoleResp, ListRoleRequest>({
  requestFn: params => roleApi.list(params),
})

const permissionGroups = ref<PermissionGroupResp[]>([])
const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formRef = ref<FormInst | null>(null)
const formData = reactive<CreateRoleRequest & { id?: string }>({
  name: '',
  code: '',
  description: '',
  type: 'custom',
  sort: 0,
  permissions: [],
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入角色名称', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入角色编码', trigger: 'blur' },
    { pattern: /^[a-z]\w*$/i, message: '编码只能包含字母、数字和下划线，且以字母开头', trigger: 'blur' },
  ],
}

const columns: DataTableColumns<RoleResp> = [
  {
    title: '角色名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '角色编码',
    key: 'code',
    width: 150,
  },
  {
    title: '描述',
    key: 'description',
    ellipsis: { tooltip: true },
  },
  {
    title: '类型',
    key: 'type',
    width: 100,
    render: (row) => {
      const typeMap: Record<string, { type: 'info' | 'warning', label: string }> = {
        system: { type: 'info', label: '系统' },
        custom: { type: 'warning', label: '自定义' },
      }
      const type = typeMap[row.type] || { type: 'warning', label: row.type }
      return h(NTag, { type: type.type, size: 'small' }, () => type.label)
    },
  },
  {
    title: '预置保护',
    key: 'preset',
    width: 100,
    render: row => row.type === 'system'
      ? h(NTag, { type: 'info', size: 'small', round: true }, () => '预置')
      : h(NTag, { type: 'default', size: 'small', round: true }, () => '自定义'),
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
    title: '用户数',
    key: 'userCount',
    width: 100,
  },
  {
    title: '创建时间',
    key: 'createdAt',
    width: 180,
    render: row => new Date(row.createdAt).toLocaleString(),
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
          disabled: row.type === 'system',
          onClick: () => handleDelete(row.id),
        }, () => '删除'),
      ])
    },
  },
]

const permissionTreeOptions = computed<TreeOption[]>(() => {
  return permissionGroups.value.map(group => ({
    key: group.group,
    label: group.group,
    children: group.permissions.map(p => ({
      key: p.code,
      label: p.name,
    })),
  }))
})

const checkedKeys = computed({
  get: () => formData.permissions || [],
  set: (val: string[]) => {
    formData.permissions = val
  },
})

const modalTitle = computed(() => modalType.value === 'create' ? '新建角色' : '编辑角色')

async function fetchPermissions() {
  if (permissionGroups.value.length > 0)
    return

  try {
    const response = await roleApi.permissions()
    if (response.code === 0 && response.data) {
      permissionGroups.value = response.data
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取权限列表失败')
  }
}

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.name = ''
  searchForm.code = ''
  searchForm.status = undefined
  handleSearch()
}

async function handleCreate() {
  await fetchPermissions()
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    description: '',
    type: 'custom',
    sort: 0,
    permissions: [],
  })
  showModal.value = true
}

async function handleEdit(row: RoleResp) {
  await fetchPermissions()
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    description: row.description,
    type: row.type,
    sort: row.sort,
    permissions: row.permissions || [],
  })
  showModal.value = true
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    try {
      if (modalType.value === 'create') {
        const response = await roleApi.create(formData)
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
        const response = await roleApi.update(formData.id, {
          name: formData.name,
          description: formData.description,
          sort: formData.sort,
          permissions: formData.permissions,
        })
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
  })
}

function handleDelete(id: string) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除该角色吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await roleApi.delete(id)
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
  <NCard title="角色管理" :bordered="false">
    <template #header-extra>
      <NButton type="primary" @click="handleCreate">
        新建角色
      </NButton>
    </template>

    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
        <NFormItem label="角色名称">
          <NInput
            v-model:value="searchForm.name"
            placeholder="请输入角色名称"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="角色编码">
          <NInput
            v-model:value="searchForm.code"
            placeholder="请输入角色编码"
            clearable
            @keyup.enter="handleSearch"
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
        :data="roles"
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
      style="width: 600px"
    >
      <NForm
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="80"
      >
        <NFormItem label="角色名称" path="name">
          <NInput v-model:value="formData.name" placeholder="请输入角色名称" />
        </NFormItem>
        <NFormItem label="角色编码" path="code">
          <NInput
            v-model:value="formData.code"
            placeholder="请输入角色编码"
            :disabled="modalType === 'edit' || formData.type === 'system'"
          />
        </NFormItem>
        <NFormItem label="描述" path="description">
          <NInput
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入角色描述"
          />
        </NFormItem>
        <NFormItem label="权限配置">
          <div class="permission-tree">
            <NTree
              v-model:checked-keys="checkedKeys"
              :data="permissionTreeOptions"
              checkable
              cascade
              selectable
              block-line
            />
          </div>
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </NCard>
</template>

<style scoped>
.permission-tree {
  max-height: 300px;
  overflow: auto;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  padding: 8px;
  width: 100%;
}
</style>
