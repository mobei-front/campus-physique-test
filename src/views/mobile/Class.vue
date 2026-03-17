<script setup lang="ts">
import type { ClassResp } from '@/api'
import { NButton, NEmpty, NInput, NSpin } from 'naive-ui'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { classApi } from '@/api'
import MobilePageShell from '@/components/mobile/MobilePageShell.vue'
import MobileSectionCard from '@/components/mobile/MobileSectionCard.vue'
import { useNaiveUIHooks } from '@/components/NaiveUIHooksProvider'

const router = useRouter()
const { message } = useNaiveUIHooks()

const loading = ref(false)
const loadingMore = ref(false)
const classes = ref<ClassResp[]>([])
const total = ref(0)
const page = ref(1)
const pageSize = 6

const filters = reactive({
  keyword: '',
})

const hasMore = computed(() => classes.value.length < total.value)
const helperText = computed(() => total.value ? `已收录 ${total.value} 个班级，当前展示 ${classes.value.length} 个。` : '按班级名称搜索，并直接跳转到对应班级的成绩页。')

async function fetchClasses(options?: { append?: boolean }) {
  const append = options?.append ?? false

  if (append) {
    loadingMore.value = true
  }
  else {
    loading.value = true
  }

  try {
    const response = await classApi.list({
      page: page.value,
      pageSize,
      name: filters.keyword || undefined,
      sortBy: 'createdAt',
      order: 'desc',
    })

    if (response.code === 0 && response.data) {
      total.value = response.data.pagination.total
      classes.value = append
        ? [...classes.value, ...response.data.list]
        : response.data.list
      return
    }

    message.error(response.message || '班级数据加载失败')
  }
  catch (error) {
    message.error(error instanceof Error ? error.message : '班级数据加载失败')
  }
  finally {
    loading.value = false
    loadingMore.value = false
  }
}

async function refreshClasses() {
  page.value = 1
  await fetchClasses()
}

async function loadMore() {
  if (!hasMore.value || loadingMore.value)
    return

  page.value += 1
  await fetchClasses({ append: true })
}

function handleViewResults(item: ClassResp) {
  router.push({
    path: '/mobile/test-results',
    query: { classId: item.id },
  })
}

onMounted(() => {
  refreshClasses()
})
</script>

<template>
  <MobilePageShell
    badge="班级管理"
    title="班级总览"
    description="针对手机端重排了班级信息卡片，重点保留人数、归属和成绩入口。"
    :helper="helperText"
  >
    <template #hero-extra>
      <div class="text-white px-4 py-3 rounded-[24px] bg-slate-900 shadow-[0_18px_46px_-24px_rgba(15,23,42,0.55)]">
        <div class="text-[11px] text-white/60 tracking-[0.16em] uppercase">
          班级总数
        </div>
        <div class="text-3xl leading-none font-semibold mt-2">
          {{ total }}
        </div>
      </div>
    </template>

    <template #actions>
      <NButton type="primary" strong secondary @click="refreshClasses">
        刷新列表
      </NButton>
    </template>

    <MobileSectionCard variant="soft" compact>
      <div class="flex gap-3 items-center">
        <NInput
          v-model:value="filters.keyword"
          clearable
          placeholder="搜索班级名称"
          round
          @keyup.enter="refreshClasses"
        >
          <template #prefix>
            <div class="i-carbon-search text-slate-400" />
          </template>
        </NInput>
        <NButton type="primary" @click="refreshClasses">
          查询
        </NButton>
      </div>
    </MobileSectionCard>

    <MobileSectionCard title="班级列表" description="点击“查看成绩”即可带着班级筛选进入成绩页。">
      <NSpin :show="loading">
        <div v-if="classes.length" class="space-y-3">
          <article
            v-for="item in classes"
            :key="item.id"
            class="px-4 py-4 rounded-[24px] bg-slate-50/88 shadow-[inset_0_1px_0_rgba(255,255,255,0.92)]"
          >
            <div class="flex gap-3 items-start justify-between">
              <div class="flex-1 min-w-0">
                <h3 class="text-base text-slate-900 font-semibold truncate">
                  {{ item.name }}
                </h3>
                <p class="text-sm text-slate-600 mt-2">
                  {{ item.departmentName || '未分配部门' }}
                </p>
              </div>

              <div class="px-3 py-2 text-right rounded-[22px] bg-white shadow-[0_16px_34px_-24px_rgba(15,23,42,0.3)]">
                <div class="text-xl text-primary-700 font-semibold">
                  {{ item.studentCount }}
                </div>
                <div class="text-[11px] text-slate-400">
                  学生
                </div>
              </div>
            </div>

            <div class="text-[13px] text-slate-500 mt-4 gap-3 grid grid-cols-2">
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  班级编码
                </div>
                <div class="text-slate-700 mt-1">
                  {{ item.code }}
                </div>
              </div>
              <div class="px-3 py-2 rounded-2xl bg-white/75">
                <div class="text-[11px] text-slate-400">
                  班主任
                </div>
                <div class="text-slate-700 mt-1">
                  {{ item.headTeacherName || '未设置' }}
                </div>
              </div>
            </div>

            <div class="mt-4">
              <NButton secondary block type="primary" @click="handleViewResults(item)">
                查看成绩
              </NButton>
            </div>
          </article>
        </div>

        <NEmpty v-else description="暂无班级数据" class="py-6" />

        <div v-if="hasMore" class="mt-4">
          <NButton secondary block :loading="loadingMore" @click="loadMore">
            加载更多
          </NButton>
        </div>
      </NSpin>
    </MobileSectionCard>
  </MobilePageShell>
</template>
