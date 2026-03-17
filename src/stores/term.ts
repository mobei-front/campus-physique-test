import type { TermResp } from '@/api'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { termApi } from '@/api'

const TERM_STORAGE_KEY = 'selectedTermId'

export const useTermStore = defineStore('term', () => {
  const options = ref<Array<{ label: string, value: string, isCurrent?: boolean }>>([])
  const currentTerm = ref<TermResp | null>(null)
  const selectedTermId = ref<string>(localStorage.getItem(TERM_STORAGE_KEY) || '')
  const loading = ref(false)
  const initialized = ref(false)

  const selectedTerm = computed(() => {
    return options.value.find(item => item.value === selectedTermId.value) || null
  })

  async function fetchOptions() {
    const response = await termApi.getOptions()
    if (response.code === 0 && response.data) {
      options.value = response.data.map(item => ({
        label: item.label || item.name,
        value: item.value || item.id,
        isCurrent: item.isCurrent,
      }))
    }
  }

  async function fetchCurrent() {
    const response = await termApi.getCurrent()
    if (response.code === 0 && response.data) {
      currentTerm.value = response.data
    }
  }

  async function initialize(force = false) {
    if (initialized.value && !force)
      return

    loading.value = true
    try {
      await Promise.all([fetchOptions(), fetchCurrent()])
      if (!selectedTermId.value && currentTerm.value?.id) {
        setSelectedTerm(currentTerm.value.id)
      }
      else if (selectedTermId.value && !options.value.some(item => item.value === selectedTermId.value)) {
        setSelectedTerm(currentTerm.value?.id || '')
      }
      initialized.value = true
    }
    finally {
      loading.value = false
    }
  }

  function setSelectedTerm(termId: string) {
    selectedTermId.value = termId
    if (termId) {
      localStorage.setItem(TERM_STORAGE_KEY, termId)
    }
    else {
      localStorage.removeItem(TERM_STORAGE_KEY)
    }
  }

  return {
    options,
    currentTerm,
    selectedTermId,
    selectedTerm,
    loading,
    initialized,
    initialize,
    fetchOptions,
    fetchCurrent,
    setSelectedTerm,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useTermStore, import.meta.hot))
}
