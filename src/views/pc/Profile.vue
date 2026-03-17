<script setup lang="ts">
import type { StudentResp, UpdateCurrentStudentRequest } from '@/api'
import {
  NButton,
  NCard,
  NForm,
  NFormItem,
  NInput,
  NQrCode,
} from 'naive-ui'
import { computed, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
import { studentApi } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'
import DesktopPageShell from '@/components/pc/DesktopPageShell.vue'
import { useLoading } from '@/composables/useLoading'
import { useStudentStore, useUserStore } from '@/stores'

const route = useRoute()
const { message } = useNaiveUIHooks()
const { wrap } = useLoading()
const userStore = useUserStore()
const studentStore = useStudentStore()

const currentStudent = ref<StudentResp | null>(null)
const saving = ref(false)
const formData = reactive<UpdateCurrentStudentRequest>({
  studentName: '',
  studentStatusNo: '',
  phone: '',
  email: '',
})

const isForced = computed(() => route.query.forceStatusNo === '1')

async function loadStudent() {
  const student = await studentStore.fetchCurrent(true)
  currentStudent.value = student
  formData.studentName = student?.studentName || ''
  formData.studentStatusNo = student?.studentStatusNo || ''
  formData.phone = student?.phone || ''
  formData.email = student?.email || ''
}

async function handleSubmit() {
  saving.value = true
  try {
    const response = await studentApi.updateMe({
      studentName: formData.studentName,
      studentStatusNo: formData.studentStatusNo || undefined,
      phone: formData.phone,
      email: formData.email,
    })
    if (response.code === 0) {
      currentStudent.value = response.data
      await studentStore.fetchCurrent(true)
      message.success('学生信息已保存')
    }
    else {
      message.error(response.message)
    }
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '保存失败')
  }
  finally {
    saving.value = false
  }
}

void loadStudent()
</script>

<template>
  <DesktopPageShell
    badge="个人档案"
    title="学生个人档案"
    description="桌面端学生用户可在这里查看身份码、基础信息，并在启用学籍号映射时完成必填补录。"
    :helper="isForced ? '当前必须先补全学籍号后才能继续使用系统。' : '这里展示当前学生在体测系统中的个人资料。'"
    :stats="[
      { label: '当前角色', value: userStore.userRole || '--', hint: '登录主角色', icon: 'i-carbon-user-role' },
      { label: '班级', value: currentStudent?.className || '--', hint: '当前所属班级', icon: 'i-carbon-group' },
      { label: '显示学号', value: currentStudent?.studentId || '--', hint: '系统当前显示的学号', icon: 'i-carbon-id-management' },
    ]"
  >
    <div class="gap-4 grid lg:grid-cols-[minmax(0,1.2fr)_360px]">
      <NCard title="基础信息" :bordered="false">
        <NForm label-placement="top">
          <NFormItem label="姓名">
            <NInput v-model:value="formData.studentName" placeholder="请输入姓名" />
          </NFormItem>
          <NFormItem label="学籍号">
            <NInput v-model:value="formData.studentStatusNo" placeholder="请输入学籍号" />
          </NFormItem>
          <NFormItem label="手机号">
            <NInput v-model:value="formData.phone" placeholder="请输入手机号" />
          </NFormItem>
          <NFormItem label="邮箱">
            <NInput v-model:value="formData.email" placeholder="请输入邮箱" />
          </NFormItem>
          <div class="flex justify-end">
            <NButton type="primary" :loading="saving" @click="handleSubmit">
              保存资料
            </NButton>
          </div>
        </NForm>
      </NCard>

      <NCard title="身份码" :bordered="false">
        <div class="py-2 flex flex-col gap-4 items-center">
          <NQrCode
            :value="currentStudent?.identityCode || 'UNAVAILABLE'"
            :size="220"
            color="#0f172a"
            background-color="#ffffff"
          />
          <div class="text-lg tracking-[0.18em] font-mono font-semibold text-center break-all">
            {{ currentStudent?.identityCode || '未生成' }}
          </div>
          <div class="text-sm text-slate-500 leading-6 text-center">
            该身份码可用于体测签到、学生身份识别与成绩关联。
          </div>
        </div>
      </NCard>
    </div>
  </DesktopPageShell>
</template>
