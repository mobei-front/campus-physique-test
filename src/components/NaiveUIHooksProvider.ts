import {
  useDialog,
  useLoadingBar,
  useMessage,
  useModal,
  useNotification,
} from 'naive-ui'
import { defineComponent, getCurrentInstance } from 'vue'

let loadingBarInstance: ReturnType<typeof useLoadingBar> | null = null
let messageInstance: ReturnType<typeof useMessage> | null = null
let notificationInstance: ReturnType<typeof useNotification> | null = null
let dialogInstance: ReturnType<typeof useDialog> | null = null
let modalInstance: ReturnType<typeof useModal> | null = null

export const NaiveUIHooksProvider = defineComponent({
  name: 'NaiveUIHooksProvider',
  setup() {
    loadingBarInstance = useLoadingBar()
    messageInstance = useMessage()
    notificationInstance = useNotification()
    dialogInstance = useDialog()
    modalInstance = useModal()

    const app = getCurrentInstance()
    if (app) {
      app.appContext.config.globalProperties.$loadingBar = loadingBarInstance
      app.appContext.config.globalProperties.$message = messageInstance
      app.appContext.config.globalProperties.$notification = notificationInstance
      app.appContext.config.globalProperties.$dialog = dialogInstance
      app.appContext.config.globalProperties.$modal = modalInstance
    }

    return () => null
  },
})

export function useNaiveUIHooks() {
  if (!loadingBarInstance || !messageInstance || !notificationInstance || !dialogInstance || !modalInstance) {
    throw new Error('NaiveUIHooksProvider not initialized. Please ensure it is rendered within Naive UI providers.')
  }

  return {
    loadingBar: loadingBarInstance,
    message: messageInstance,
    notification: notificationInstance,
    dialog: dialogInstance,
    modal: modalInstance,
  }
}
