<script setup lang="ts">
export interface DesktopPageStat {
  label: string
  value: string | number
  hint?: string
  icon?: string
}

withDefaults(defineProps<{
  badge?: string
  title: string
  description?: string
  helper?: string
  stats?: DesktopPageStat[]
  filtersTitle?: string
  filtersDescription?: string
}>(), {
  badge: '',
  description: '',
  helper: '',
  stats: () => [],
  filtersTitle: '筛选与操作',
  filtersDescription: '组合少量条件后快速回到目标数据，也方便随时清空重新开始。',
})
</script>

<template>
  <div class="desktop-page-shell">
    <section class="page-hero-card">
      <div class="page-hero-copy">
        <span v-if="badge" class="page-badge">
          {{ badge }}
        </span>

        <div class="page-hero-main">
          <div class="page-title-group">
            <h1 class="page-title">
              {{ title }}
            </h1>
            <p v-if="description" class="page-description">
              {{ description }}
            </p>
          </div>

          <div v-if="$slots.actions" class="page-actions">
            <slot name="actions" />
          </div>
        </div>

        <p v-if="helper" class="page-helper">
          <span class="i-carbon-information text-base text-primary-700" aria-hidden="true" />
          <span>{{ helper }}</span>
        </p>
      </div>

      <div v-if="$slots.heroExtra || stats.length" class="page-hero-side">
        <div v-if="$slots.heroExtra" class="page-hero-extra">
          <slot name="heroExtra" />
        </div>

        <div v-if="stats.length" class="page-stat-grid">
          <article v-for="stat in stats" :key="stat.label" class="page-stat-card">
            <div class="page-stat-label-row">
              <span class="page-stat-label">{{ stat.label }}</span>
              <span v-if="stat.icon" :class="stat.icon" class="page-stat-icon" aria-hidden="true" />
            </div>

            <div class="page-stat-value">
              {{ stat.value }}
            </div>

            <p v-if="stat.hint" class="page-stat-hint">
              {{ stat.hint }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <section v-if="$slots.filters" class="page-panel page-filter-panel">
      <header class="page-panel-header">
        <div class="page-panel-heading">
          <h2 class="page-panel-title">
            {{ filtersTitle }}
          </h2>
          <p v-if="filtersDescription" class="page-panel-description">
            {{ filtersDescription }}
          </p>
        </div>

        <slot name="filtersExtra" />
      </header>

      <slot name="filters" />
    </section>

    <section class="page-panel page-content-panel">
      <slot />
    </section>
  </div>
</template>
