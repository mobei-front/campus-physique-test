import { createGlobalState } from '@vueuse/core'
import {
  useDialog,
  useLoadingBar,
  useMessage,
  useModal,
  useNotification,
} from 'naive-ui'
import { defineComponent } from 'vue'

const useNaiveUIInstances = createGlobalState(() => ({
  loadingBar: { value: null as ReturnType<typeof useLoadingBar> | null },
  message: { value: null as ReturnType<typeof useMessage> | null },
  notification: { value: null as ReturnType<typeof useNotification> | null },
  dialog: { value: null as ReturnType<typeof useDialog> | null },
  modal: { value: null as ReturnType<typeof useModal> | null },
}))

export const NaiveUIHooksProvider = defineComponent({
  name: 'NaiveUIHooksProvider',
  setup() {
    const instances = useNaiveUIInstances()
    instances.loadingBar.value = useLoadingBar()
    instances.message.value = useMessage()
    instances.notification.value = useNotification()
    instances.dialog.value = useDialog()
    instances.modal.value = useModal()

    return () => null
  },
})

export function useNaiveUIHooks() {
  const instances = useNaiveUIInstances()

  if (!instances.loadingBar.value || !instances.message.value || !instances.notification.value || !instances.dialog.value || !instances.modal.value) {
    throw new Error('NaiveUIHooksProvider not initialized. Please ensure it is rendered within Naive UI providers.')
  }

  return {
    loadingBar: instances.loadingBar.value,
    message: instances.message.value,
    notification: instances.notification.value,
    dialog: instances.dialog.value,
    modal: instances.modal.value,
  }
}
