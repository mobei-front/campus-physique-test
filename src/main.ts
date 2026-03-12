import { createPinia } from 'pinia'
import { createApp } from 'vue'

import App from './App.vue'
import router, { setupRouterGuards } from './router'

import 'virtual:uno.css'
import './styles/main.scss'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

setupRouterGuards()

if (import.meta.hot) {
  import.meta.hot.accept()
  import.meta.hot.dispose(() => {
    app.unmount()
  })
}

app.mount('#app')
