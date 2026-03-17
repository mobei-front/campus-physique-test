<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import type { CreateUserRequest, DepartmentTreeResp, ListUserRequest, RoleSimpleResp, UserResp } from '@/api'
import {
  NButton,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSelect,
  NSpace,
  NTag,
} from 'naive-ui'
import { computed, h, reactive, ref } from 'vue'
import { casbinApi, departmentApi, roleApi, userApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'
import { usePermissionStore } from '@/stores'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const permissionStore = usePermissionStore()
const numberFormatter = new Intl.NumberFormat('zh-CN')

const dateTimeFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const statusOptions = [
  { label: '启用中', value: 1 },
  { label: '已停用', value: 0 },
]

const searchForm = reactive<ListUserRequest>({
  userName: '',
  email: '',
  status: undefined,
})

const {
  data: users,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<UserResp, ListUserRequest>({
  requestFn: params => userApi.list(params),
})

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formRef = ref<FormInst | null>(null)
const formData = reactive<CreateUserRequest & { id?: string }>({
  userName: '',
  email: '',
  password: '',
  nickName: '',
  phone: '',
})

const showRoleModal = ref(false)
const roleFormRef = ref<FormInst | null>(null)
const roleFormData = reactive({
  userId: '',
  userName: '',
  roleCode: '',
  departmentId: '',
})
const roles = ref<RoleSimpleResp[]>([])
const departmentOptions = ref<Array<{ label: string, value: string }>>([])

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const enabledUserCount = computed(() => users.value.filter(user => user.status === 1).length)
const selectedStatusLabel = computed(() => {
  return statusOptions.find(item => item.value === searchForm.status)?.label || '全部状态'
})
const activeFilterCount = computed(() => {
  return [searchForm.userName, searchForm.email, searchForm.status]
    .filter(value => value !== '' && value !== undefined && value !== null)
    .length
})

const pageStats = computed(() => [
  {
    label: '用户总量',
    value: numberFormatter.format(totalCount.value),
    hint: '当前筛选命中的账号数量',
    icon: 'i-carbon-user-multiple',
  },
  {
    label: '启用账号',
    value: numberFormatter.format(enabledUserCount.value),
    hint: '当前页可正常登录与使用的账号',
    icon: 'i-carbon-checkmark-filled',
  },
  {
    label: '部门上下文',
    value: permissionStore.activeDepartment?.name || '未选择',
    hint: '分配角色时会默认沿用当前部门',
    icon: 'i-carbon-building',
  },
  {
    label: '筛选状态',
    value: activeFilterCount.value > 0 ? `${activeFilterCount.value} 项` : '默认视图',
    hint: activeFilterCount.value > 0 ? '当前列表已按用户名、邮箱或状态收窄' : '可按账号信息快速定位目标用户',
    icon: 'i-carbon-filter',
  },
])

const formRules: FormRules = {
  userName: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 3, max: 50, message: '用户名长度为3-50个字符', trigger: 'blur' },
  ],
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    { type: 'email', message: '请输入有效的邮箱地址', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 20, message: '密码长度为6-20个字符', trigger: 'blur' },
  ],
}

const roleFormRules: FormRules = {
  roleCode: [
    { required: true, message: '请选择角色', trigger: 'change' },
  ],
  departmentId: [
    { required: true, message: '请选择部门', trigger: 'change' },
  ],
}

const columns: DataTableColumns<UserResp> = [
  {
    title: '用户名',
    key: 'userName',
    ellipsis: { tooltip: true },
  },
  {
    title: '昵称',
    key: 'nickName',
    ellipsis: { tooltip: true },
  },
  {
    title: '邮箱',
    key: 'email',
    ellipsis: { tooltip: true },
  },
  {
    title: '手机号',
    key: 'phone',
    ellipsis: { tooltip: true },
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
      return h(NTag, { type: status.type, size: 'small', round: true }, () => status.label)
    },
  },
  {
    title: '角色',
    key: 'role',
    width: 120,
    render: row => h(NTag, { size: 'small', round: true, type: row.role === 'admin' ? 'warning' : 'default' }, () => row.role || '未配置'),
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
    width: 260,
    fixed: 'right',
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        type: 'info',
        secondary: true,
        onClick: () => handleAssignRole(row),
      }, () => '分配角色'),
      h(NButton, {
        size: 'small',
        type: 'error',
        secondary: true,
        onClick: () => handleDelete(row.id),
      }, () => '删除'),
    ]),
  },
]

const modalTitle = computed(() => modalType.value === 'create' ? '新建用户' : '编辑用户')

const roleOptions = computed(() => {
  return roles.value.map(role => ({
    label: `${role.name} (${role.code})`,
    value: role.code,
  }))
})

async function fetchRoles() {
  if (roles.value.length > 0)
    return

  try {
    const response = await roleApi.all()
    if (response.code === 0 && response.data) {
      roles.value = response.data
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取角色列表失败')
  }
}

async function fetchDepartments() {
  if (departmentOptions.value.length > 0)
    return

  try {
    const response = await departmentApi.tree()
    if (response.code === 0 && response.data) {
      departmentOptions.value = flattenDepartments(response.data)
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
  searchForm.userName = ''
  searchForm.email = ''
  searchForm.status = undefined
  handleSearch()
}

function handleCreate() {
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    userName: '',
    email: '',
    password: '',
    nickName: '',
    phone: '',
  })
  showModal.value = true
}

function handleEdit(row: UserResp) {
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    userName: row.userName,
    email: row.email,
    password: '',
    nickName: row.nickName,
    phone: row.phone,
  })
  showModal.value = true
}

async function handleAssignRole(row: UserResp) {
  await Promise.all([fetchRoles(), fetchDepartments()])
  Object.assign(roleFormData, {
    userId: row.id,
    userName: row.userName,
    roleCode: '',
    departmentId: permissionStore.currentDepartmentId || departmentOptions.value[0]?.value || '',
  })
  showRoleModal.value = true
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
        const response = await userApi.create(formData)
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
        const response = await userApi.update(formData.id, {
          nickName: formData.nickName,
          phone: formData.phone,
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

async function handleRoleSubmit() {
  try {
    await roleFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    try {
      const response = await casbinApi.assignRole({
        userId: roleFormData.userId,
        roleCode: roleFormData.roleCode,
        departmentId: roleFormData.departmentId,
      })
      if (response.code === 0) {
        message.success('角色分配成功')
        showRoleModal.value = false
        refresh()
      }
      else {
        message.error(response.message)
      }
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '角色分配失败')
    }
  })
}

function handleDelete(id: string) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除该用户吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await userApi.delete(id)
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

function flattenDepartments(nodes: DepartmentTreeResp[], depth = 0): Array<{ label: string, value: string }> {
  return nodes.flatMap((node) => {
    const prefix = depth > 0 ? `${'　'.repeat(depth)}└ ` : ''
    return [
      { label: `${prefix}${node.name}`, value: node.id },
      ...flattenDepartments(node.children || [], depth + 1),
    ]
  })
}
</script>

<template>
  <DesktopPageShell
    badge="权限协作"
    title="用户管理"
    description="统一维护账号、基础资料和角色分配，并保留原有权限逻辑，让部门上下文与账号操作更顺手。"
    helper="如果当前启用了部门上下文，分配角色时会默认带上当前部门，减少重复选择。"
    :stats="pageStats"
    filters-description="支持按用户名和邮箱快速检索账号，适合在用户量上来后做精确定位。"
  >
    <template #actions>
      <NButton type="primary" @click="handleCreate">
        新建用户
      </NButton>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="用户名">
            <NInput
              v-model:value="searchForm.userName"
              placeholder="请输入用户名"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput
              v-model:value="searchForm.email"
              placeholder="请输入邮箱"
              clearable
              @keyup.enter="handleSearch"
            />
          </NFormItem>
          <NFormItem label="账号状态">
            <NSelect
              v-model:value="searchForm.status"
              :options="statusOptions"
              placeholder="请选择状态"
              clearable
            />
          </NFormItem>
        </div>

        <div class="page-filter-actions">
          <div class="page-filter-actions-main">
            <NButton type="primary" @click="handleSearch">
              查询
            </NButton>
            <NButton @click="handleReset">
              重置
            </NButton>
          </div>

          <div class="page-filter-meta">
            <span class="page-chip">
              <span class="i-carbon-filter" aria-hidden="true" />
              {{ activeFilterCount > 0 ? `已启用 ${activeFilterCount} 个筛选条件` : '当前未启用筛选条件' }}
            </span>
          </div>
        </div>
      </NForm>
    </template>

    <div class="page-table-toolbar">
      <div>
        <h3 class="page-table-title">
          用户列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，支持编辑资料、配置角色和删除账号。
        </p>
      </div>

      <div class="page-table-tools">
        <span class="page-chip">
          <span class="i-carbon-building" aria-hidden="true" />
          {{ permissionStore.activeDepartment?.name || '未选择部门' }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-checkmark" aria-hidden="true" />
          {{ selectedStatusLabel }}
        </span>
      </div>
    </div>

    <NDataTable
      :columns="columns"
      :data="users"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1200"
      class="page-data-table"
      remote
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
    />

    <NModal
      v-model:show="showModal"
      :title="modalTitle"
      preset="card"
      class="form-modal-shell"
    >
      <div class="form-modal-body">
        <div class="user-modal-intro">
          {{ modalType === 'create'
            ? '创建账号时建议先补齐邮箱和昵称，后续再由角色分配决定后台可访问范围。'
            : '这里维护账号基础资料；角色和部门上下文请在“配置角色”里单独处理。' }}
        </div>

        <NForm
          ref="formRef"
          :model="formData"
          :rules="formRules"
          label-placement="top"
          class="form-modal-grid"
        >
          <NFormItem label="用户名" path="userName">
            <NInput
              v-model:value="formData.userName"
              placeholder="请输入用户名"
              :disabled="modalType === 'edit'"
            />
          </NFormItem>
          <NFormItem label="邮箱" path="email">
            <NInput
              v-model:value="formData.email"
              placeholder="请输入邮箱"
              :disabled="modalType === 'edit'"
            />
          </NFormItem>
          <NFormItem v-if="modalType === 'create'" label="密码" path="password">
            <NInput
              v-model:value="formData.password"
              type="password"
              placeholder="请输入密码"
              show-password-on="click"
            />
          </NFormItem>
          <NFormItem label="昵称" path="nickName">
            <NInput v-model:value="formData.nickName" placeholder="请输入昵称" />
          </NFormItem>
          <NFormItem label="手机号" path="phone">
            <NInput v-model:value="formData.phone" placeholder="请输入手机号" />
          </NFormItem>
        </NForm>
      </div>

      <template #footer>
        <NSpace justify="end" class="form-modal-footer">
          <NButton @click="showModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="showRoleModal"
      title="分配角色"
      preset="card"
      class="form-modal-shell"
    >
      <div class="form-modal-body">
        <div class="user-modal-intro">
          为账号选择角色和生效部门。若当前已启用部门上下文，这里会默认带入当前部门，减少重复选择。
        </div>

        <NForm
          ref="roleFormRef"
          :model="roleFormData"
          :rules="roleFormRules"
          label-placement="top"
          class="form-modal-grid"
        >
          <NFormItem label="用户名" class="form-modal-span-2">
            <NInput :value="roleFormData.userName" disabled />
          </NFormItem>
          <NFormItem label="角色" path="roleCode">
            <NSelect
              v-model:value="roleFormData.roleCode"
              :options="roleOptions"
              placeholder="请选择角色"
            />
          </NFormItem>
          <NFormItem label="部门" path="departmentId">
            <NSelect
              v-model:value="roleFormData.departmentId"
              :options="departmentOptions"
              placeholder="请选择部门"
            />
          </NFormItem>
        </NForm>
      </div>

      <template #footer>
        <NSpace justify="end" class="form-modal-footer">
          <NButton @click="showRoleModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleRoleSubmit">
            保存角色
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </DesktopPageShell>
</template>

<style scoped>
.user-modal-intro {
  margin-bottom: 16px;
  padding: 12px 14px;
  border-radius: 18px;
  background: rgba(248, 250, 252, 0.9);
  color: #475569;
  font-size: 13px;
  line-height: 1.7;
}
</style>
