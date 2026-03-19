<script setup lang="ts">
import type { DataTableColumns, DropdownOption, FormInst, FormRules } from 'naive-ui'
import type { ListTestResultRequest, StudentResp, TestItemResp, TestResultResp, TestResultStatisticsRequest, UpdateTestResultRequest } from '@/api'
import {
  NButton,
  NDataTable,
  NDatePicker,
  NDropdown,
  NEmpty,
  NForm,
  NFormItem,
  NGi,
  NGrid,
  NInput,
  NInputNumber,
  NModal,
  NSelect,
  NSpace,
  NStatistic,
  NUpload,
} from 'naive-ui'
import { computed, h, onMounted, reactive, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { classApi, studentApi, termApi, testItemApi, testResultApi } from '@/api'
import FormModal from '@/components/common/FormModal.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useTable } from '@/composables/useTable'
import { useTermStore } from '@/stores'

const { message, dialog } = useNaiveUIHooks()
const { wrap } = useLoading()
const route = useRoute()
const termStore = useTermStore()
const numberFormatter = new Intl.NumberFormat('zh-CN')

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})
const currentDateLabel = computed(() => dateFormatter.format(new Date()))

const searchForm = reactive<ListTestResultRequest>({
  studentId: '',
  studentName: '',
  classId: '',
  termId: '',
  testItemId: '',
  testDate: undefined,
  testerId: '',
})

const linkedFromClass = computed(() => Boolean(route.query.classId))

// 用于 NDatePicker 的响应式日期值
const testDateValue = ref<string | null>(null)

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
const showMatrixModal = ref(false)
const showStatisticsModal = ref(false)
const showMatrixImportModal = ref(false)
const modalType = ref<'create' | 'edit'>('create')
const formLoading = ref(false)
const matrixLoading = ref(false)
const matrixSaving = ref(false)
const hasGeneratedStatistics = ref(false)
const formData = reactive<any>({
  id: undefined,
  studentId: '',
  studentName: '',
  classId: '',
  termId: '',
  testItemId: '',
  score: null,
  testDate: null,
  testerId: '',
})
const matrixForm = reactive({
  classId: '',
  termId: '',
  testDate: '',
})
const matrixRows = ref<Array<{
  studentId: string
  studentName: string
  gender: string
  scores: Record<string, string>
}>>([])
const matrixImportFile = ref<File | null>(null)
const matrixImportFileList = ref<Array<any>>([])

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
    { required: true, message: '请输入学生ID', trigger: 'blur' },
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
    { required: true, message: '请输入成绩', trigger: 'blur', type: 'number' },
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
  id: string
  studentId: string
  studentName: string
  gender: string
  classId: string
  className: string
  termId: string
  termName: string
  testItemId: string
  testItemName: string
  score: string
  unit: string
  testDate: string
  testerId?: string
  testerName: string
  createdAt: string
  updatedAt: string
  remarke?: string // 可选的备注字段
  [testItemId: string]: any // 动态属性，用于存储各测试项目的成绩
}

// 将测试成绩数据按学生分组，横向展开
const studentTestResults = computed(() => {
  const grouped: Record<string, StudentTestResult> = {}

  testResults.value.forEach((result) => {
    const key = `${result.studentId}_${result.termId}`

    if (!grouped[key]) {
      grouped[key] = {
        id: result.id,
        studentId: result.studentId,
        studentName: result.studentName,
        classId: result.classId,
        className: result.className,
        gender: result.gender,
        termId: result.termId,
        termName: result.termName,
        testItemId: result.testItemId,
        testItemName: result.testItemName,
        score: result.scoreValue,
        unit: result.unit,
        testDate: result.testDate,
        testerId: result.testerId,
        testerName: result.testerName,
        createdAt: result.createdAt,
        updatedAt: result.updatedAt,
      }
    }

    // 将每个测试项目的成绩存储为动态属性
    grouped[key]![result.testItemId] = result.scoreValue
  })

  return Object.values(grouped)
})

// 动态生成表格列
const columns = computed<DataTableColumns<StudentTestResult>>(() => {
  const baseColumns: DataTableColumns<StudentTestResult> = [
    {
      title: '学号',
      key: 'studentId',
      width: 120,
      // ellipsis: { tooltip: true },
    },
    {
      title: '姓名',
      key: 'studentName',
      // ellipsis: { tooltip: true },
      width: 80,
    },
    {
      title: '性别',
      key: 'gender',
      width: 80,
    },
    {
      title: '班级',
      key: 'className',
      width: 200,
      // ellipsis: { tooltip: true },
    },
    {
      title: '学期',
      key: 'termName',
      width: 100,
      // ellipsis: { tooltip: true },
    },
  ]

  // 为每个测试项目添加一列
  const testItemColumns = testItemsDetail.value.map(testItem => ({
    title: testItem.name,
    key: testItem.id,
    render: (row: StudentTestResult) => {
      const score = row[testItem.id]
      return score !== undefined ? `${score} ${testItem.unit}` : '-'
    },
  }))

  // 添加操作列
  const actionColumn: DataTableColumns<StudentTestResult>[0] = {
    title: '操作',
    key: 'actions',
    width: 160,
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
  }

  return [...baseColumns, ...testItemColumns, actionColumn]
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

const selectedTestItem = computed(() => {
  return testItemsDetail.value.find(item => item.id === formData.testItemId) || null
})

const selectedTestItemStep = computed(() => {
  if (!selectedTestItem.value || selectedTestItem.value.scoreFormatType === 'time_format') {
    return undefined
  }
  if (selectedTestItem.value.decimalPlaces === 0) {
    return 1
  }
  return Number(`0.${'0'.repeat(Math.max(selectedTestItem.value.decimalPlaces - 1, 0))}1`)
})

const totalCount = computed(() => pagination.value.itemCount ?? 0)
const selectedClassLabel = computed(() => {
  return classOptions.value.find(item => item.value === searchForm.classId)?.label || '全部班级'
})
const selectedTermLabel = computed(() => {
  return termOptions.value.find(item => item.value === searchForm.termId)?.label || termStore.currentTerm?.name || '全部学期'
})
const selectedTestItemLabel = computed(() => {
  return testItemOptions.value.find(item => item.value === searchForm.testItemId)?.label || '全部项目'
})
const activeFilterCount = computed(() => {
  return [
    searchForm.studentId,
    searchForm.studentName,
    searchForm.classId,
    searchForm.termId,
    searchForm.testItemId,
    searchForm.testDate,
    searchForm.testerId,
  ].filter(value => value !== '' && value !== undefined && value !== null).length
})

const pageStats = computed(() => [
  {
    label: '记录总量',
    value: numberFormatter.format(totalCount.value),
    hint: '当前筛选命中的成绩记录',
    icon: 'i-carbon-document',
  },
  {
    label: '学生视角',
    value: numberFormatter.format(studentTestResults.value.length),
    hint: '已按学生与学期做聚合展示',
    icon: 'i-carbon-group',
  },
  {
    label: '筛选状态',
    value: activeFilterCount.value > 0 ? `${activeFilterCount.value} 项` : '默认视图',
    hint: linkedFromClass.value ? '包含来自班级页的联动条件' : '可按学号、班级、项目和日期继续收窄范围',
    icon: 'i-carbon-filter',
  },
  {
    label: '当前范围',
    value: selectedClassLabel.value,
    hint: `学期：${selectedTermLabel.value}`,
    icon: 'i-carbon-task',
  },
])

const toolActionOptions: DropdownOption[] = [
  {
    label: '矩阵导入',
    key: 'matrix-import',
    icon: () => h('div', { class: 'i-carbon-data-share' }),
  },
  {
    label: '下载矩阵模板',
    key: 'matrix-template',
    icon: () => h('div', { class: 'i-carbon-download' }),
  },
  {
    type: 'divider',
    key: 'd1',
  },
  {
    label: '导入成绩文件',
    key: 'import',
    icon: () => h('div', { class: 'i-carbon-document-import' }),
  },
  {
    label: '下载导入模板',
    key: 'template',
    icon: () => h('div', { class: 'i-carbon-document-download' }),
  },
  {
    label: '导出当前结果',
    key: 'export',
    icon: () => h('div', { class: 'i-carbon-export' }),
  },
]

function matchesGenderLimitForRow(limit: string, gender: string) {
  const normalizedGender = ['男', 'male'].includes(gender.toLowerCase()) ? 'male' : ['女', 'female'].includes(gender.toLowerCase()) ? 'female' : 'all'
  return limit === 'all' || limit === normalizedGender
}

const matrixColumns = computed<DataTableColumns<(typeof matrixRows.value)[number]>>(() => {
  const base: DataTableColumns<(typeof matrixRows.value)[number]> = [
    { title: '学号', key: 'studentId', width: 140, fixed: 'left' },
    { title: '姓名', key: 'studentName', width: 100, fixed: 'left' },
    { title: '性别', key: 'gender', width: 80, fixed: 'left' },
  ]

  const itemColumns = testItemsDetail.value.map((item) => {
    return {
      title: item.name,
      key: item.id,
      width: 160,
      render: (row: (typeof matrixRows.value)[number]) => {
        const disabled = !matchesGenderLimitForRow(item.genderLimit, row.gender)
        if (disabled) {
          return h('span', { class: 'text-slate-300' }, '-')
        }
        if (item.scoreFormatType === 'time_format') {
          return h(NInput, {
            value: row.scores[item.id] || '',
            placeholder: 'm′s″',
            onUpdateValue: (value: string) => {
              row.scores[item.id] = value
            },
          })
        }
        return h(NInputNumber, {
          value: row.scores[item.id] === '' ? null : Number(row.scores[item.id]),
          min: item.minValue,
          max: item.maxValue,
          step: item.decimalPlaces === 0 ? 1 : Number(`0.${'0'.repeat(Math.max(item.decimalPlaces - 1, 0))}1`),
          class: 'w-full',
          onUpdateValue: (value: number | null) => {
            row.scores[item.id] = value == null ? '' : String(value)
          },
        })
      },
    }
  })

  return [...base, ...itemColumns]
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
    label: selectedTestItem.value?.scoreFormatType === 'time_format' ? '成绩（m′s″）' : '成绩',
    type: selectedTestItem.value?.scoreFormatType === 'time_format' ? 'input' : 'number',
    min: selectedTestItem.value?.scoreFormatType === 'time_format' ? undefined : selectedTestItem.value?.minValue,
    max: selectedTestItem.value?.scoreFormatType === 'time_format' ? undefined : selectedTestItem.value?.maxValue,
    step: selectedTestItemStep.value,
    placeholder: selectedTestItem.value?.scoreFormatType === 'time_format' ? '例如 3′45″' : '请输入成绩',
  },
  {
    name: 'testDate',
    label: '测试日期',
    type: 'date',
    placeholder: '请选择测试日期',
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
  try {
    await termStore.initialize()
    const response = await termApi.getOptions()
    if (response.code === 0 && response.data) {
      terms.value = response.data.map(term => ({
        value: term.value,
        label: term.label,
      }))
    }
  }
  catch (err) {
    message.error(err instanceof Error ? err.message : '获取学期列表失败')
  }
}

async function fetchTestItems() {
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

async function loadMatrixRows() {
  if (!matrixForm.classId || !matrixForm.termId) {
    matrixRows.value = []
    return
  }

  matrixLoading.value = true
  try {
    const [studentResponse, recordResponse] = await Promise.all([
      studentApi.list({
        page: 1,
        pageSize: 500,
        classId: matrixForm.classId,
        termId: matrixForm.termId,
      }),
      testResultApi.list({
        page: 1,
        pageSize: 5000,
        classId: matrixForm.classId,
        termId: matrixForm.termId,
      }),
    ])

    const scoreMap = new Map<string, Record<string, string>>()
    if (recordResponse.code === 0 && recordResponse.data) {
      recordResponse.data.list.forEach((record) => {
        const key = record.studentId
        if (!scoreMap.has(key)) {
          scoreMap.set(key, {})
        }
        scoreMap.get(key)![record.testItemId] = record.scoreValue
      })
    }

    if (studentResponse.code === 0 && studentResponse.data) {
      matrixRows.value = studentResponse.data.list.map((student: StudentResp) => {
        const scores = scoreMap.get(student.studentId) || {}
        return {
          studentId: student.studentId,
          studentName: student.studentName,
          gender: student.gender,
          scores: { ...scores },
        }
      })
    }
  }
  finally {
    matrixLoading.value = false
  }
}

function handleSearch() {
  search(searchForm)
}

function handleReset() {
  searchForm.studentId = ''
  searchForm.studentName = ''
  searchForm.classId = ''
  searchForm.termId = ''
  searchForm.testItemId = ''
  testDateValue.value = null
  searchForm.testerId = ''
  searchForm.termId = termStore.selectedTermId || ''
  handleSearch()
}

async function handleCreate() {
  await fetchOptions()
  modalType.value = 'create'
  Object.assign(formData, {
    id: undefined,
    studentId: '',
    classId: '',
    termId: termStore.selectedTermId || '',
    testItemId: '',
    score: '',
    testDate: null,
    testerId: '',
  })
  showModal.value = true
}

async function handleOpenMatrix() {
  await fetchOptions()
  matrixForm.classId = searchForm.classId || classes.value[0]?.value || ''
  matrixForm.termId = searchForm.termId || termStore.selectedTermId || ''
  matrixForm.testDate = new Date().toISOString().slice(0, 10)
  showMatrixModal.value = true
  await loadMatrixRows()
}

function handleOpenMatrixImport() {
  matrixImportFile.value = null
  matrixImportFileList.value = []
  matrixForm.classId = searchForm.classId || classes.value[0]?.value || ''
  matrixForm.termId = searchForm.termId || termStore.selectedTermId || ''
  matrixForm.testDate = new Date().toISOString().slice(0, 10)
  showMatrixImportModal.value = true
}

async function handleEdit(row: StudentTestResult | TestResultResp) {
  await fetchOptions()
  modalType.value = 'edit'
  Object.assign(formData, {
    id: row.id,
    studentId: row.studentId,
    classId: row.classId,
    termId: row.termId,
    testItemId: row.testItemId,
    score: row.scoreValue,
    testDate: row.testDate || null,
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
      testDate: formData.testDate instanceof Date ? formData.testDate.toISOString().split('T')[0] : formData.testDate,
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

function handleOpenStatisticsModal() {
  statisticsFormData.classId = searchForm.classId || ''
  statisticsFormData.termId = searchForm.termId || termStore.selectedTermId || ''
  statisticsFormData.testItemId = searchForm.testItemId || ''
  statisticsData.value = {
    average: 0,
    highest: 0,
    lowest: 0,
    passRate: 0,
    totalCount: 0,
  }
  hasGeneratedStatistics.value = false
  showStatisticsModal.value = true
}

function handleToolAction(key: string | number) {
  switch (key) {
    case 'matrix-import':
      handleOpenMatrixImport()
      break
    case 'matrix-template':
      handleDownloadMatrixTemplate()
      break
    case 'import':
      handleImport()
      break
    case 'template':
      handleDownloadTemplate()
      break
    case 'export':
      handleExport()
      break
  }
}

function handleFileChange(data: any) {
  if (data.fileList && data.fileList.length > 0) {
    importFile.value = data.fileList[0].file
  }
  else {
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
    const formPayload = new FormData()
    formPayload.append('file', importFile.value)

    const response = await testResultApi.import(formPayload)
    if (response.code === 0) {
      message.success(`导入成功，成功 ${response.data.success} 条，失败 ${response.data.failed} 条`)
      if (response.data.errors && response.data.errors.length > 0) {
        // 显示错误信息
        dialog.warning({
          title: '导入错误',
          content: response.data.errors.map(error => `第 ${error.row} 行 ${error.column}：${error.message}`).join('\n'),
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

async function handleSaveMatrix() {
  if (!matrixForm.classId || !matrixForm.termId || !matrixForm.testDate) {
    message.warning('请先选择班级、学期并填写测试日期')
    return
  }

  matrixSaving.value = true
  try {
    const response = await testResultApi.matrixUpsert({
      classId: matrixForm.classId,
      termId: matrixForm.termId,
      testDate: matrixForm.testDate,
      rows: matrixRows.value.map(row => ({
        studentId: row.studentId,
        scores: testItemsDetail.value.map(item => ({
          testItemId: item.id,
          score: row.scores[item.id] || '',
        })),
      })),
    })
    if (response.code === 0) {
      if (response.data.errors?.length) {
        dialog.warning({
          title: '部分成绩保存失败',
          content: response.data.errors.map(error => `第 ${error.row} 行 ${error.column}：${error.message}`).join('\n'),
          positiveText: '确定',
        })
      }
      message.success(`矩阵保存完成，新增 ${response.data.created} 条，更新 ${response.data.updated} 条`)
      showMatrixModal.value = false
      refresh()
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '矩阵保存失败')
  }
  finally {
    matrixSaving.value = false
  }
}

async function handleDownloadMatrixTemplate() {
  if (!matrixForm.classId) {
    matrixForm.classId = searchForm.classId || classes.value[0]?.value || ''
  }
  if (!matrixForm.termId) {
    matrixForm.termId = searchForm.termId || termStore.selectedTermId || ''
  }
  if (!matrixForm.classId || !matrixForm.termId) {
    message.warning('请先在矩阵录入或筛选中选择班级与学期')
    return
  }

  await wrap(async () => {
    const blob = await testResultApi.downloadMatrixTemplate({
      classId: matrixForm.classId,
      termId: matrixForm.termId,
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '成绩矩阵导入模板.xlsx'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    message.success('矩阵模板下载成功')
  })
}

function handleMatrixImportFileChange(data: any) {
  if (data.fileList && data.fileList.length > 0) {
    matrixImportFile.value = data.fileList[0].file
  }
  else {
    matrixImportFile.value = null
  }
}

async function handleSubmitMatrixImport() {
  if (!matrixForm.classId || !matrixForm.termId || !matrixForm.testDate) {
    message.warning('请先选择班级、学期和测试日期')
    return
  }
  if (!matrixImportFile.value) {
    message.warning('请选择要导入的矩阵文件')
    return
  }

  matrixSaving.value = true
  try {
    const formData = new FormData()
    formData.append('file', matrixImportFile.value)
    const response = await testResultApi.matrixImport(formData, {
      classId: matrixForm.classId,
      termId: matrixForm.termId,
      testDate: matrixForm.testDate,
    })
    if (response.code === 0) {
      if (response.data.errors?.length) {
        dialog.warning({
          title: '矩阵导入存在错误',
          content: response.data.errors.map(error => `第 ${error.row} 行 ${error.column}：${error.message}`).join('\n'),
          positiveText: '确定',
        })
      }
      message.success(`矩阵导入完成，新增 ${response.data.created} 条，更新 ${response.data.updated} 条`)
      showMatrixImportModal.value = false
      refresh()
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '矩阵导入失败')
  }
  finally {
    matrixSaving.value = false
  }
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
        hasGeneratedStatistics.value = true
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
  await termStore.initialize()
  await fetchOptions()

  // 检查是否有班级ID参数
  const classId = route.query.classId as string
  if (!searchForm.termId && termStore.selectedTermId) {
    searchForm.termId = termStore.selectedTermId
  }
  if (classId) {
    searchForm.classId = classId
    // 自动执行搜索
    handleSearch()
  }
})

watch(
  () => termStore.selectedTermId,
  async (termId) => {
    if (termId && termId !== searchForm.termId) {
      searchForm.termId = termId
      formData.termId = termId
      await fetchClasses()
      handleSearch()
    }
  },
)
</script>

<template>
  <DesktopPageShell
    badge="成绩中枢"
    title="测试成绩"
    description="把单条录入、批量录入、导入导出和统计分析收拢到同一页，先缩小范围，再决定后续处理动作。"
    helper="列表默认按学生与学期聚合展示，适合先筛选班级与学期，再做录入、统计或导出。"
    :stats="pageStats"
    filters-description="支持按学号、姓名、班级、学期、测试项目、测试日期和测试员多维检索，适合处理批量成绩数据。"
  >
    <template #heroExtra>
      <div class="result-context-card">
        <div class="result-context-kicker">
          当前视角
        </div>
        <div class="result-context-value">
          {{ currentDateLabel }}
        </div>
        <p class="result-context-copy">
          {{ selectedTermLabel }} · {{ selectedClassLabel }}
        </p>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" @click="handleOpenMatrix">
        矩阵录入
      </NButton>
      <NButton secondary @click="handleCreate">
        单条录入
      </NButton>
      <NButton secondary @click="handleOpenStatisticsModal">
        统计分析
      </NButton>
      <NDropdown :options="toolActionOptions" placement="bottom-end" @select="handleToolAction">
        <NButton>
          工具菜单
        </NButton>
      </NDropdown>
    </template>

    <template #filters>
      <NForm :model="searchForm" label-placement="top" class="page-filter-form">
        <div class="page-filter-grid">
          <NFormItem label="学号">
            <NInput
              v-model:value="searchForm.studentId"
              placeholder="请输入学号"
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
              v-model:formatted-value="testDateValue"
              value-format="yyyy-MM-dd"
              type="date"
              placeholder="请选择测试日期"
              clearable
              class="w-full"
            />
          </NFormItem>
          <NFormItem label="测试员账号">
            <NInput
              v-model:value="searchForm.testerId"
              placeholder="请输入测试员账号"
              clearable
              @keyup.enter="handleSearch"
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
            <span v-if="route.query.classId" class="page-chip">
              <span class="i-carbon-link" aria-hidden="true" />
              来自班级联动筛选
            </span>
          </div>
        </div>
      </NForm>
    </template>

    <div class="page-table-toolbar">
      <div>
        <h3 class="page-table-title">
          成绩列表
        </h3>
        <p class="page-table-helper">
          共 {{ numberFormatter.format(totalCount) }} 条记录，表格会按学生和学期聚合后动态展开测试项目成绩。
        </p>
      </div>

      <div class="page-table-tools">
        <span class="page-chip">
          <span class="i-carbon-calendar" aria-hidden="true" />
          {{ selectedTermLabel }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-group" aria-hidden="true" />
          {{ selectedClassLabel }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-task" aria-hidden="true" />
          {{ selectedTestItemLabel }}
        </span>
        <span class="page-chip">
          <span class="i-carbon-data-table" aria-hidden="true" />
          已展开 {{ testItemsDetail.length }} 个项目列
        </span>
      </div>
    </div>

    <NDataTable
      :columns="columns"
      :data="studentTestResults"
      :loading="loading"
      :pagination="pagination"
      :scroll-x="1800"
      class="page-data-table"
      remote
      @update:page="handlePageChange"
      @update:page-size="handlePageSizeChange"
    />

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
      title="查看成绩统计"
      preset="card"
      class="form-modal-shell"
    >
      <div class="form-modal-body">
        <div class="modal-intro">
          选择学期和测试项目后生成统计结果；如果已经从班级页联动进入，这里会自动带入当前班级。
        </div>

        <NForm
          ref="statisticsFormRef"
          :model="statisticsFormData"
          :rules="statisticsFormRules"
          label-placement="top"
          class="form-modal-grid"
        >
          <NFormItem label="班级" class="form-modal-span-2">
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
        </NForm>

        <div class="statistics-actions">
          <NButton type="primary" @click="handleStatistics">
            生成统计
          </NButton>
        </div>

        <div v-if="hasGeneratedStatistics && statisticsData.totalCount > 0" class="statistics-panel">
          <NGrid :cols="3" :col-gap="12" :y-gap="12">
            <NGi>
              <div class="statistics-card">
                <NStatistic label="平均分" :value="statisticsData.average.toFixed(2)" />
              </div>
            </NGi>
            <NGi>
              <div class="statistics-card">
                <NStatistic label="最高分" :value="statisticsData.highest" />
              </div>
            </NGi>
            <NGi>
              <div class="statistics-card">
                <NStatistic label="最低分" :value="statisticsData.lowest" />
              </div>
            </NGi>
            <NGi>
              <div class="statistics-card">
                <NStatistic label="及格率" :value="`${(statisticsData.passRate * 100).toFixed(2)}%`" />
              </div>
            </NGi>
            <NGi>
              <div class="statistics-card">
                <NStatistic label="总人数" :value="statisticsData.totalCount" />
              </div>
            </NGi>
          </NGrid>
        </div>

        <NEmpty
          v-else
          :description="hasGeneratedStatistics ? '当前条件下暂无可统计的数据。' : '选择学期和测试项目后生成统计结果。'"
          class="statistics-empty"
        />
      </div>
    </NModal>

    <NModal
      v-model:show="showMatrixModal"
      title="批量录入成绩"
      preset="card"
      class="form-modal-shell"
      style="width: 92vw; max-width: 1400px;"
    >
      <div class="form-modal-body">
        <div class="modal-intro">
          适合在同一个班级、同一天内集中录入多个项目成绩。先选班级和学期，再按学生逐项填写。
        </div>

        <NForm label-placement="top" class="gap-4 grid grid-cols-3">
          <NFormItem label="班级">
            <NSelect v-model:value="matrixForm.classId" :options="classOptions" placeholder="请选择班级" @update:value="loadMatrixRows" />
          </NFormItem>
          <NFormItem label="学期">
            <NSelect v-model:value="matrixForm.termId" :options="termOptions" placeholder="请选择学期" @update:value="loadMatrixRows" />
          </NFormItem>
          <NFormItem label="测试日期">
            <NDatePicker
              v-model:formatted-value="matrixForm.testDate"
              value-format="yyyy-MM-dd"
              type="date"
              class="w-full"
            />
          </NFormItem>
        </NForm>

        <NDataTable
          :columns="matrixColumns"
          :data="matrixRows"
          :loading="matrixLoading"
          :scroll-x="Math.max(1200, 300 + testItemsDetail.length * 160)"
          class="page-data-table"
          max-height="520"
        />
      </div>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showMatrixModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="matrixSaving" @click="handleSaveMatrix">
            保存矩阵
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="showImportModal"
      title="导入成绩文件"
      preset="card"
      class="form-modal-shell"
    >
      <div class="form-modal-body">
        <NSpin :show="importLoading">
          <div class="modal-intro">
            适合导入逐条成绩文件。建议先下载模板，确认字段顺序和格式后再上传。
          </div>

          <NForm label-placement="top">
            <NFormItem label="上传文件">
              <NUpload
                v-model:file-list="importFileList"
                :max="1"
                accept=".xlsx,.xls"
                @change="handleFileChange"
              >
                <NUploadDragger>
                  <div class="upload-dropzone">
                    <div class="upload-dropzone-icon">
                      <div class="i-carbon-document-import" aria-hidden="true" />
                    </div>
                    <div class="upload-dropzone-title">
                      点击或拖动文件到此处上传
                    </div>
                    <p class="upload-dropzone-copy">
                      仅支持 `.xlsx` / `.xls`。建议先下载模板，按模板字段整理后再导入。
                    </p>
                  </div>
                </NUploadDragger>
              </NUpload>
            </NFormItem>
          </NForm>

          <div class="import-tips">
            <p>1. 文件格式仅支持 Excel。</p>
            <p>2. 导入前建议先下载模板，避免字段顺序和格式不一致。</p>
            <p>3. 导入完成后如有错误，会在弹窗中集中提示。</p>
          </div>
        </NSpin>
      </div>
      <template #footer>
        <NSpace justify="end" class="form-modal-footer">
          <NButton @click="showImportModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="importLoading" @click="handleImportSubmit">
            导入
          </NButton>
        </NSpace>
      </template>
    </NModal>

    <NModal
      v-model:show="showMatrixImportModal"
      title="导入成绩矩阵"
      preset="card"
      class="form-modal-shell"
    >
      <div class="form-modal-body">
        <div class="modal-intro">
          适合以班级为单位批量导入同一天的多项目成绩。先确认班级、学期和测试日期，再上传矩阵文件。
        </div>

        <NForm label-placement="top" class="gap-4 grid grid-cols-3">
          <NFormItem label="班级">
            <NSelect v-model:value="matrixForm.classId" :options="classOptions" placeholder="请选择班级" />
          </NFormItem>
          <NFormItem label="学期">
            <NSelect v-model:value="matrixForm.termId" :options="termOptions" placeholder="请选择学期" />
          </NFormItem>
          <NFormItem label="测试日期">
            <NDatePicker
              v-model:formatted-value="matrixForm.testDate"
              value-format="yyyy-MM-dd"
              type="date"
              class="w-full"
            />
          </NFormItem>
          <NFormItem label="上传矩阵文件" class="col-span-3">
            <NUpload
              v-model:file-list="matrixImportFileList"
              :max="1"
              accept=".xlsx,.xls"
              :default-upload="false"
              @change="handleMatrixImportFileChange"
            >
              <NUploadDragger>
                <div class="upload-dropzone">
                  <div class="upload-dropzone-icon">
                    <div class="i-carbon-document-import" aria-hidden="true" />
                  </div>
                  <div class="upload-dropzone-title">
                    上传矩阵导入文件
                  </div>
                  <p class="upload-dropzone-copy">
                    请先下载矩阵模板，按班级学生与项目列填写后再导入。
                  </p>
                </div>
              </NUploadDragger>
            </NUpload>
          </NFormItem>
        </NForm>
      </div>
      <template #footer>
        <NSpace justify="end">
          <NButton @click="showMatrixImportModal = false">
            取消
          </NButton>
          <NButton type="primary" :loading="matrixSaving" @click="handleSubmitMatrixImport">
            开始导入
          </NButton>
        </NSpace>
      </template>
    </NModal>
  </DesktopPageShell>
</template>

<style scoped>
.result-context-card {
  min-width: 220px;
  padding: 16px 18px;
  border-radius: 22px;
  background: #0f172a;
  color: white;
  box-shadow: 0 22px 56px -30px rgba(15, 23, 42, 0.45);
}

.result-context-kicker {
  color: rgba(255, 255, 255, 0.62);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.result-context-value {
  margin-top: 10px;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
}

.result-context-copy {
  margin: 10px 0 0;
  color: rgba(255, 255, 255, 0.72);
  font-size: 12px;
  line-height: 1.6;
}

.modal-intro {
  margin-bottom: 16px;
  padding: 12px 14px;
  border-radius: 18px;
  background: rgba(248, 250, 252, 0.9);
  color: #475569;
  font-size: 13px;
  line-height: 1.7;
}

.statistics-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 8px;
}

.statistics-panel {
  margin-top: 18px;
}

.statistics-empty {
  margin-top: 18px;
  padding: 12px 0 6px;
}

.statistics-card {
  padding: 16px;
  border: 1px solid rgba(15, 23, 42, 0.05);
  border-radius: 18px;
  background: rgba(248, 250, 252, 0.84);
}

.upload-dropzone-title {
  color: #0f172a;
  font-size: 16px;
  font-weight: 600;
}

.upload-dropzone-copy {
  max-width: 24rem;
  margin: 8px auto 0;
  color: #64748b;
  font-size: 13px;
  line-height: 1.7;
}

.import-tips {
  margin-top: 16px;
  color: #64748b;
  font-size: 13px;
  line-height: 1.8;
}

.import-tips p {
  margin: 0;
}

.import-tips p + p {
  margin-top: 6px;
}

@media (max-width: 768px) {
  .result-context-card {
    min-width: 0;
  }

  .result-context-value {
    font-size: 24px;
  }
}
</style>
