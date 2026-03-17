<script setup lang="ts">
import type { DataTableColumns, FormRules } from 'naive-ui'
import type { CreateStudentRequest, ListStudentRequest, StudentResp, UpdateStudentRequest } from '@/api'
import {
  NButton,
  NCheckbox,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NModal,
  NSelect,
  NTag,
  NUpload,
} from 'naive-ui'
import { computed, h, ref, shallowRef } from 'vue'
import { classApi, studentApi, syncCenterApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()

const searchForm = ref<ListStudentRequest>({
  keyword: '',
  classId: '',
  missingStatusNo: false,
})

const missingSummary = ref(0)
const classOptions = ref<Array<{ label: string, value: string }>>([])
const showImportModal = ref(false)
const showStudentModal = ref(false)
const importFile = shallowRef<File | null>(null)
const importLoading = ref(false)
const studentFormLoading = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const studentFormData = ref<CreateStudentRequest & { id?: string }>({
  studentNo: '',
  studentStatusNo: '',
  studentName: '',
  classId: '',
  gender: '男',
  phone: '',
  email: '',
  status: 1,
  studentStatusConfirmed: false,
})

const {
  data: students,
  loading,
  pagination,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<StudentResp, ListStudentRequest>({
  requestFn: params => studentApi.list(params),
})

const pageStats = computed(() => [
  {
    label: '学生数量',
    value: String(pagination.value.itemCount || 0),
    hint: '当前筛选条件下的学生总数',
    icon: 'i-carbon-user-multiple',
  },
  {
    label: '缺失学籍号',
    value: String(missingSummary.value),
    hint: '启用学籍号映射的班级应优先处理这一部分',
    icon: 'i-carbon-warning-alt',
  },
  {
    label: '数据范围',
    value: '全局学生',
    hint: '学生档案是全局数据，不按学期切换',
    icon: 'i-carbon-data-base',
  },
])

const columns: DataTableColumns<StudentResp> = [
  {
    title: '系统学号',
    key: 'studentNo',
    width: 140,
  },
  {
    title: '显示学号',
    key: 'studentId',
    width: 140,
  },
  {
    title: '学籍号',
    key: 'studentStatusNo',
    width: 150,
    render: row => row.studentStatusNo || h(NTag, { size: 'small', type: 'warning' }, () => '未填写'),
  },
  {
    title: '姓名',
    key: 'studentName',
    width: 120,
  },
  {
    title: '班级',
    key: 'className',
    ellipsis: { tooltip: true },
  },
  {
    title: '性别',
    key: 'gender',
    width: 80,
  },
  {
    title: '联系方式',
    key: 'phone',
    width: 140,
  },
  {
    title: '状态',
    key: 'status',
    width: 90,
    render: row => h(NTag, { size: 'small', type: row.status === 1 ? 'success' : 'default' }, () => row.status === 1 ? '在读' : '停用'),
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    fixed: 'right',
    render: row => h('div', { class: 'flex gap-2' }, [
      h(NButton, {
        size: 'small',
        secondary: true,
        onClick: () => handleEdit(row),
      }, () => '编辑'),
      h(NButton, {
        size: 'small',
        type: 'error',
        secondary: true,
        onClick: () => handleDelete(row),
      }, () => '删除'),
    ]),
  },
]

const studentFormRules: FormRules = {
  studentNo: [{ required: true, message: '请输入原学号', trigger: 'blur' }],
  studentName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  classId: [{ required: true, message: '请选择班级', trigger: 'change' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
}

const studentFormFields = computed(() => [
  {
    name: 'studentNo',
    label: '原学号',
    type: 'input' as const,
    placeholder: '请输入原学号',
  },
  {
    name: 'studentStatusNo',
    label: '学籍号',
    type: 'input' as const,
    placeholder: '可选，启用映射班级时建议填写',
  },
  {
    name: 'studentName',
    label: '姓名',
    type: 'input' as const,
    placeholder: '请输入姓名',
  },
  {
    name: 'classId',
    label: '班级',
    type: 'select' as const,
    options: classOptions.value,
    placeholder: '请选择班级',
  },
  {
    name: 'gender',
    label: '性别',
    type: 'select' as const,
    options: [
      { label: '男', value: '男' },
      { label: '女', value: '女' },
    ],
    placeholder: '请选择性别',
  },
  {
    name: 'phone',
    label: '手机号',
    type: 'input' as const,
    placeholder: '请输入手机号',
  },
  {
    name: 'email',
    label: '邮箱',
    type: 'input' as const,
    placeholder: '请输入邮箱',
  },
  {
    name: 'status',
    label: '状态',
    type: 'select' as const,
    options: [
      { label: '在读', value: 1 },
      { label: '停用', value: 0 },
    ],
    placeholder: '请选择状态',
  },
])

async function fetchClassOptions() {
  const response = await classApi.getOptions()
  if (response.code === 0 && response.data) {
    classOptions.value = response.data
  }
}

async function fetchMissingSummary() {
  const response = await studentApi.missingStatusNoSummary(searchForm.value.classId || undefined)
  if (response.code === 0 && response.data) {
    missingSummary.value = response.data.missingCount
  }
}

async function initializePage() {
  await Promise.all([fetchClassOptions(), fetchMissingSummary()])
  await search(searchForm.value)
}

function handleSearch() {
  fetchMissingSummary()
  search(searchForm.value)
}

function handleReset() {
  searchForm.value = {
    keyword: '',
    classId: '',
    missingStatusNo: false,
  }
  handleSearch()
}

function handleOpenImport() {
  importFile.value = null
  showImportModal.value = true
}

function handleCreate() {
  modalType.value = 'create'
  studentFormData.value = {
    studentNo: '',
    studentStatusNo: '',
    studentName: '',
    classId: searchForm.value.classId || '',
    gender: '男',
    phone: '',
    email: '',
    status: 1,
    studentStatusConfirmed: false,
  }
  showStudentModal.value = true
}

function handleEdit(student: StudentResp) {
  modalType.value = 'edit'
  studentFormData.value = {
    id: student.id,
    studentNo: student.studentNo,
    studentStatusNo: student.studentStatusNo || '',
    studentName: student.studentName,
    classId: student.classId,
    gender: (student.gender === '女' ? '女' : '男'),
    phone: student.phone || '',
    email: student.email || '',
    status: student.status,
    studentStatusConfirmed: student.studentStatusConfirmed,
  }
  showStudentModal.value = true
}

async function handleDelete(student: StudentResp) {
  dialog.warning({
    title: '确认删除学生',
    content: `确定要删除学生 ${student.studentName} 吗？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        const response = await studentApi.delete(student.id)
        if (response.code === 0) {
          message.success('删除成功')
          await initializePage()
        }
      })
    },
  })
}

function handleImportFile(data: { fileList: Array<{ file?: File | null }> }) {
  importFile.value = data.fileList[0]?.file || null
}

async function handleImportSubmit() {
  if (!importFile.value) {
    message.warning('请选择映射 Excel 文件')
    return
  }

  importLoading.value = true
  try {
    const formData = new FormData()
    formData.append('file', importFile.value)
    const response = await studentApi.importStatusNoMapping(formData)
    if (response.code === 0) {
      message.success(`导入完成，成功 ${response.data.success} 条，失败 ${response.data.failed} 条`)
      if (response.data.errors?.length) {
        dialog.warning({
          title: '导入错误明细',
          content: response.data.errors.map(error => `第 ${error.row} 行 ${error.column}：${error.message}`).join('\n'),
          positiveText: '确定',
        })
      }
      showImportModal.value = false
      await initializePage()
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '导入失败')
  }
  finally {
    importLoading.value = false
  }
}

async function handleDownloadTemplate() {
  await wrap(async () => {
    const blob = await studentApi.downloadStatusNoTemplate()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '学籍号映射导入模板.xlsx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    message.success('模板下载成功')
  })
}

async function handleSyncStudents() {
  await wrap(async () => {
    const response = await syncCenterApi.syncStudents()
    if (response.code === 0) {
      message.success(response.data.message)
      await initializePage()
    }
  })
}

async function handleSubmitStudent() {
  studentFormLoading.value = true
  try {
    const payload: CreateStudentRequest = {
      studentNo: studentFormData.value.studentNo,
      studentStatusNo: studentFormData.value.studentStatusNo || undefined,
      studentName: studentFormData.value.studentName,
      classId: studentFormData.value.classId,
      gender: studentFormData.value.gender,
      phone: studentFormData.value.phone || undefined,
      email: studentFormData.value.email || undefined,
      status: studentFormData.value.status,
      studentStatusConfirmed: !!studentFormData.value.studentStatusNo,
    }

    if (modalType.value === 'create') {
      const response = await studentApi.create(payload)
      if (response.code === 0) {
        message.success('学生创建成功')
        showStudentModal.value = false
        await initializePage()
      }
    }
    else if (studentFormData.value.id) {
      const response = await studentApi.update(studentFormData.value.id, payload as UpdateStudentRequest)
      if (response.code === 0) {
        message.success('学生更新成功')
        showStudentModal.value = false
        await initializePage()
      }
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '保存失败')
  }
  finally {
    studentFormLoading.value = false
  }
}

void initializePage()
</script>

<template>
  <DesktopPageShell
    badge="学生档案"
    title="学生管理"
    description="集中处理学生列表、学号/学籍号显示和学籍号映射导入，是管理员维护学生侧数据的主入口。"
    helper="当班级启用学籍号映射时，请优先清理缺失学籍号的学生，再安排教师录分。"
    :stats="pageStats"
  >
    <template #actions>
      <NButton secondary @click="handleSyncStudents">
        同步学生
      </NButton>
      <NButton secondary @click="handleCreate">
        新建学生
      </NButton>
      <NButton type="primary" @click="handleOpenImport">
        导入学籍号映射
      </NButton>
      <NButton @click="handleDownloadTemplate">
        下载模板
      </NButton>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="关键词">
            <NInput v-model:value="searchForm.keyword" placeholder="按姓名/学号/学籍号搜索" clearable @keyup.enter="handleSearch" />
          </NFormItem>
          <NFormItem label="班级">
            <NSelect v-model:value="searchForm.classId" :options="classOptions" placeholder="请选择班级" clearable />
          </NFormItem>
          <NFormItem label="学籍号状态">
            <NCheckbox v-model:checked="searchForm.missingStatusNo">
              仅查看缺失学籍号
            </NCheckbox>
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
              当前筛选下仍有 {{ missingSummary }} 名学生缺失学籍号
            </span>
          </div>
        </div>
      </NForm>
    </template>

    <NDataTable
      :columns="columns"
      :data="students"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1280"
      class="page-data-table"
      remote
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
    />

    <NModal v-model:show="showImportModal" preset="card" title="导入学籍号映射" style="width: 560px">
      <div class="space-y-4">
        <p class="text-sm text-slate-500 leading-6">
          Excel 至少包含两列：`原学号`、`学籍号`。系统会按原学号匹配学生，并写入学籍号与确认状态。
        </p>
        <NUpload :max="1" :default-upload="false" @change="handleImportFile">
          <NButton>选择 Excel 文件</NButton>
        </NUpload>
        <div class="flex gap-3 justify-end">
          <NButton @click="showImportModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="importLoading" @click="handleImportSubmit">
            开始导入
          </NButton>
        </div>
      </div>
    </NModal>

    <FormModal
      v-model:show="showStudentModal"
      :title="modalType === 'create' ? '新建学生' : '编辑学生'"
      :loading="studentFormLoading"
      :form-model="studentFormData"
      :form-rules="studentFormRules"
      :fields="studentFormFields"
      @submit="handleSubmitStudent"
      @cancel="showStudentModal = false"
    />
  </DesktopPageShell>
</template>
