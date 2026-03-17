<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules, TreeOption } from 'naive-ui'
import type { CreateDepartmentRequest, DepartmentResp, DepartmentTreeResp, UpdateDepartmentRequest } from '@/api'
import {
  NButton,
  NCard,
  NDataTable,
  NDescriptions,
  NDescriptionsItem,
  NEmpty,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NModal,
  NSelect,
  NSpace,
  NTag,
  NTree,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { departmentApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'

interface DepartmentFormData {
  name: string
  code: string
  parentId: string | null
  sort: number
  description: string
  leaderName: string
  status: number
}

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

const departmentTree = ref<DepartmentTreeResp[]>([])
const selectedKeys = ref<string[]>([])
const selectedDepartment = ref<DepartmentResp | null>(null)
const childDepartments = ref<DepartmentResp[]>([])
const treeLoading = ref(false)
const detailLoading = ref(false)

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const editingDepartmentId = ref<string | null>(null)
const originalStatus = ref(1)
const formRef = ref<FormInst | null>(null)
const formData = reactive<DepartmentFormData>({
  name: '',
  code: '',
  parentId: null,
  sort: 0,
  description: '',
  leaderName: '',
  status: 1,
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入部门名称', trigger: 'blur' },
    { min: 1, max: 128, message: '部门名称长度需在 1 到 128 个字符之间', trigger: 'blur' },
  ],
  code: [
    { required: true, message: '请输入部门编码', trigger: 'blur' },
    { pattern: /^[A-Z][\w-]*$/i, message: '部门编码需以字母开头，可包含字母、数字、下划线和中划线', trigger: 'blur' },
  ],
}

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 },
]

const treeOptions = computed<TreeOption[]>(() => convertToTreeOptions(departmentTree.value))

const departmentNameMap = computed(() => {
  const map = new Map<string, string>()
  const walk = (nodes: DepartmentTreeResp[]) => {
    nodes.forEach((node) => {
      map.set(node.id, node.name)
      if (node.children?.length) {
        walk(node.children)
      }
    })
  }
  walk(departmentTree.value)
  return map
})

const parentOptions = computed(() => {
  return flattenDepartmentOptions(departmentTree.value, 0, buildExcludedParentIds())
})

const modalTitle = computed(() => modalType.value === 'create' ? '新建部门' : '编辑部门')

const selectedParentName = computed(() => {
  const parentId = selectedDepartment.value?.parentId
  if (!parentId) {
    return '顶级部门'
  }
  return departmentNameMap.value.get(parentId) || '未知部门'
})

const columns: DataTableColumns<DepartmentResp> = [
  {
    title: '部门名称',
    key: 'name',
    ellipsis: { tooltip: true },
  },
  {
    title: '部门编码',
    key: 'code',
    width: 160,
  },
  {
    title: '负责人',
    key: 'leaderName',
    width: 140,
    render: row => row.leaderName || '-',
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: row => renderStatusTag(row.status),
  },
  {
    title: '用户数',
    key: 'userCount',
    width: 100,
  },
  {
    title: '排序',
    key: 'sort',
    width: 100,
  },
  {
    title: '操作',
    key: 'actions',
    width: 240,
    fixed: 'right',
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        type: 'primary',
        ghost: true,
        onClick: () => handleCreate(row.id),
      }, () => '新增下级'),
      h(NButton, {
        size: 'small',
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        type: 'error',
        onClick: () => handleDelete(row.id),
      }, () => '删除'),
    ]),
  },
]

function renderStatusTag(status: number) {
  const statusMap: Record<number, { type: 'success' | 'error', label: string }> = {
    1: { type: 'success', label: '启用' },
    0: { type: 'error', label: '禁用' },
  }
  const currentStatus = statusMap[status] || { type: 'error' as const, label: '未知' }
  return h(NTag, { type: currentStatus.type, size: 'small' }, () => currentStatus.label)
}

function convertToTreeOptions(departments: DepartmentTreeResp[]): TreeOption[] {
  return departments.map(department => ({
    key: department.id,
    label: `${department.name} (${department.userCount})`,
    children: department.children?.length ? convertToTreeOptions(department.children) : undefined,
  }))
}

function flattenDepartmentOptions(
  departments: DepartmentTreeResp[],
  depth = 0,
  excludedIds = new Set<string>(),
): Array<{ label: string, value: string }> {
  return departments.flatMap((department) => {
    const children = flattenDepartmentOptions(department.children || [], depth + 1, excludedIds)
    if (excludedIds.has(department.id)) {
      return children
    }

    const prefix = depth > 0 ? `${'  '.repeat(depth)}└ ` : ''
    return [
      { label: `${prefix}${department.name}`, value: department.id },
      ...children,
    ]
  })
}

function buildExcludedParentIds(): Set<string> {
  if (!editingDepartmentId.value) {
    return new Set<string>()
  }

  const currentNode = findNodeById(departmentTree.value, editingDepartmentId.value)
  const excludedIds = new Set<string>([editingDepartmentId.value])
  if (currentNode) {
    collectDescendantIds(currentNode).forEach(id => excludedIds.add(id))
  }
  return excludedIds
}

function collectDescendantIds(node: DepartmentTreeResp): Set<string> {
  const ids = new Set<string>()
  node.children?.forEach((child) => {
    ids.add(child.id)
    collectDescendantIds(child).forEach(id => ids.add(id))
  })
  return ids
}

function findNodeById(nodes: DepartmentTreeResp[], id: string): DepartmentTreeResp | null {
  for (const node of nodes) {
    if (node.id === id) {
      return node
    }
    if (node.children?.length) {
      const found = findNodeById(node.children, id)
      if (found) {
        return found
      }
    }
  }
  return null
}

function resolveSelectedDepartmentId(preferredId?: string): string | null {
  if (preferredId && findNodeById(departmentTree.value, preferredId)) {
    return preferredId
  }

  const currentSelectedId = selectedDepartment.value?.id || selectedKeys.value[0]
  if (currentSelectedId && findNodeById(departmentTree.value, currentSelectedId)) {
    return currentSelectedId
  }

  return departmentTree.value[0]?.id || null
}

function resetForm(parentId: string | null = null) {
  Object.assign(formData, {
    name: '',
    code: '',
    parentId,
    sort: 0,
    description: '',
    leaderName: '',
    status: 1,
  })
}

function buildDepartmentPayload(): CreateDepartmentRequest | UpdateDepartmentRequest {
  const payload = {
    name: formData.name.trim(),
    code: formData.code.trim(),
    sort: Number(formData.sort || 0),
    parentId: formData.parentId || null,
    description: formData.description.trim() || undefined,
    leaderName: formData.leaderName.trim() || undefined,
  }

  return payload
}

async function loadDepartment(id: string) {
  detailLoading.value = true
  try {
    const [detailResponse, childrenResponse] = await Promise.all([
      departmentApi.get(id),
      departmentApi.children(id),
    ])

    if (detailResponse.code === 0 && detailResponse.data) {
      selectedDepartment.value = detailResponse.data
      selectedKeys.value = [id]
    }

    if (childrenResponse.code === 0) {
      childDepartments.value = childrenResponse.data || []
    }
  }
  catch (err) {
    selectedDepartment.value = null
    childDepartments.value = []
    message.error(err instanceof Error ? err.message : '加载部门详情失败')
  }
  finally {
    detailLoading.value = false
  }
}

async function loadTree(preferredId?: string) {
  treeLoading.value = true
  try {
    const response = await departmentApi.tree()
    if (response.code === 0 && response.data) {
      departmentTree.value = response.data

      const nextSelectedId = resolveSelectedDepartmentId(preferredId)
      if (nextSelectedId) {
        await loadDepartment(nextSelectedId)
      }
      else {
        selectedKeys.value = []
        selectedDepartment.value = null
        childDepartments.value = []
      }
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '加载部门树失败')
  }
  finally {
    treeLoading.value = false
  }
}

function handleNodeSelect(keys: Array<string | number>) {
  const nextId = keys[0]
  if (!nextId) {
    selectedKeys.value = []
    selectedDepartment.value = null
    childDepartments.value = []
    return
  }

  void loadDepartment(String(nextId))
}

function handleCreate(parentId: string | null = null) {
  modalType.value = 'create'
  editingDepartmentId.value = null
  originalStatus.value = 1
  resetForm(parentId)
  showModal.value = true
}

function handleEdit(department?: DepartmentResp) {
  const currentDepartment = department || selectedDepartment.value
  if (!currentDepartment) {
    return
  }

  modalType.value = 'edit'
  editingDepartmentId.value = currentDepartment.id
  originalStatus.value = currentDepartment.status
  Object.assign(formData, {
    name: currentDepartment.name,
    code: currentDepartment.code,
    parentId: currentDepartment.parentId || null,
    sort: currentDepartment.sort,
    description: currentDepartment.description || '',
    leaderName: currentDepartment.leaderName || '',
    status: currentDepartment.status,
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
    const payload = buildDepartmentPayload()

    try {
      if (modalType.value === 'create') {
        const response = await departmentApi.create(payload)
        if (response.code === 0 && response.data) {
          message.success('部门创建成功')
          showModal.value = false
          await loadTree(response.data.id)
        }
        else {
          message.error(response.message)
        }
        return
      }

      if (!editingDepartmentId.value) {
        return
      }

      const response = await departmentApi.update(editingDepartmentId.value, payload)
      if (response.code !== 0) {
        message.error(response.message)
        return
      }

      if (formData.status !== originalStatus.value) {
        const patchResponse = await departmentApi.patch(editingDepartmentId.value, { status: formData.status })
        if (patchResponse.code !== 0) {
          message.warning('部门基本信息已保存，但状态更新失败')
        }
      }

      message.success('部门更新成功')
      showModal.value = false
      await loadTree(editingDepartmentId.value)
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '保存部门失败')
    }
  })
}

function handleDelete(id: string) {
  const preferredId = selectedDepartment.value?.id === id
    ? selectedDepartment.value.parentId || undefined
    : selectedDepartment.value?.id

  dialog.warning({
    title: '确认删除',
    content: '确定要删除该部门吗？如果部门下仍有子部门或成员，后端会直接阻止本次删除。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await departmentApi.delete(id)
          if (response.code === 0) {
            message.success('删除成功')
            await loadTree(preferredId)
          }
          else {
            message.error(response.message)
          }
        }
        catch (err) {
          message.error(err instanceof Error ? err.message : '删除部门失败')
        }
      })
    },
  })
}

void loadTree()
</script>

<template>
  <NCard title="部门管理" :bordered="false">
    <template #header-extra>
      <NSpace>
        <NButton @click="loadTree(selectedDepartment?.id)">
          刷新
        </NButton>
        <NButton type="primary" @click="handleCreate()">
          新建根部门
        </NButton>
        <NButton :disabled="!selectedDepartment" @click="handleCreate(selectedDepartment?.id || null)">
          新建下级部门
        </NButton>
        <NButton :disabled="!selectedDepartment" @click="handleEdit()">
          编辑当前部门
        </NButton>
      </NSpace>
    </template>

    <div class="department-layout">
      <div class="department-tree">
        <div class="panel-title">
          组织树
        </div>
        <NTree
          :data="treeOptions"
          :loading="treeLoading"
          :selected-keys="selectedKeys"
          block-line
          selectable
          @update:selected-keys="handleNodeSelect"
        />
      </div>

      <div class="department-content">
        <template v-if="selectedDepartment">
          <NCard title="部门详情" :bordered="false" size="small">
            <NDescriptions :column="2" label-placement="left">
              <NDescriptionsItem label="部门名称">
                {{ selectedDepartment.name }}
              </NDescriptionsItem>
              <NDescriptionsItem label="部门编码">
                {{ selectedDepartment.code }}
              </NDescriptionsItem>
              <NDescriptionsItem label="上级部门">
                {{ selectedParentName }}
              </NDescriptionsItem>
              <NDescriptionsItem label="负责人">
                {{ selectedDepartment.leaderName || '-' }}
              </NDescriptionsItem>
              <NDescriptionsItem label="排序值">
                {{ selectedDepartment.sort }}
              </NDescriptionsItem>
              <NDescriptionsItem label="用户数">
                {{ selectedDepartment.userCount }}
              </NDescriptionsItem>
              <NDescriptionsItem label="状态">
                <NTag :type="selectedDepartment.status === 1 ? 'success' : 'error'" size="small">
                  {{ selectedDepartment.status === 1 ? '启用' : '禁用' }}
                </NTag>
              </NDescriptionsItem>
              <NDescriptionsItem label="更新时间">
                {{ selectedDepartment.updatedAt || '-' }}
              </NDescriptionsItem>
              <NDescriptionsItem label="部门说明" :span="2">
                {{ selectedDepartment.description || '暂无说明' }}
              </NDescriptionsItem>
            </NDescriptions>
          </NCard>

          <NCard title="下级部门" :bordered="false" size="small" class="child-card">
            <NDataTable
              v-if="childDepartments.length > 0"
              :columns="columns"
              :data="childDepartments"
              :loading="detailLoading"
              :scroll-x="1000"
            />
            <NEmpty
              v-else
              description="当前部门下还没有子部门"
              size="small"
            >
              <template #extra>
                <NButton type="primary" @click="handleCreate(selectedDepartment.id)">
                  创建第一个子部门
                </NButton>
              </template>
            </NEmpty>
          </NCard>
        </template>

        <NEmpty
          v-else
          class="empty-tip"
          description="暂无部门数据，或者请先从左侧选择一个部门"
        >
          <template #extra>
            <NButton type="primary" @click="handleCreate()">
              立即创建根部门
            </NButton>
          </template>
        </NEmpty>
      </div>
    </div>

    <NModal
      v-model:show="showModal"
      :title="modalTitle"
      preset="card"
      style="width: 640px"
    >
      <NForm
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="90"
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
        <NFormItem label="上级部门">
          <NSelect
            v-model:value="formData.parentId"
            :options="parentOptions"
            clearable
            placeholder="不选择则作为顶级部门"
          />
        </NFormItem>
        <NFormItem label="排序值">
          <NInputNumber
            v-model:value="formData.sort"
            :min="0"
            style="width: 100%"
          />
        </NFormItem>
        <NFormItem label="负责人">
          <NInput v-model:value="formData.leaderName" placeholder="请输入负责人姓名" />
        </NFormItem>
        <NFormItem v-if="modalType === 'edit'" label="状态">
          <NSelect
            v-model:value="formData.status"
            :options="statusOptions"
            placeholder="请选择状态"
          />
        </NFormItem>
        <NFormItem label="部门说明">
          <NInput
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入部门说明"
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
  min-height: calc(100vh - 220px);
}

.department-tree {
  width: 300px;
  flex-shrink: 0;
  border: 1px solid var(--n-border-color);
  border-radius: 10px;
  padding: 12px;
  overflow: auto;
  background: var(--n-color);
}

.department-content {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.panel-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 600;
}

.child-card {
  min-height: 320px;
}

.empty-tip {
  height: 100%;
  min-height: 320px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--n-border-color);
  border-radius: 10px;
}

@media (max-width: 960px) {
  .department-layout {
    flex-direction: column;
  }

  .department-tree {
    width: 100%;
  }
}
</style>
