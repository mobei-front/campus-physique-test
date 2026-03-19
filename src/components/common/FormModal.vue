<script setup lang="ts">
import type { FormInst, FormRules } from 'naive-ui'
import {
  NButton,
  NCheckbox,
  NDatePicker,
  NForm,
  NFormItem,
  NInput,
  NInputNumber,
  NModal,
  NRadio,
  NRadioGroup,
  NSelect,
  NSpace,
  NSpin,
  NSwitch,
  NText,
} from 'naive-ui'
import { ref, watch } from 'vue'

// 表单字段类型定义
export interface FormField {
  name: string
  label: string
  type: 'input' | 'textarea' | 'number' | 'select' | 'date' | 'checkbox' | 'radio' | 'switch' | 'text' | 'password'
  placeholder?: string
  options?: Array<{ label: string, value: any }>
  multiple?: boolean
  rows?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  default?: any
  span?: 1 | 2
}

const props = defineProps<{
  show: boolean
  title: string
  loading?: boolean
  formModel: Record<string, any>
  formRules?: FormRules
  fields: FormField[]
}>()

const emit = defineEmits<{
  'update:show': [value: boolean]
  'submit': [formRef: FormInst]
  'cancel': []
}>()

const formRef = ref<FormInst | null>(null)

// 本地存储 show 值，避免直接修改 prop
const showValue = ref(props.show)

// 监听 props.show 变化，同步到本地
watch(() => props.show, (newValue) => {
  showValue.value = newValue
})

// 监听本地 showValue 变化，通知父组件
watch(showValue, (newValue) => {
  emit('update:show', newValue)
})

function handleCancel() {
  emit('cancel')
  showValue.value = false
}

function isWideField(field: FormField) {
  return field.span === 2 || field.type === 'textarea' || field.type === 'text'
}

function normalizeDateValue(value: unknown): string | undefined {
  if (!value) {
    return undefined
  }

  if (typeof value === 'string') {
    return value
  }

  if (typeof value === 'number') {
    return new Date(value).toISOString().slice(0, 10)
  }

  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10)
  }

  return undefined
}

function handleDateUpdate(fieldName: string, value: string | null) {
  props.formModel[fieldName] = value || null
}

async function handleSubmit() {
  if (!formRef.value)
    return null

  try {
    await formRef.value.validate()
    emit('submit', formRef.value)
  }
  catch {
    // 表单验证失败，不做处理
    return null
  }
}

// 暴露 formRef 给父组件
defineExpose({
  formRef,
})
</script>

<template>
  <NModal
    v-model:show="showValue"
    :title="title"
    preset="card"
    class="form-modal-shell"
  >
    <div class="form-modal-body">
      <NSpin :show="loading">
        <NForm
          ref="formRef"
          :model="formModel"
          :rules="formRules"
          label-placement="top"
          class="form-modal-grid"
        >
          <NFormItem
            v-for="field in fields"
            :key="field.name"
            :label="field.label"
            :path="field.name"
            :class="{ 'form-modal-span-2': isWideField(field) }"
          >
            <template v-if="field.type === 'input'">
              <NInput
                v-model:value="formModel[field.name]"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                clearable
              />
            </template>
            <template v-else-if="field.type === 'textarea'">
              <NInput
                v-model:value="formModel[field.name]"
                type="textarea"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                :rows="field.rows || 4"
              />
            </template>
            <template v-else-if="field.type === 'password'">
              <NInput
                v-model:value="formModel[field.name]"
                show-password-on="click"
                type="password"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                clearable
              />
            </template>
            <template v-else-if="field.type === 'number'">
              <NInputNumber
                v-model:value="formModel[field.name]"
                :min="field.min"
                :max="field.max"
                :step="field.step"
                :disabled="field.disabled"
                class="w-full"
              />
            </template>
            <template v-else-if="field.type === 'select'">
              <NSelect
                v-model:value="formModel[field.name]"
                :options="field.options"
                :multiple="field.multiple"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                clearable
              />
            </template>
            <template v-else-if="field.type === 'date'">
              <NDatePicker
                :formatted-value="normalizeDateValue(formModel[field.name])"
                value-format="yyyy-MM-dd"
                type="date"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                clearable
                class="w-full"
                @update:formatted-value="value => handleDateUpdate(field.name, value)"
              />
            </template>
            <template v-else-if="field.type === 'checkbox'">
              <NCheckbox
                v-model:checked="formModel[field.name]"
                :disabled="field.disabled"
              />
            </template>
            <template v-else-if="field.type === 'radio'">
              <NRadioGroup
                v-model:value="formModel[field.name]"
                :disabled="field.disabled || false"
              >
                <NRadio
                  v-for="option in field.options"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </NRadio>
              </NRadioGroup>
            </template>
            <template v-else-if="field.type === 'switch'">
              <NSwitch
                v-model:value="formModel[field.name]"
                :disabled="field.disabled"
              />
            </template>
            <template v-else-if="field.type === 'text'">
              <NText>{{ formModel[field.name] || '' }}</NText>
            </template>
            <template v-else>
              <NInput
                v-model:value="formModel[field.name]"
                :placeholder="field.placeholder"
                :disabled="field.disabled"
                clearable
              />
            </template>
          </NFormItem>
        </NForm>
      </NSpin>
    </div>
    <template #footer>
      <NSpace justify="end" class="form-modal-footer">
        <NButton @click="handleCancel">
          取消
        </NButton>
        <NButton type="primary" :loading="loading" @click="handleSubmit">
          确定
        </NButton>
      </NSpace>
    </template>
  </NModal>
</template>
