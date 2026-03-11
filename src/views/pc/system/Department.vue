<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules, TreeOption } from 'naive-ui'
import type { CreateDepartmentRequest, DepartmentTreeResp } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NModal,
  NSpace,
  NTag,
  NTree,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { departmentApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

const departmentTree = ref<DepartmentTreeResp[]>([])
const loading = ref(false)
const selectedNode = ref<DepartmentTreeResp | null>(null)

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formRef = ref<FormInst | null>(null)
const formData = reactive<CreateDepartmentRequest & { id?: string }>({
  name: '',
  code: '',
  parentId: undefined,
  sort: 0,
  description: '',
  leaderId: undefined,
  leaderName: '',
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入部门编码', trigger: 'blur' },
  ],
}

const treeOptions = computed<TreeOption[]>(() => {
  return convertToTreeOptions(departmentTree.value)
})

function convertToTreeOptions(departments: DepartmentTreeResp[]): TreeOption[] {
  return departments.map(dept => ({
    key: dept.id,
    label: `${dept.name} (${dept.userCount})`,
    children: dept.children?.length ? convertToTreeOptions(dept.children) : undefined,
  }))
}

const columns: DataTableColumns<DepartmentTreeResp> = [
  {
    title: '部门名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '部门编码',
    key: 'code',
    width: 150,
  },
  {
    title: '负责人',
    key: 'leaderName',
    width: 120,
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
    title: '操作',
    key: 'actions',
    width: 200,
    fixed: 'right',
    render: (row) => {
      return h(NSpace, null, () => [
        h(NButton, {
          size: 'small',
          onClick: () => handleCreateChild(row),
        }, () => '添加子部门'),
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

async function loadTree() {
  loading.value = true
  try {
    const response = await departmentApi.tree()
    if (response.code === 0 && response.data) {
      departmentTree.value = response.data
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '加载部门树失败')
  }
  finally {
    loading.value = false
  }
}

function handleNodeSelect(keys: string[]) {
  if (keys.length > 0 && keys[0]) {
    const node = findNodeById(departmentTree.value, keys[0])
    selectedNode.value = node
  }
  else {
    selectedNode.value = null
  }
}

function findNodeById(nodes: DepartmentTreeResp[], id: string): DepartmentTreeResp | null {
  for (const node of nodes) {
    if (node.id === id)
      return node
    if (node.children?.length) {
      const found = findNodeById(node.children, id)
      if (found)
        return found
    }
  }
  return null
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    parentId: undefined,
    sort: 0,
    description: '',
    leaderId: undefined,
    leaderName: '',
  })
  showModal.value = true
}

function handleCreateChild(row: DepartmentTreeResp) {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    name: '',
    code: '',
    parentId: row.id,
    sort: 0,
    description: '',
    leaderId: undefined,
    leaderName: '',
  })
  showModal.value = true
}

function handleEdit(row: DepartmentTreeResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    name: row.name,
    code: row.code,
    parentId: row.parentId ?? undefined,
    sort: row.sort,
    description: row.description,
    leaderId: row.leaderId ?? undefined,
    leaderName: row.leaderName,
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
        const response = await departmentApi.create(formData)
        if (response.code === 0) {
          message.success('创建成功')
          showModal.value = false
          loadTree()
        }
        else {
          message.error(response.message)
        }
      }
      else if (formData.id) {
        const response = await departmentApi.update(formData.id, formData)
        if (response.code === 0) {
          message.success('更新成功')
          showModal.value = false
          loadTree()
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
    content: '确定要删除该部门吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await departmentApi.delete(id)
          if (response.code === 0) {
            message.success('删除成功')
            loadTree()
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

loadTree()
</script>

<template>
  <NCard title="部门管理" :bordered="false">
    <template #header-extra>
      <NButton type="primary" @click="handleCreate">
        新建部门
      </NButton>
    </template>

    <div class="department-layout">
      <div class="department-tree">
        <NTree
          :data="treeOptions"
          :loading="loading"
          block-line
          selectable
          @update:selected-keys="handleNodeSelect"
        />
      </div>

      <div class="department-content">
        <NDataTable
          v-if="selectedNode?.children?.length"
          :columns="columns"
          :data="selectedNode.children"
          :loading="loading"
          :scroll-x="1000"
        />
        <div v-else class="empty-tip">
          请从左侧选择部门查看详情
        </div>
      </div>
    </div>

    <NModal
      v-model:show="showModal"
      :title="modalType === 'create' ? '新建部门' : '编辑部门'"
      preset="card"
      style="width: 500px"
    >
      <NForm
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="80"
      >
        <NFormItem label="部门名称" path="name">
          <NInput v-model:value="formData.name" placeholder="请输入部门名称" />
        </NFormItem>
        <NFormItem label="部门编码" path="code">
          <NInput
            v-model:value="formData.code"
            placeholder="请输入部门编码"
            :disabled="modalType === 'edit'"
          />
        </NFormItem>
        <NFormItem label="排序" path="sort">
          <NInputNumber v-model:value="formData.sort" :min="0" />
        </NFormItem>
        <NFormItem label="负责人" path="leaderName">
          <NInput v-model:value="formData.leaderName" placeholder="请输入负责人姓名" />
        </NFormItem>
        <NFormItem label="描述" path="description">
          <NInput
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入部门描述"
          />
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
.department-layout {
  display: flex;
  gap: 16px;
  height: calc(100vh - 200px);
}

.department-tree {
  width: 280px;
  border: 1px solid var(--n-border-color);
  border-radius: 4px;
  padding: 12px;
  overflow: auto;
}

.department-content {
  flex: 1;
  overflow: auto;
}

.empty-tip {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: var(--n-text-color-3);
}
</style>
