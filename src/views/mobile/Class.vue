<script setup lang="ts">
import { NButton, NCard, NEmpty } from 'naive-ui'

const classes = [
  { id: 1, name: '高一(1)班', students: 45, teacher: '张老师' },
  { id: 2, name: '高一(2)班', students: 42, teacher: '李老师' },
  { id: 3, name: '高一(3)班', students: 44, teacher: '王老师' },
]
</script>

<template>
  <div class="p-4">
    <div class="mb-4 flex items-center justify-between">
      <h1 class="text-xl text-gray-800 font-bold dark:text-white">
        班级管理
      </h1>
      <NButton size="small">
        添加班级
      </NButton>
    </div>

    <div class="space-y-3">
      <NCard
        v-for="cls in classes"
        :key="cls.id"
        size="small"
        class="mb-3"
      >
        <div class="mb-2 flex items-center justify-between">
          <div class="font-medium">
            {{ cls.name }}
          </div>
          <div class="text-sm text-blue-500">
            {{ cls.students }}人
          </div>
        </div>
        <div class="text-sm text-gray-500">
          班主任：{{ cls.teacher }}
        </div>
      </NCard>

      <NEmpty v-if="classes.length === 0" description="暂无班级数据" />
    </div>
  </div>
</template>
