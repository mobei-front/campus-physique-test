import type { ApiError } from '@/api'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'

export function useAppMessage() {
  const { message } = useNaiveUIHooks()

  function success(content: string, duration = 3000): void {
    message.success(content, { duration })
  }

  function error(content: string, duration = 5000): void {
    message.error(content, { duration })
  }

  function warning(content: string, duration = 4000): void {
    message.warning(content, { duration })
  }

  function info(content: string, duration = 3000): void {
    message.info(content, { duration })
  }

  function loading(content: string, duration = 0): void {
    message.loading(content, { duration })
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
  const { notification } = useNaiveUIHooks()

  function notify(options: {
    title: string
    content?: string
    type?: 'success' | 'error' | 'warning' | 'info'
    duration?: number
  }): void {
    const { title, content, type = 'info', duration = 4500 } = options
    notification.create({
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
  const { dialog } = useNaiveUIHooks()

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

    dialog.info({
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

    dialog.warning({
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

    dialog.error({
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
