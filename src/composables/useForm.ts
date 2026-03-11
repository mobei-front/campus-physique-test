import type { FormInst, FormItemInst, FormRules } from 'naive-ui'
import type { Ref } from 'vue'
import { ref } from 'vue'

export interface UseFormOptions<T> {
  defaultValues?: T
  rules?: FormRules
  onSubmit?: (values: T) => Promise<void> | void
}

export interface UseFormReturn<T> {
  formRef: Ref<FormInst | null>
  formValue: Ref<T>
  loading: Ref<boolean>
  errors: Ref<Record<string, string>>
  validate: () => Promise<boolean>
  validateField: (path: string) => Promise<boolean>
  restoreValidation: () => void
  reset: (values?: Partial<T>) => void
  setValues: (values: Partial<T>) => void
  setErrors: (errors: Record<string, string>) => void
  clearErrors: () => void
  handleSubmit: () => Promise<void>
}

export function useForm<T extends Record<string, unknown>>(options: UseFormOptions<T> = {}): UseFormReturn<T> {
  const { defaultValues, onSubmit } = options

  const formRef = ref<FormInst | null>(null)
  const formValue = ref<T>((defaultValues || {}) as T) as Ref<T>
  const loading = ref(false)
  const errors = ref<Record<string, string>>({})

  async function validate(): Promise<boolean> {
    try {
      await formRef.value?.validate()
      return true
    }
    catch {
      return false
    }
  }

  async function validateField(path: string): Promise<boolean> {
    try {
      await (formRef.value as unknown as FormItemInst)?.validate(undefined, (rule: unknown) => {
        const r = rule as { path?: string }
        return r.path === path
      })
      return true
    }
    catch {
      return false
    }
  }

  function restoreValidation(): void {
    formRef.value?.restoreValidation()
  }

  function reset(values?: Partial<T>): void {
    formValue.value = { ...defaultValues, ...values } as T
    errors.value = {}
    restoreValidation()
  }

  function setValues(values: Partial<T>): void {
    formValue.value = { ...formValue.value, ...values } as T
  }

  function setErrors(newErrors: Record<string, string>): void {
    errors.value = newErrors
  }

  function clearErrors(): void {
    errors.value = {}
  }

  async function handleSubmit(): Promise<void> {
    const isValid = await validate()
    if (!isValid)
      return

    if (onSubmit) {
      loading.value = true
      try {
        await onSubmit(formValue.value)
      }
      finally {
        loading.value = false
      }
    }
  }

  return {
    formRef,
    formValue,
    loading,
    errors,
    validate,
    validateField,
    restoreValidation,
    reset,
    setValues,
    setErrors,
    clearErrors,
    handleSubmit,
  }
}
