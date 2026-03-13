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
