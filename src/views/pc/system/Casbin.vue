<script setup lang="ts">
import type { DataTableColumns } from 'naive-ui'
import type {
  CasbinDataPermission,
  CasbinDataPermissionRequest,
  CasbinGrouping,
  CasbinPolicy,
  DepartmentTreeResp,
  RoleSimpleResp,
  UserResp,
} from '@/api'
import {
  NAlert,
  NButton,
  NCard,
  NDataTable,
  NDescriptions,
  NDescriptionsItem,
  NEmpty,
  NForm,
  NFormItem,
  NModal,
  NSelect,
  NSpace,
  NTabPane,
  NTabs,
  NTag,
} from 'naive-ui'
import { computed, h, onMounted, ref } from 'vue'
import { casbinApi, departmentApi, roleApi, userApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useTable } from '@/composables/useTable'
import { usePermissionStore } from '@/stores'

const { message } = useNaiveUIHooks()
const permissionStore = usePermissionStore()
const DEPARTMENT_DOMAIN_PREFIX = /^dept:/

const canReadCasbin = computed(() => {
  return permissionStore.hasAnyPermissionCodes(['casbin:read', 'casbin:write'])
})

const canWriteCasbin = computed(() => {
  return permissionStore.hasPermissionCode('casbin:write')
})

const roleOptions = ref<RoleSimpleResp[]>([])
const departmentOptions = ref<Array<{ label: string, value: string }>>([])
const selectedDepartmentId = ref('')

const casbinInitialized = ref(false)
const policies = ref<CasbinPolicy[]>([])
const groupings = ref<CasbinGrouping[]>([])
const superAdminUserIds = ref<string[]>([])
const loadingOverview = ref(false)

const showUserRoleModal = ref(false)
const selectedUser = ref<UserResp | null>(null)
const selectedUserRoles = ref<string[]>([])
const selectedUserPermissions = ref<CasbinPolicy[]>([])
const selectedUserDataPermissions = ref<CasbinDataPermission[]>([])
const assignRoleCode = ref<string | null>(null)
const userRoleLoading = ref(false)

const selectedRoleCode = ref<string | null>(null)
const selectedRolePermissions = ref<CasbinPolicy[]>([])
const selectedRoleDataPermissions = ref<CasbinDataPermission[]>([])
const rolePermissionLoading = ref(false)
const dataPermissionSaving = ref(false)

const dataPermissionForm = ref<CasbinDataPermissionRequest>({
  roleCode: '',
  departmentId: '',
  resource: 'user',
  action: 'read',
  scopeType: 'current_department',
  selectedDepartmentIds: [],
})

const dataScopeOptions = [
  { label: '仅本人', value: 'self' },
  { label: '当前部门', value: 'current_department' },
  { label: '当前和下级部门', value: 'current_and_children' },
  { label: '当前和上级部门', value: 'current_and_parents' },
  { label: '手动选择部门', value: 'custom_departments' },
]

const dataActionOptions = [
  { label: '读取', value: 'read' },
  { label: '更新', value: 'update' },
  { label: '删除', value: 'delete' },
  { label: '导出', value: 'export' },
]

const {
  data: users,
  loading: userLoading,
  pagination,
  refresh,
  handlePageChange,
  handlePageSizeChange,
} = useTable<UserResp>({
  requestFn: params => userApi.list(params),
  defaultPageSize: 10,
})

const selectedDepartmentDomain = computed(() => {
  return selectedDepartmentId.value ? `dept:${selectedDepartmentId.value}` : ''
})

const selectedDepartmentLabel = computed(() => {
  return departmentOptions.value.find(option => option.value === selectedDepartmentId.value)?.label || '未选择'
})

const filteredPolicies = computed(() => {
  if (!selectedDepartmentDomain.value) {
    return policies.value
  }
  return policies.value.filter(policy => policy.domain === selectedDepartmentDomain.value)
})

const filteredGroupings = computed(() => {
  if (!selectedDepartmentDomain.value) {
    return groupings.value
  }
  return groupings.value.filter(grouping => grouping.domain === selectedDepartmentDomain.value)
})

const userOptions = computed(() => {
  return users.value.map(user => ({
    label: `${user.userName} (${user.nickName || '未设置昵称'})`,
    value: user.id,
  }))
})

const userMap = computed(() => {
  return new Map(users.value.map(user => [user.id, user]))
})

const scopeTypeLabelMap: Record<string, string> = {
  self: '仅本人',
  current_department: '当前部门',
  current_and_children: '当前和下级部门',
  current_and_parents: '当前和上级部门',
  custom_departments: '手动选择部门',
  all: '全部数据',
}

const userColumns = computed<DataTableColumns<UserResp>>(() => [
  {
    title: '用户名',
    key: 'userName',
    minWidth: 140,
  },
  {
    title: '昵称',
    key: 'nickName',
    minWidth: 140,
  },
  {
    title: '邮箱',
    key: 'email',
    minWidth: 220,
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        type: canWriteCasbin.value ? 'primary' : 'default',
        onClick: () => openUserRoleModal(row),
      }, () => canWriteCasbin.value ? '管理角色' : '查看权限'),
    ]),
  },
])

const policyColumns: DataTableColumns<CasbinPolicy> = [
  { title: '主体', key: 'subject', minWidth: 160 },
  { title: '域', key: 'domain', minWidth: 180 },
  { title: '资源', key: 'object', minWidth: 160 },
  { title: '动作', key: 'action', width: 120 },
]

const groupingColumns: DataTableColumns<CasbinGrouping> = [
  { title: '用户', key: 'user', minWidth: 180 },
  { title: '角色', key: 'role', minWidth: 160 },
  { title: '域', key: 'domain', minWidth: 180 },
]

const superAdminColumns = computed<DataTableColumns<{ userId: string }>>(() => {
  const columns: DataTableColumns<{ userId: string }> = [
    {
      title: '用户',
      key: 'userId',
      minWidth: 220,
      render: (row) => {
        const user = userMap.value.get(row.userId)
        return user ? `${user.userName} (${user.nickName || '未设置昵称'})` : row.userId
      },
    },
    {
      title: '用户ID',
      key: 'userId',
      minWidth: 260,
    },
  ]

  if (canWriteCasbin.value) {
    columns.push({
      title: '操作',
      key: 'actions',
      width: 120,
      render: row => h(NButton, {
        size: 'small',
        type: 'error',
        onClick: () => revokeSuperAdmin(row.userId),
      }, () => '撤销'),
    })
  }

  return columns
})

const dataPermissionResourceOptions = computed(() => {
  const resourceSet = new Set<string>()
  permissionStore.allPermissions.forEach((permission) => {
    const [resource] = permission.code.split(':')
    if (resource && resource !== '*') {
      resourceSet.add(resource)
    }
  })

  // `toSorted()` is not available in the current TS lib target.
  // eslint-disable-next-line e18e/prefer-array-to-sorted
  return [...resourceSet]
    .sort((left: string, right: string) => left.localeCompare(right))
    .map((resource: string) => ({
      label: resource,
      value: resource,
    }))
})

const dataPermissionColumns = computed<DataTableColumns<CasbinDataPermission>>(() => {
  const columns: DataTableColumns<CasbinDataPermission> = [
    {
      title: '资源',
      key: 'resource',
      width: 160,
    },
    {
      title: '动作',
      key: 'action',
      width: 100,
    },
    {
      title: '范围',
      key: 'scopeType',
      width: 180,
      render: row => scopeTypeLabelMap[row.scopeType] || row.scopeType,
    },
    {
      title: '手动部门',
      key: 'selectedDepartments',
      minWidth: 220,
      render: row => row.selectedDepartments?.length
        ? row.selectedDepartments.map(department => department.name).join('、')
        : '-',
    },
  ]

  if (canWriteCasbin.value) {
    columns.push({
      title: '操作',
      key: 'actions',
      width: 180,
      render: row => h(NSpace, null, () => [
        h(NButton, {
          size: 'small',
          onClick: () => editDataPermission(row),
        }, () => '编辑'),
        h(NButton, {
          size: 'small',
          type: 'error',
          onClick: () => removeDataPermission(row),
        }, () => '删除'),
      ]),
    })
  }

  return columns
})

async function initializePage() {
  try {
    await Promise.all([
      loadDepartments(),
      loadRoles(),
      refresh(),
    ])

    await Promise.all([
      loadOverview(),
      loadSuperAdmins(),
      loadSelectedRolePermissions(),
    ])
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '初始化 Casbin 页面失败')
  }
}

async function loadDepartments() {
  try {
    const response = await departmentApi.tree()
    if (response.code !== 0 || !response.data) {
      message.error(response.message || '加载部门列表失败')
      return
    }

    departmentOptions.value = flattenDepartments(response.data)
    if (!selectedDepartmentId.value) {
      selectedDepartmentId.value = permissionStore.currentDepartmentId || departmentOptions.value[0]?.value || ''
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载部门列表失败')
  }
}

async function loadRoles() {
  try {
    const response = await roleApi.all()
    if (response.code !== 0 || !response.data) {
      message.error(response.message || '加载角色列表失败')
      return
    }

    roleOptions.value = response.data
    if (!selectedRoleCode.value) {
      selectedRoleCode.value = response.data[0]?.code || null
    }
    await loadSelectedRolePermissions()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载角色列表失败')
  }
}

async function loadOverview() {
  loadingOverview.value = true
  try {
    const [statusResponse, policyResponse, groupingResponse] = await Promise.all([
      casbinApi.status(),
      casbinApi.policies(),
      casbinApi.groupings(),
    ])

    casbinInitialized.value = statusResponse.code === 0 && !!statusResponse.data?.initialized
    policies.value = policyResponse.code === 0 && policyResponse.data ? policyResponse.data.policies : []
    groupings.value = groupingResponse.code === 0 && groupingResponse.data ? groupingResponse.data.groupings : []
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载策略概览失败')
  }
  finally {
    loadingOverview.value = false
  }
}

async function loadSuperAdmins() {
  try {
    const response = await casbinApi.getSuperAdmins()
    superAdminUserIds.value = response.code === 0 && response.data
      ? response.data.users.map(user => user.userId)
      : []
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载超级管理员失败')
  }
}

async function openUserRoleModal(user: UserResp) {
  if (!selectedDepartmentId.value) {
    message.warning('请先选择部门')
    return
  }

  selectedUser.value = user
  assignRoleCode.value = null
  showUserRoleModal.value = true
  await loadSelectedUserAuth()
}

async function loadSelectedUserAuth() {
  if (!selectedUser.value || !selectedDepartmentId.value) {
    return
  }

  userRoleLoading.value = true
  try {
    const [rolesResponse, permissionsResponse, dataPermissionsResponse] = await Promise.all([
      casbinApi.getUserRoles(selectedUser.value.id, selectedDepartmentId.value),
      casbinApi.getUserPermissions(selectedUser.value.id, selectedDepartmentId.value),
      casbinApi.getUserDataPermissions(selectedUser.value.id, selectedDepartmentId.value),
    ])

    selectedUserRoles.value = rolesResponse.code === 0 && rolesResponse.data ? rolesResponse.data.roles : []
    selectedUserPermissions.value = permissionsResponse.code === 0 && permissionsResponse.data
      ? permissionsResponse.data.permissions
      : []
    selectedUserDataPermissions.value = dataPermissionsResponse.code === 0 && dataPermissionsResponse.data
      ? dataPermissionsResponse.data
      : []
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载用户权限失败')
  }
  finally {
    userRoleLoading.value = false
  }
}

async function assignRoleToUser() {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  if (!selectedUser.value || !assignRoleCode.value || !selectedDepartmentId.value) {
    message.warning('请先选择角色')
    return
  }

  try {
    const response = await casbinApi.assignRole({
      userId: selectedUser.value.id,
      roleCode: assignRoleCode.value,
      departmentId: selectedDepartmentId.value,
    })
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('角色分配成功')
    assignRoleCode.value = null
    await Promise.all([loadSelectedUserAuth(), loadOverview()])
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '角色分配失败')
  }
}

async function removeRoleFromUser(roleCode: string) {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  if (!selectedUser.value || !selectedDepartmentId.value) {
    return
  }

  try {
    const response = await casbinApi.removeRole({
      userId: selectedUser.value.id,
      roleCode,
      departmentId: selectedDepartmentId.value,
    })
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('角色移除成功')
    await Promise.all([loadSelectedUserAuth(), loadOverview()])
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '角色移除失败')
  }
}

async function loadSelectedRolePermissions() {
  if (!selectedRoleCode.value || !selectedDepartmentId.value) {
    selectedRolePermissions.value = []
    selectedRoleDataPermissions.value = []
    resetDataPermissionForm()
    return
  }

  rolePermissionLoading.value = true
  try {
    const [permissionResponse, dataPermissionResponse] = await Promise.all([
      casbinApi.getRolePermissions(selectedRoleCode.value, selectedDepartmentId.value),
      casbinApi.getRoleDataPermissions(selectedRoleCode.value, selectedDepartmentId.value),
    ])

    selectedRolePermissions.value = permissionResponse.code === 0 && permissionResponse.data
      ? permissionResponse.data.permissions
      : []
    selectedRoleDataPermissions.value = dataPermissionResponse.code === 0 && dataPermissionResponse.data
      ? dataPermissionResponse.data
      : []
    dataPermissionForm.value.roleCode = selectedRoleCode.value
    dataPermissionForm.value.departmentId = selectedDepartmentId.value
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '加载角色策略失败')
  }
  finally {
    rolePermissionLoading.value = false
  }
}

async function saveDataPermission() {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  if (!selectedRoleCode.value || !selectedDepartmentId.value) {
    message.warning('请先选择角色和部门')
    return
  }

  dataPermissionSaving.value = true
  try {
    const payload: CasbinDataPermissionRequest = {
      ...dataPermissionForm.value,
      roleCode: selectedRoleCode.value,
      departmentId: selectedDepartmentId.value,
      selectedDepartmentIds: dataPermissionForm.value.scopeType === 'custom_departments'
        ? dataPermissionForm.value.selectedDepartmentIds
        : [],
    }

    const response = await casbinApi.addDataPermission(payload)
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('数据权限已保存')
    resetDataPermissionForm()
    await loadSelectedRolePermissions()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '保存数据权限失败')
  }
  finally {
    dataPermissionSaving.value = false
  }
}

function editDataPermission(permission: CasbinDataPermission) {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  dataPermissionForm.value = {
    roleCode: selectedRoleCode.value || permission.roleCode,
    departmentId: selectedDepartmentId.value || permission.domain.replace(DEPARTMENT_DOMAIN_PREFIX, ''),
    resource: permission.resource,
    action: permission.action,
    scopeType: permission.scopeType,
    selectedDepartmentIds: permission.selectedDepartments?.map(department => department.id) || [],
  }
}

async function removeDataPermission(permission: CasbinDataPermission) {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  try {
    const response = await casbinApi.removeDataPermission({
      roleCode: permission.roleCode,
      departmentId: selectedDepartmentId.value,
      resource: permission.resource,
      action: permission.action,
      scopeType: permission.scopeType,
      selectedDepartmentIds: permission.selectedDepartments?.map(department => department.id) || [],
    })
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('数据权限已删除')
    resetDataPermissionForm()
    await loadSelectedRolePermissions()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '删除数据权限失败')
  }
}

function resetDataPermissionForm() {
  dataPermissionForm.value = {
    roleCode: selectedRoleCode.value || '',
    departmentId: selectedDepartmentId.value,
    resource: dataPermissionResourceOptions.value[0]?.value || 'user',
    action: 'read',
    scopeType: 'current_department',
    selectedDepartmentIds: [],
  }
}

async function handleDepartmentChange(value: string) {
  selectedDepartmentId.value = value
  await permissionStore.switchDepartment(value)
  await Promise.all([
    loadOverview(),
    loadSelectedRolePermissions(),
    selectedUser.value ? loadSelectedUserAuth() : Promise.resolve(),
  ])
}

async function setSuperAdmin(userId: string) {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  try {
    const response = await casbinApi.setSuperAdmin({ userId })
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('已设为超级管理员')
    await loadSuperAdmins()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '设置超级管理员失败')
  }
}

async function revokeSuperAdmin(userId: string) {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  try {
    const response = await casbinApi.revokeSuperAdmin({ userId })
    if (response.code !== 0) {
      message.error(response.message)
      return
    }

    message.success('已撤销超级管理员')
    await loadSuperAdmins()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '撤销超级管理员失败')
  }
}

async function reloadPolicies() {
  if (!canWriteCasbin.value) {
    message.warning('当前仅有查看权限')
    return
  }

  try {
    await casbinApi.reload()
    message.success('策略已重新加载')
    await loadOverview()
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '重载策略失败')
  }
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

onMounted(() => {
  initializePage()
})
</script>

<template>
  <NCard title="Casbin 权限管理" :bordered="false">
    <NSpace vertical size="large">
      <NAlert type="info" :show-icon="false">
        角色基础权限在“角色管理”维护，系统会自动同步到 Casbin。本页负责按部门分配角色、查看策略和维护超级管理员。
      </NAlert>
      <NAlert v-if="canReadCasbin && !canWriteCasbin" type="warning" :show-icon="false">
        当前账号只有查看权限，页面中的写操作已自动禁用。
      </NAlert>

      <NSpace justify="space-between" align="center" wrap>
        <NDescriptions :column="3" label-placement="left">
          <NDescriptionsItem label="Casbin 状态">
            <NTag :type="casbinInitialized ? 'success' : 'warning'">
              {{ casbinInitialized ? '已初始化' : '未初始化' }}
            </NTag>
          </NDescriptionsItem>
          <NDescriptionsItem label="当前部门">
            {{ selectedDepartmentLabel }}
          </NDescriptionsItem>
          <NDescriptionsItem label="策略数量">
            {{ filteredPolicies.length }} / {{ filteredGroupings.length }}
          </NDescriptionsItem>
        </NDescriptions>

        <NSpace>
          <NSelect
            v-model:value="selectedDepartmentId"
            :options="departmentOptions"
            placeholder="请选择部门"
            style="width: 240px"
            @update:value="handleDepartmentChange"
          />
          <NButton @click="loadOverview">
            刷新概览
          </NButton>
          <NButton v-if="canWriteCasbin" type="primary" @click="reloadPolicies">
            重载策略
          </NButton>
        </NSpace>
      </NSpace>

      <NTabs type="line" animated>
        <NTabPane name="user-role" tab="用户角色">
          <NSpace vertical size="large">
            <NSpace>
              <NSelect
                v-model:value="selectedDepartmentId"
                :options="departmentOptions"
                placeholder="请选择部门"
                style="width: 240px"
                @update:value="handleDepartmentChange"
              />
            </NSpace>

            <NDataTable
              :columns="userColumns"
              :data="users"
              :loading="userLoading"
              :pagination="pagination"
              :scroll-x="900"
              remote
              @update:page="handlePageChange"
              @update:page-size="handlePageSizeChange"
            />
          </NSpace>
        </NTabPane>

        <NTabPane name="role-policy" tab="角色策略">
          <NSpace vertical size="large">
            <NSpace>
              <NSelect
                v-model:value="selectedRoleCode"
                :options="roleOptions.map(role => ({ label: `${role.name} (${role.code})`, value: role.code }))"
                placeholder="请选择角色"
                style="width: 280px"
                @update:value="loadSelectedRolePermissions"
              />
            </NSpace>

            <NCard title="接口权限" size="small">
              <NDataTable
                :columns="policyColumns"
                :data="selectedRolePermissions"
                :loading="rolePermissionLoading"
                :pagination="false"
                :scroll-x="900"
              />
            </NCard>

            <NCard title="数据权限" size="small">
              <NSpace vertical size="large">
                <template v-if="canWriteCasbin">
                  <NForm
                    :model="dataPermissionForm"
                    label-placement="left"
                    label-width="110"
                  >
                    <NSpace wrap size="large">
                      <NFormItem label="数据资源">
                        <NSelect
                          v-model:value="dataPermissionForm.resource"
                          :options="dataPermissionResourceOptions"
                          placeholder="请选择资源"
                          style="width: 180px"
                        />
                      </NFormItem>

                      <NFormItem label="动作">
                        <NSelect
                          v-model:value="dataPermissionForm.action"
                          :options="dataActionOptions"
                          placeholder="请选择动作"
                          style="width: 160px"
                        />
                      </NFormItem>

                      <NFormItem label="范围">
                        <NSelect
                          v-model:value="dataPermissionForm.scopeType"
                          :options="dataScopeOptions"
                          placeholder="请选择范围"
                          style="width: 220px"
                        />
                      </NFormItem>
                    </NSpace>

                    <NFormItem v-if="dataPermissionForm.scopeType === 'custom_departments'" label="手动部门">
                      <NSelect
                        v-model:value="dataPermissionForm.selectedDepartmentIds"
                        multiple
                        :options="departmentOptions"
                        placeholder="请选择可访问的部门"
                        style="width: 520px"
                      />
                    </NFormItem>
                  </NForm>

                  <NSpace>
                    <NButton type="primary" :loading="dataPermissionSaving" @click="saveDataPermission">
                      保存数据权限
                    </NButton>
                    <NButton @click="resetDataPermissionForm">
                      重置
                    </NButton>
                  </NSpace>
                </template>

                <NDataTable
                  v-if="selectedRoleDataPermissions.length > 0"
                  :columns="dataPermissionColumns"
                  :data="selectedRoleDataPermissions"
                  :loading="rolePermissionLoading"
                  :pagination="false"
                  :scroll-x="1100"
                />
                <NEmpty v-else description="当前角色还没有配置数据权限策略" />
              </NSpace>
            </NCard>
          </NSpace>
        </NTabPane>

        <NTabPane name="overview" tab="策略概览">
          <NSpace vertical size="large">
            <NCard title="策略表 (p)" size="small">
              <NDataTable
                :columns="policyColumns"
                :data="filteredPolicies"
                :loading="loadingOverview"
                :pagination="false"
                :scroll-x="900"
              />
            </NCard>

            <NCard title="分组表 (g)" size="small">
              <NDataTable
                :columns="groupingColumns"
                :data="filteredGroupings"
                :loading="loadingOverview"
                :pagination="false"
                :scroll-x="900"
              />
            </NCard>
          </NSpace>
        </NTabPane>

        <NTabPane name="super-admin" tab="超级管理员">
          <NSpace vertical size="large">
            <NSpace v-if="canWriteCasbin" align="center">
              <NSelect
                :options="userOptions"
                placeholder="选择用户并设为超级管理员"
                style="width: 320px"
                @update:value="setSuperAdmin"
              />
            </NSpace>

            <NDataTable
              :columns="superAdminColumns"
              :data="superAdminUserIds.map(userId => ({ userId }))"
              :pagination="false"
              :scroll-x="700"
            />
          </NSpace>
        </NTabPane>
      </NTabs>
    </NSpace>

    <NModal
      v-model:show="showUserRoleModal"
      :title="canWriteCasbin ? '用户角色管理' : '用户权限详情'"
      preset="card"
      style="width: 760px"
    >
      <NSpace vertical size="large">
        <NDescriptions :column="2" label-placement="left">
          <NDescriptionsItem label="用户名">
            {{ selectedUser?.userName }}
          </NDescriptionsItem>
          <NDescriptionsItem label="部门">
            {{ selectedDepartmentLabel }}
          </NDescriptionsItem>
        </NDescriptions>

        <NCard title="当前角色" size="small">
          <NEmpty v-if="selectedUserRoles.length === 0" description="当前用户在该部门下还没有分配角色" />
          <NSpace v-else wrap>
            <NTag
              v-for="roleCode in selectedUserRoles"
              :key="roleCode"
              :closable="canWriteCasbin"
              type="success"
              @close="removeRoleFromUser(roleCode)"
            >
              {{ roleCode }}
            </NTag>
          </NSpace>
        </NCard>

        <NSpace v-if="canWriteCasbin" align="center">
          <NSelect
            v-model:value="assignRoleCode"
            :options="roleOptions.map(role => ({ label: `${role.name} (${role.code})`, value: role.code }))"
            placeholder="选择要分配的角色"
            style="width: 280px"
          />
          <NButton type="primary" :loading="userRoleLoading" @click="assignRoleToUser">
            分配角色
          </NButton>
        </NSpace>

        <NCard title="生效权限" size="small">
          <NEmpty v-if="selectedUserPermissions.length === 0" description="当前用户在该部门下还没有生效权限" />
          <NSpace v-else wrap>
            <NTag
              v-for="permission in selectedUserPermissions"
              :key="`${permission.object}:${permission.action}`"
              type="info"
            >
              {{ permission.object }}:{{ permission.action }}
            </NTag>
          </NSpace>
        </NCard>

        <NCard title="生效数据权限" size="small">
          <NEmpty v-if="selectedUserDataPermissions.length === 0" description="当前用户在该部门下还没有配置数据权限" />
          <NSpace v-else vertical>
            <div
              v-for="permission in selectedUserDataPermissions"
              :key="`${permission.roleCode}:${permission.resource}:${permission.action}`"
              class="data-permission-item"
            >
              <NTag type="info">
                {{ permission.resource }}:{{ permission.action }}
              </NTag>
              <span class="data-permission-text">
                {{ scopeTypeLabelMap[permission.scopeType] || permission.scopeType }}
              </span>
              <span v-if="permission.selectedDepartments?.length" class="data-permission-text">
                {{ permission.selectedDepartments.map(department => department.name).join('、') }}
              </span>
            </div>
          </NSpace>
        </NCard>
      </NSpace>
    </NModal>
  </NCard>
</template>

<style scoped>
.data-permission-item {
  display: flex;
  align-items: center;
  gap: 12px;
}

.data-permission-text {
  color: var(--n-text-color-2);
  font-size: 13px;
}
</style>
