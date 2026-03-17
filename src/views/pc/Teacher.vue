<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import type { CreateUserRequest, ListUserRequest, PatchUserRequest, UserResp } from '@/api'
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
import { teacherApi } from '@/api'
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
  data: teachers,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<UserResp, ListUserRequest>({
  requestFn: params => teacherApi.list(params),
})

const showModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formRef = ref<FormInst | null>(null)
const formData = reactive<CreateUserRequest & PatchUserRequest & { id?: string }>({
  userName: '',
  email: '',
  password: '',
  nickName: '',
  phone: '',
  status: 1,
})

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const enabledTeacherCount = computed(() => teachers.value.filter(teacher => teacher.status === 1).length)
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
    label: '教师总量',
    value: numberFormatter.format(totalCount.value),
    hint: '当前筛选命中的教师账号数量',
    icon: 'i-carbon-user-avatar',
  },
  {
    label: '启用教师',
    value: numberFormatter.format(enabledTeacherCount.value),
    hint: '当前页可正常登录并参与业务操作的教师账号',
    icon: 'i-carbon-checkmark-filled',
  },
  {
    label: '部门上下文',
    value: permissionStore.activeDepartment?.name || '未选择',
    hint: '教师角色权限仍会沿用当前系统的部门上下文机制',
    icon: 'i-carbon-building',
  },
  {
    label: '筛选状态',
    value: activeFilterCount.value > 0 ? `${activeFilterCount.value} 项` : '默认视图',
    hint: activeFilterCount.value > 0 ? '当前列表已按账号信息收窄' : '可按用户名、邮箱和状态快速定位教师账号',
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

const columns: DataTableColumns<UserResp> = [
  {
    title: '用户名',
    key: 'userName',
    ellipsis: { tooltip: true },
  },
  {
    title: '姓名',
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
    render: row => h(NSpace, null, () => [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        type: 'error',
        secondary: true,
        onClick: () => handleDelete(row.id),
      }, () => '删除'),
    ]),
  },
]

const modalTitle = computed(() => modalType.value === 'create' ? '新建教师' : '编辑教师')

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
    status: 1,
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
    status: row.status,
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
        const response = await teacherApi.create({
          userName: formData.userName,
          email: formData.email,
          password: formData.password,
          nickName: formData.nickName,
          phone: formData.phone,
        })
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
        const response = await teacherApi.update(formData.id, {
          nickName: formData.nickName,
          phone: formData.phone,
          status: formData.status,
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
    content: '删除教师时会同步清理教师身份和班级教师关联。若该账号还承担其他系统角色，将保留账号本身。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await teacherApi.delete(id)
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
  <DesktopPageShell
    badge="核心业务"
    title="教师管理"
    description="把教师账号作为业务入口统一维护，新增教师时自动同步到系统用户与教师角色，减少后台重复配置。"
    helper="删除教师时会自动清理班级教师关联；如果该账号还承担其他系统角色，会保留账号并仅移除教师身份。"
    :stats="pageStats"
    filters-description="支持按用户名、邮箱和状态快速定位教师账号，适合配合班级分配与成绩录入场景一起使用。"
  >
    <template #actions>
      <NButton type="primary" @click="handleCreate">
        新建教师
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
          教师列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，支持维护教师账号基础资料并同步管理教师身份。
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
      :data="teachers"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1100"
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
            ? '创建教师后会自动同步教师角色，后续只需在班级里做教师分配即可。'
            : '这里维护教师账号的基础资料与启停状态，教师角色会由系统自动保持同步。' }}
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
          <NFormItem label="姓名" path="nickName">
            <NInput v-model:value="formData.nickName" placeholder="请输入姓名" />
          </NFormItem>
          <NFormItem label="手机号" path="phone">
            <NInput v-model:value="formData.phone" placeholder="请输入手机号" />
          </NFormItem>
          <NFormItem v-if="modalType === 'edit'" label="账号状态" path="status">
            <NSelect
              v-model:value="formData.status"
              :options="statusOptions"
              placeholder="请选择状态"
            />
          </NFormItem>
        </NForm>
      </div>

      <template #footer>
        <div class="form-modal-footer">
          <NButton @click="showModal = false">
            取消
          </NButton>
          <NButton type="primary" @click="handleSubmit">
            {{ modalType === 'create' ? '创建教师' : '保存修改' }}
          </NButton>
        </div>
      </template>
    </NModal>
  </DesktopPageShell>
</template>

<style scoped lang="scss">
.page-table-toolbar {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}

.page-table-title {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  color: #0f172a;
}

.page-table-helper {
  margin: 6px 0 0;
  color: #64748b;
  font-size: 13px;
}

.page-table-tools {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.page-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.04);
  color: #475569;
  font-size: 12px;
}

.form-modal-body {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.user-modal-intro {
  padding: 12px 14px;
  border-radius: 16px;
  background: rgba(15, 118, 110, 0.08);
  color: #115e59;
  line-height: 1.6;
  font-size: 13px;
}

.form-modal-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
}

.form-modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

@media (max-width: 960px) {
  .page-table-toolbar {
    flex-direction: column;
  }

  .form-modal-grid {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
