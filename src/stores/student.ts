import type { StudentResp } from '@/api'
import { acceptHMRUpdate, defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { studentApi } from '@/api'

export const useStudentStore = defineStore('student', () => {
  const currentStudent = ref<StudentResp | null>(null)
  const loading = ref(false)

  const requiresStatusNoCompletion = computed(() => {
    return !!currentStudent.value?.useStudentStatusNoMapping && !currentStudent.value?.studentStatusNo
  })

  async function fetchCurrent(force = false) {
    if (currentStudent.value && !force) {
      return currentStudent.value
    }
    loading.value = true
    try {
      const response = await studentApi.me()
      if (response.code === 0 && response.data) {
        currentStudent.value = response.data
        return response.data
      }
      return null
    }
    finally {
      loading.value = false
    }
  }

  function clear() {
    currentStudent.value = null
  }

  return {
    currentStudent,
    loading,
    requiresStatusNoCompletion,
    fetchCurrent,
    clear,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useStudentStore, import.meta.hot))
}
