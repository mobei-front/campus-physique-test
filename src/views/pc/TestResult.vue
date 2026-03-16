<script setup lang="ts">
import type { DataTableColumns, FormInst, FormRules, NUploadDragger } from 'naive-ui'
import type { CreateTestResultRequest, ListTestResultRequest, TestResultResp, TestResultStatisticsRequest, UpdateTestResultRequest, TestItemResp } from '@/api';
import {
  NButton,
  NCard,
  NDataTable,
  NDatePicker,
  NForm,
  NFormItem,
  NGi,
  NGrid,
  NInput,
  NModal,
  NSelect,
  NSpace,
  NStatistic,
  NTag,
  NUpload,
} from 'naive-ui'
import { computed, h, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { classApi, termApi, testItemApi, testResultApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const route = useRoute()

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const searchForm = reactive<ListTestResultRequest>({
  studentId: '',
  studentName: '',
  classId: undefined,
  termId: undefined,
  testItemId: undefined,
  testDate: undefined,
  testerId: undefined,
})

// 用于 NDatePicker 的响应式日期值
const testDateValue = ref<any>(null)

// 监听日期变化，同步到 searchForm
watch(testDateValue, (newValue) => {
  searchForm.testDate = newValue || undefined
})

const {
  data: testResults,
  loading,
  pagination,
  refresh,
  search,
  handlePageChange,
  handlePageSizeChange,
} = useTable<TestResultResp, ListTestResultRequest>({
  requestFn: params => testResultApi.list(params),
})

const showModal = ref(false)
const showStatisticsModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const formData = reactive<any>({
  id: undefined,
  studentId: null,
  studentName: null,
  classId: undefined,
  termId: null,
  testItemId: null,
  score: null,
  testDate: null,
  testerId: null,
})

const statisticsFormRef = ref<FormInst | null>(null)
const statisticsFormData = reactive<TestResultStatisticsRequest>({
  classId: '',
  termId: '',
  testItemId: '',
  startDate: '',
  endDate: '',
})

const statisticsData = ref<{
  average: number
  highest: number
  lowest: number
  passRate: number
  totalCount: number
}>({
  average: 0,
  highest: 0,
  lowest: 0,
  passRate: 0,
  totalCount: 0,
})

const classes = ref<Array<{ value: string, label: string }>>([])
const terms = ref<Array<{ value: string, label: string }>>([])
const testItems = ref<Array<{ value: string, label: string }>>([])
const testItemsDetail = ref<Array<TestItemResp>>([])

const formRules: FormRules = {
  studentId: [
    { required: true, message: '请输入学生学号', trigger: 'blur' },
  ],
  studentName: [
    { required: true, message: '请输入学生姓名', trigger: 'blur' },
  ],
  classId: [
    { required: true, message: '请选择班级', trigger: 'change' },
  ],
  termId: [
    { required: true, message: '请选择学期', trigger: 'change' },
  ],
  testItemId: [
    { required: true, message: '请选择测试项目', trigger: 'change' },
  ],
  score: [
    { type: 'number', required: true, message: '请输入分数', trigger: 'blur' },
  ],
  testDate: [
    { required: true, message: '请选择测试日期', trigger: 'change' },
  ],
}

const statisticsFormRules: FormRules = {
  termId: [
    { required: true, message: '请选择学期', trigger: 'change' },
  ],
  testItemId: [
    { required: true, message: '请选择测试项目', trigger: 'change' },
  ],
}

// 定义横向展开的学生测试成绩类型
interface StudentTestResult {
  studentId: string
  studentName: string
  gender: string
  className: string
  termName: string
  remarks?: string // 可选的备注字段
  [testItemId: string]: any // 动态属性，用于存储各测试项目的成绩
}

// 将测试成绩数据按学生分组，横向展开
const studentTestResults = computed(() => {
  const grouped: Record<string, StudentTestResult> = {}

  testResults.value.forEach(result => {
    const key = `${result.studentId}_${result.termId}`

    if (!grouped[key]) {
      grouped[key] = {
        studentId: result.studentId,
        studentName: result.studentName,
        className: result.className,
        gender: result.gender,
        termName: result.termName,
      }
      // 将每个测试项目的成绩存储为动态属性
      grouped[key][result.testItemId] = result.score
      // 存储备注
      grouped[key].remarks = result.remarks
    }
  })

  return Object.values(grouped)
})

// 动态生成表格列
const columns = computed<DataTableColumns<StudentTestResult>>(() => {
  const baseColumns: DataTableColumns<StudentTestResult> = [
    {
      title: '学号',
      fixed: 'left',
      key: 'studentId',
      width: 120,
    },
    {
      title: '姓名',
      fixed: 'left',
      key: 'studentName',
      width: 80,
    },
    {
      title: '性别',
      fixed: 'left',
      key: 'gender',
      width: 60,
    },
    {
      title: '班级',
      fixed: 'left',
      key: 'className',
      width: 200,
    },
  ]

  // 为每个测试项目添加一列
  const testItemColumns = testItemsDetail.value.map(testItem => ({

    title: testItem.name,
    key: testItem.name,
    width: 100,
    render: (row: StudentTestResult) => {
      const score = row[testItem.id]
      return score !== undefined && score !== null ? `${score} ${testItem.unit}` : '——'
    },
  }))

  const rightColumns: DataTableColumns<StudentTestResult> = [
    {
      title: '备注',
      key: 'remarks',
      // width: 80,
      fixed: 'right',
      render: (row: StudentTestResult) => {
        return h(NTag, {
          type: 'primary',
          rounded: true,
          style: {
            marginRight: '5px',
          },
        }, () => row.remarks || '-')
      },
    },
    {
      title: '操作',
      key: 'actions',
      width: 100,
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
            onClick: () => handleDelete(row.id),
          }, () => '删除'),
        ])
      },
    },
  ]

  // // 添加备注列
  // const remarkColumn: DataTableColumns<StudentTestResult>[0] = {
  //   title: '备注',
  //   key: 'remarks',
  //   // width: 80,
  //   fixed: 'right',
  //   render: (row: StudentTestResult) => {
  //     return h(NTag, {
  //       type: 'primary',
  //       rounded: true,
  //       style: {
  //         marginRight: '5px',
  //       },
  //     }, () => row.remarks || '-')
  //   },
  // }

  // // 添加操作列
  // const actionColumn: DataTableColumns<StudentTestResult>[0] = {
  //   title: '操作',
  //   key: 'actions',
  //   width: 100,
  //   fixed: 'right',
  //   render: (row) => {
  //     return h(NSpace, null, () => [
  //       h(NButton, {
  //         size: 'small',
  //         onClick: () => handleEdit(row),
  //       }, () => '编辑'),
  //       h(NButton, {
  //         size: 'small',
  //         type: 'error',
  //         onClick: () => handleDelete(row.id),
  //       }, () => '删除'),
  //     ])
  //   },
  // }

  return [...baseColumns, ...testItemColumns, ...rightColumns]
})

const modalTitle = computed(() => modalType.value === 'create' ? '新建测试成绩' : '编辑测试成绩')

const classOptions = computed(() => {
  return classes.value.map(cls => ({
    label: cls.label,
    value: cls.value,
  }))
})

const termOptions = computed(() => {
  return terms.value.map(term => ({
    label: term.label,
    value: term.value,
  }))
})

const testItemOptions = computed(() => {
  return testItems.value.map(item => ({
    label: item.label,
    value: item.value,
  }))
})

const formFields = computed<Array<{
  name: string
  label: string
  type: 'input' | 'textarea' | 'number' | 'select' | 'date' | 'checkbox' | 'radio' | 'switch' | 'text'
  placeholder?: string
  options?: Array<{ label: string, value: any }>
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  default?: any
}>>(() => [
  {
    name: 'studentId',
    label: '学号',
    type: 'input',
    placeholder: '请输入学生ID',
  },
  {
    name: 'studentName',
    label: '学生姓名',
    type: 'input',
    placeholder: '请输入学生姓名',
  },
  {
    name: 'classId',
    label: '班级',
    type: 'select',
    placeholder: '请选择班级',
    options: classOptions.value,
  },
  {
    name: 'termId',
    label: '学期',
    type: 'select',
    placeholder: '请选择学期',
    options: termOptions.value,
  },
  {
    name: 'testItemId',
    label: '测试项目',
    type: 'select',
    placeholder: '请选择测试项目',
    options: testItemOptions.value,
  },
  {
    name: 'score',
    label: '分数',
    type: 'number',
    min: 0,
  },
  {
    name: 'testDate',
    label: '测试日期',
    type: 'date',
    placeholder: '请选择测试日期',
  },
  {
    name: 'testerId',
    label: '测试员',
    type: 'input',
    placeholder: '请输入测试员ID',
  },
])

async function fetchOptions() {
  await Promise.all([
    fetchClasses(),
    fetchTerms(),
    fetchTestItems(),
  ])
}

async function fetchClasses() {
  if (classes.value.length > 0)
    return

  try {
    const response = await classApi.getOptions()
    if (response.code === 0 && response.data) {
      classes.value = response.data
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取班级列表失败')
  }
}

async function fetchTerms() {
  if (terms.value.length > 0)
    return

  try {
    const response = await termApi.getOptions()
    if (response.code === 0 && response.data) {
      terms.value = response.data
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取学期列表失败')
  }
}

async function fetchTestItems() {
  if (testItems.value.length > 0 && testItemsDetail.value.length > 0)
    return

  try {
    // 获取测试项目选项列表
    const optionsResponse = await testItemApi.getOptions()
    if (optionsResponse.code === 0 && optionsResponse.data) {
      testItems.value = optionsResponse.data
    }

    // 获取测试项目详细信息
    const listResponse = await testItemApi.list({ page: 1, pageSize: 100 })
    if (listResponse.code === 0 && listResponse.data && listResponse.data.list) {
      testItemsDetail.value = listResponse.data.list
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取测试项目列表失败')
  }
}

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.studentId = null
  searchForm.studentName = null
  searchForm.classId = null
  searchForm.termId = null
  searchForm.testItemId = null
  testDateValue.value = null
  searchForm.testerId = null
  handleSearch()
}

async function handleCreate() {
  await fetchOptions()
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    studentId: null,
    studentName: null,
    classId: null,
    termId: null,
    testItemId: null,
    score: null,
    testDate: null,
    testerId: null,
  })
  showModal.value = true
}

async function handleEdit(row: TestResultResp) {
  await fetchOptions()
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    studentId: row.studentId,
    studentName: row.studentName,
    classId: row.classId,
    termId: row.termId,
    testItemId: row.testItemId,
    score: row.score,
    testDate: row.testDate ? new Date(row.testDate) : null,
    testerId: row.testerId || '',
  })
  showModal.value = true
}

async function handleSubmit() {
  formLoading.value = true

  try {
    // 准备提交数据，将 Date 对象转换为字符串
    const submitData = {
      ...formData,
      testDate: formData.testDate instanceof Date ? formData.testDate.toISOString().split('T')[0] : formData.testDate
    }

    if (modalType.value === 'create') {
      const response = await testResultApi.create(submitData)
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
      const response = await testResultApi.update(formData.id, submitData as UpdateTestResultRequest)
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
  finally {
    formLoading.value = false
  }
}

function handleDelete(id: string) {
  dialog.warning({
    title: '确认删除',
    content: '确定要删除该测试成绩吗？此操作不可恢复。',
    positiveText: '确认删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      await wrap(async () => {
        try {
          const response = await testResultApi.delete(id)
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

async function handleExport() {
  await wrap(async () => {
    try {
      const blob = await testResultApi.export(searchForm)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `测试成绩_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      message.success('导出成功')
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '导出失败')
    }
  })
}

const showImportModal = ref(false)
const importLoading = ref(false)
const importFileList = ref<Array<any>>([])
const importFile = ref<File | null>(null)

function handleImport() {
  showImportModal.value = true
  importFile.value = null
  importFileList.value = []
}

function handleFileChange(data: any) {
  if (data.fileList && data.fileList.length > 0) {
    importFile.value = data.fileList[0].file
  } else {
    importFile.value = null
  }
}

async function handleImportSubmit() {
  if (!importFile.value) {
    message.warning('请选择要导入的文件')
    return
  }

  importLoading.value = true

  try {
    const formData = new FormData()
    formData.append('file', importFile.value)

    const response = await testResultApi.import(formData)
    if (response.code === 0) {
      message.success(`导入成功，成功 ${response.data.success} 条，失败 ${response.data.failed} 条`)
      if (response.data.errors && response.data.errors.length > 0) {
        // 显示错误信息
        dialog.warning({
          title: '导入错误',
          content: response.data.errors.join('\n'),
          positiveText: '确定',
        })
      }
      showImportModal.value = false
      refresh()
    }
    else {
      message.error(response.message)
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '导入失败')
  }
  finally {
    importLoading.value = false
  }
}

async function handleDownloadTemplate() {
  await wrap(async () => {
    try {
      const blob = await testResultApi.downloadTemplate()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `测试成绩导入模板_${new Date().toISOString().slice(0, 10)}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      message.success('模板下载成功')
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '模板下载失败')
    }
  })
}

async function handleStatistics() {
  try {
    await statisticsFormRef.value?.validate()
  }
  catch {
    return
  }

  await wrap(async () => {
    try {
      const response = await testResultApi.statistics(statisticsFormData)
      if (response.code === 0 && response.data) {
        statisticsData.value = response.data
        showStatisticsModal.value = true
      }
      else {
        message.error(response.message)
      }
    }
    catch (err) {
      message.error(err instanceof Error ? err.message : '获取统计数据失败')
    }
  })
}

onMounted(async () => {
  await fetchOptions()

  // 检查是否有班级ID参数
  const classId = route.query.classId as string
  if (classId) {
    searchForm.classId = classId
    // 自动执行搜索
    handleSearch()
  }
})
</script>

<template>
  <NCard title="测试成绩管理" :bordered="false">
    <template #header-extra>
      <NSpace>
        <NButton type="primary" @click="handleCreate">
          新建测试成绩
        </NButton>
        <NButton @click="handleExport">
          导出
        </NButton>
        <NButton @click="handleImport">
          导入
        </NButton>
        <NButton @click="handleDownloadTemplate">
          下载模板
        </NButton>
      </NSpace>
    </template>

    <NSpace vertical size="large">
      <NForm :model="searchForm" layout="inline">
        <NFormItem label="学生ID">
          <NInput
            v-model:value="searchForm.studentId"
            placeholder="请输入学生ID"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="学生姓名">
          <NInput
            v-model:value="searchForm.studentName"
            placeholder="请输入学生姓名"
            clearable
            @keyup.enter="handleSearch"
          />
        </NFormItem>
        <NFormItem label="班级">
          <NSelect
            v-model:value="searchForm.classId"
            :options="classOptions"
            placeholder="请选择班级"
            clearable
          />
        </NFormItem>
        <NFormItem label="学期">
          <NSelect
            v-model:value="searchForm.termId"
            :options="termOptions"
            placeholder="请选择学期"
            clearable
          />
        </NFormItem>
        <NFormItem label="测试项目">
          <NSelect
            v-model:value="searchForm.testItemId"
            :options="testItemOptions"
            placeholder="请选择测试项目"
            clearable
          />
        </NFormItem>
        <NFormItem label="测试日期">
          <NDatePicker
            v-model:value="testDateValue"
            type="date"
            placeholder="请选择测试日期"
            clearable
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
        :data="studentTestResults"
        :loading="loading"
        :pagination="pagination"
        striped
        remote
        bottom-bordered
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </NSpace>
    <FormModal
      v-model:show="showModal"
      :title="modalTitle"
      :loading="formLoading"
      :form-model="formData"
      :form-rules="formRules"
      :fields="formFields"
      @submit="handleSubmit"
      @cancel="showModal = false"
    />

    <NModal
      v-model:show="showStatisticsModal"
      title="测试成绩统计"
      preset="card"
      style="width: 600px"
    >
      <NForm
        ref="statisticsFormRef"
        :model="statisticsFormData"
        :rules="statisticsFormRules"
        layout="vertical"
      >
        <NFormItem label="班级">
          <NSelect
            v-model:value="statisticsFormData.classId"
            :options="classOptions"
            placeholder="请选择班级（可选）"
            clearable
          />
        </NFormItem>
        <NFormItem label="学期" path="termId">
          <NSelect
            v-model:value="statisticsFormData.termId"
            :options="termOptions"
            placeholder="请选择学期"
          />
        </NFormItem>
        <NFormItem label="测试项目" path="testItemId">
          <NSelect
            v-model:value="statisticsFormData.testItemId"
            :options="testItemOptions"
            placeholder="请选择测试项目"
          />
        </NFormItem>
        <NFormItem>
          <NButton type="primary" @click="handleStatistics">
            生成统计
          </NButton>
        </NFormItem>
      </NForm>

      <div v-if="statisticsData.totalCount > 0" class="mt-4">
        <NGrid :cols="3" :col-gap="12">
          <NGi>
            <NStatistic label="平均分" :value="statisticsData.average.toFixed(2)" />
          </NGi>
          <NGi>
            <NStatistic label="最高分" :value="statisticsData.highest" />
          </NGi>
          <NGi>
            <NStatistic label="最低分" :value="statisticsData.lowest" />
          </NGi>
          <NGi>
            <NStatistic label="及格率" :value="`${(statisticsData.passRate * 100).toFixed(2)}%`" />
          </NGi>
          <NGi>
            <NStatistic label="总人数" :value="statisticsData.totalCount" />
          </NGi>
        </NGrid>
      </div>
    </NModal>

    <!-- 导入模态框 -->
    <NModal
      v-model:show="showImportModal"
      title="导入测试成绩"
      preset="card"
      style="width: 500px"
    >
      <NSpin :show="importLoading">
        <div class="p-4">
          <NFormItem label="上传文件">
            <NUpload
              v-model:file-list="importFileList"
              :max="1"
              accept=".xlsx,.xls"
              @change="handleFileChange"
            >
              <NUploadDragger>
                <div style="margin-bottom: 12px">
                  <n-icon size="48" :depth="3">
                    <ArchiveIcon />
                  </n-icon>
                </div>
                <n-text style="font-size: 16px">
                  点击或者拖动文件到该区域来上传
                </n-text>
                <n-p depth="3" style="margin: 8px 0 0 0">
                  请不要上传敏感数据，比如你的银行卡号和密码，信用卡号有效期和安全码
                </n-p>
              </nUploadDragger>
            </NUpload>
          </NFormItem>
          <div class="mt-4 text-gray-500 text-sm">
            <p>支持的文件格式：.xlsx, .xls</p>
            <p class="mt-2">请先下载模板，按照模板格式填写数据后再导入</p>
          </div>
        </div>
      </NSpin>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showImportModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="importLoading" @click="handleImportSubmit">
            导入
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </NCard>
</template>

<style scoped>
.mt-4 {
  margin-top: 16px;
}
</style>
