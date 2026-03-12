<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import type { CreateUserRequest, ListUserRequest, RoleSimpleResp, UserResp } from '@/api'
import {
  NButton,
  NCard,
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
import { casbinApi, roleApi, userApi } from '@/api'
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
  departmentId: 'default',
})
const roles = ref<RoleSimpleResp[]>([])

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
      return h(NTag, { type: status.type, size: 'small' }, () => status.label)
    },
  },
  {
    title: '角色',
    key: 'role',
    width: 120,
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
    width: 240,
    fixed: 'right',
    render: (row) => {
      return h(NSpace, null, () => [
        h(NButton, {
          size: 'small',
          onClick: () => handleEdit(row),
        }, () => '编辑'),
        h(NButton, {
          size: 'small',
          type: 'info',
          onClick: () => handleAssignRole(row),
        }, () => '分配角色'),
        h(NButton, {
          size: 'small',
          type: 'error',
          onClick: () => handleDelete(row.id),
        }, () => '删除'),
      ])
    },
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
  await fetchRoles()
  Object.assign(roleFormData, {
    userId: row.id,
    userName: row.userName,
    roleCode: '',
    departmentId: 'default',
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
</script>

<template>
  <NCard title="用户管理" :bordered="false">
    <template #header-extra>
      <NButton type="primary" @click="handleCreate">
        新建用户
      </NButton>
    </template>

    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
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
        :data="users"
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
      style="width: 500px"
    >
      <NForm
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-placement="left"
        label-width="80"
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

    <NModal
      v-model:show="showRoleModal"
      title="分配角色"
      preset="card"
      style="width: 500px"
    >
      <NForm
        ref="roleFormRef"
        :model="roleFormData"
        :rules="roleFormRules"
        label-placement="left"
        label-width="80"
      >
        <NFormItem label="用户名">
          <NInput :value="roleFormData.userName" disabled />
        </NFormItem>
        <NFormItem label="角色" path="roleCode">
          <NSelect
            v-model:value="roleFormData.roleCode"
            :options="roleOptions"
            placeholder="请选择角色"
          />
        </NFormItem>
      </NForm>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showRoleModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleRoleSubmit">
            确定
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </NCard>
</template>
