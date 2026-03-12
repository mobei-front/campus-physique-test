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
import { h, ref, toValue, watch } from 'vue'

// 表单字段类型定义
export interface FormField {
  name: string
  label: string
  type: 'input' | 'textarea' | 'number' | 'select' | 'date' | 'checkbox' | 'radio' | 'switch' | 'text'
  placeholder?: string
  options?: Array<{ label: string, value: any }>
  rows?: number
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  default?: any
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

// 渲染字段组件
const RenderField = {
  props: {
    field: {
      type: Object as () => FormField,
      required: true,
    },
    modelValue: {
      type: [String, Number, Boolean, Object, Array],
      default: undefined,
    },
  },
  emits: ['update:modelValue'],
  setup(props: any, { emit }: any) {
    return () => {
      switch (props.field.type) {
        case 'input':
          return h(NInput, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: string) => {
              emit('update:modelValue', value)
            },
            'placeholder': props.field.placeholder,
            'disabled': props.field.disabled,
          })
        case 'textarea':
          return h(NInput, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: string) => {
              emit('update:modelValue', value)
            },
            'type': 'textarea',
            'placeholder': props.field.placeholder,
            'disabled': props.field.disabled,
            'rows': props.field.rows || 3,
          })
        case 'number':
          return h(NInputNumber, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: number) => {
              emit('update:modelValue', value)
            },
            'min': props.field.min,
            'max': props.field.max,
            'step': props.field.step,
            'disabled': props.field.disabled,
          })
        case 'select':
          return h(NSelect, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: any) => {
              emit('update:modelValue', value)
            },
            'options': props.field.options,
            'placeholder': props.field.placeholder,
            'disabled': props.field.disabled,
          })
        case 'date':
          return h(NDatePicker, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: string) => {
              emit('update:modelValue', value)
            },
            'type': 'date',
            'placeholder': props.field.placeholder,
            'disabled': props.field.disabled,
          })
        case 'checkbox':
          return h(NCheckbox, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: boolean) => {
              emit('update:modelValue', value)
            },
            'disabled': props.field.disabled,
          })
        case 'radio':
          return h(NRadioGroup, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: any) => {
              emit('update:modelValue', value)
            },
            'disabled': props.field.disabled || false,
          }, () => {
            return props.field.options?.map((option: { label: string, value: any }) => h(NRadio, {
              value: option.value,
            }, () => option.label))
          })
        case 'switch':
          return h(NSwitch, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: boolean) => {
              emit('update:modelValue', value)
            },
            'disabled': props.field.disabled,
          })
        case 'text':
          return h(NText, null, () => props.modelValue || '')
        default:
          return h(NInput, {
            'modelValue': props.modelValue,
            'onUpdate:modelValue': (value: string) => {
              emit('update:modelValue', value)
            },
            'placeholder': props.field.placeholder,
            'disabled': props.field.disabled,
          })
      }
    }
  },
}
</script>

<template>
  <NModal
    v-model:show="showValue"
    :title="title"
    preset="card"
    style="width: 500px"
  >
    <NSpin :show="loading">
      <NForm
        ref="formRef"
        :model="formModel"
        :rules="formRules"
        label-placement="left"
        label-width="100"
      >
        <NFormItem
          v-for="field in fields"
          :key="field.name"
          :label="field.label"
          :path="field.name"
        >
          <RenderField
            :field="field"
            :model-value="formModel[field.name]"
            @update:model-value="(value: any) => formModel[field.name] = value"
          />
        </NFormItem>
      </NForm>
    </NSpin>
    <template #footer>
      <NSpace justify="end">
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
