import type { useDialog, useMessage, useNotification } from 'naive-ui'
import type { ApiError } from '@/api'
import { ref } from 'vue'

const globalMessage = ref<ReturnType<typeof useMessage> | null>(null)
const globalNotification = ref<ReturnType<typeof useNotification> | null>(null)
const globalDialog = ref<ReturnType<typeof useDialog> | null>(null)

export function setupNaiveUIMessage(
  message: ReturnType<typeof useMessage>,
  notification: ReturnType<typeof useNotification>,
  dialog: ReturnType<typeof useDialog>,
): void {
  globalMessage.value = message
  globalNotification.value = notification
  globalDialog.value = dialog
}

export function useAppMessage() {
  function success(content: string, duration = 3000): void {
    globalMessage.value?.success(content, { duration })
  }

  function error(content: string, duration = 5000): void {
    globalMessage.value?.error(content, { duration })
  }

  function warning(content: string, duration = 4000): void {
    globalMessage.value?.warning(content, { duration })
  }

  function info(content: string, duration = 3000): void {
    globalMessage.value?.info(content, { duration })
  }

  function loading(content: string, duration = 0): void {
    globalMessage.value?.loading(content, { duration })
  }

  return {
    success,
    error,
    warning,
    info,
    loading,
  }
}

export function useAppNotification() {
  function notify(options: {
    title: string
    content?: string
    type?: 'success' | 'error' | 'warning' | 'info'
    duration?: number
  }): void {
    const { title, content, type = 'info', duration = 4500 } = options
    globalNotification.value?.create({
      title,
      content,
      type,
      duration,
    })
  }

  function success(title: string, content?: string): void {
    notify({ title, content, type: 'success' })
  }

  function error(title: string, content?: string): void {
    notify({ title, content, type: 'error', duration: 6000 })
  }

  function warning(title: string, content?: string): void {
    notify({ title, content, type: 'warning' })
  }

  function info(title: string, content?: string): void {
    notify({ title, content, type: 'info' })
  }

  return {
    notify,
    success,
    error,
    warning,
    info,
  }
}

export function useAppDialog() {
  function confirm(options: {
    title: string
    content?: string
    positiveText?: string
    negativeText?: string
    onPositiveClick?: () => void | Promise<void>
    onNegativeClick?: () => void
  }): void {
    const {
      title,
      content,
      positiveText = '确认',
      negativeText = '取消',
      onPositiveClick,
      onNegativeClick,
    } = options

    globalDialog.value?.info({
      title,
      content,
      positiveText,
      negativeText,
      onPositiveClick,
      onNegativeClick,
    })
  }

  function warning(options: {
    title: string
    content?: string
    positiveText?: string
    negativeText?: string
    onPositiveClick?: () => void | Promise<void>
    onNegativeClick?: () => void
  }): void {
    const {
      title,
      content,
      positiveText = '确认',
      negativeText = '取消',
      onPositiveClick,
      onNegativeClick,
    } = options

    globalDialog.value?.warning({
      title,
      content,
      positiveText,
      negativeText,
      onPositiveClick,
      onNegativeClick,
    })
  }

  function danger(options: {
    title: string
    content?: string
    positiveText?: string
    negativeText?: string
    onPositiveClick?: () => void | Promise<void>
    onNegativeClick?: () => void
  }): void {
    const {
      title,
      content,
      positiveText = '确认删除',
      negativeText = '取消',
      onPositiveClick,
      onNegativeClick,
    } = options

    globalDialog.value?.error({
      title,
      content,
      positiveText,
      negativeText,
      onPositiveClick,
      onNegativeClick,
    })
  }

  return {
    confirm,
    warning,
    danger,
  }
}

export function useErrorHandler() {
  const { error: errorMessage } = useAppMessage()

  function handleApiError(err: unknown, fallbackMessage = '操作失败'): void {
    const apiError = err as ApiError
    const message = apiError?.message || fallbackMessage
    errorMessage(message)
  }

  return {
    handleApiError,
  }
}
