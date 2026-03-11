<script setup lang="ts">
import {
  NButton,
  NCard,
  NCheckbox,
  NDivider,
  NFormItem,
  NInput,
  NRadioButton,
  NRadioGroup,
  NSelect,
  NSpace,
} from 'naive-ui'
import { ref } from 'vue'
import { usePreferencesStore } from '@/stores/preferences'

const preferencesStore = usePreferencesStore()

const languageOptions = [
  { label: '简体中文', value: 'zh-CN' },
  { label: 'English', value: 'en-US' },
]

const themeOptions = [
  { label: '浅色', value: 'light' },
  { label: '深色', value: 'dark' },
  { label: '跟随系统', value: 'auto' },
]

const layoutOptions = [
  { label: '侧边栏布局', value: 'side' },
  { label: '顶部布局', value: 'top' },
  { label: '混合布局', value: 'mix' },
]

const contentWidthOptions = [
  { label: '流式', value: 'fluid' },
  { label: '定宽', value: 'fixed' },
]

const importJson = ref('')

function handleExport() {
  const json = preferencesStore.exportPreferences()
  importJson.value = json
}

function handleImport() {
  if (importJson.value) {
    const success = preferencesStore.importPreferences(importJson.value)
    if (success) {
      importJson.value = ''
    }
  }
}

function handleReset() {
  preferencesStore.resetPreferences()
}
</script>

<template>
  <NCard title="用户偏好设置" :bordered="false">
    <NSpace vertical size="large">
      <!-- 外观设置 -->
      <div>
        <h3 text-lg font-semibold mb-4>
          外观设置
        </h3>
        <NSpace vertical>
          <NFormItem label="语言">
            <NSelect
              v-model:value="preferencesStore.language"
              :options="languageOptions"
              style="width: 200px"
            />
          </NFormItem>

          <NFormItem label="主题模式">
            <NRadioGroup v-model:value="preferencesStore.theme">
              <NRadioButton
                v-for="option in themeOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </NRadioButton>
            </NRadioGroup>
          </NFormItem>

          <NFormItem label="布局模式">
            <NRadioGroup v-model:value="preferencesStore.layout">
              <NRadioButton
                v-for="option in layoutOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </NRadioButton>
            </NRadioGroup>
          </NFormItem>

          <NFormItem label="内容宽度">
            <NRadioGroup v-model:value="preferencesStore.preferences.contentWidth">
              <NRadioButton
                v-for="option in contentWidthOptions"
                :key="option.value"
                :value="option.value"
              >
                {{ option.label }}
              </NRadioButton>
            </NRadioGroup>
          </NFormItem>
        </NSpace>
      </div>

      <NDivider />

      <!-- 显示设置 -->
      <div>
        <h3 text-lg font-semibold mb-4>
          显示设置
        </h3>
        <NSpace vertical>
          <NCheckbox
            v-model:checked="preferencesStore.showBreadcrumb"
          >
            显示面包屑导航
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.showTabs"
          >
            显示标签页
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.preferences.fixedHeader"
          >
            固定顶部导航
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.preferences.showFooter"
          >
            显示页脚
          </NCheckbox>
        </NSpace>
      </div>

      <NDivider />

      <!-- 功能设置 -->
      <div>
        <h3 text-lg font-semibold mb-4>
          功能设置
        </h3>
        <NSpace vertical>
          <NCheckbox
            v-model:checked="preferencesStore.animationEnabled"
          >
            启用动画效果
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.notificationEnabled"
          >
            启用通知提醒
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.preferences.soundEnabled"
          >
            启用声音提示
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.preferences.autoSaveEnabled"
          >
            自动保存
          </NCheckbox>
        </NSpace>
      </div>

      <NDivider />

      <!-- 辅助功能 -->
      <div>
        <h3 text-lg font-semibold mb-4>
          辅助功能
        </h3>
        <NSpace vertical>
          <NCheckbox
            v-model:checked="preferencesStore.preferences.colorWeak"
          >
            色弱模式
          </NCheckbox>

          <NCheckbox
            v-model:checked="preferencesStore.preferences.grayMode"
          >
            灰度模式
          </NCheckbox>
        </NSpace>
      </div>

      <NDivider />

      <!-- 导入导出 -->
      <div>
        <h3 text-lg font-semibold mb-4>
          导入导出
        </h3>
        <NSpace vertical>
          <NSpace>
            <NButton @click="handleExport">
              导出设置
            </NButton>
            <NButton
              :disabled="!importJson"
              @click="handleImport"
            >
              导入设置
            </NButton>
            <NButton
              type="error"
              @click="handleReset"
            >
              重置设置
            </NButton>
          </NSpace>

          <NInput
            v-model:value="importJson"
            type="textarea"
            placeholder="导入/导出的 JSON 配置"
            :rows="5"
          />
        </NSpace>
      </div>
    </NSpace>
  </NCard>
</template>
