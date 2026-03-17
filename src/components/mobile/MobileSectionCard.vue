<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  title?: string
  description?: string
  variant?: 'default' | 'soft' | 'accent'
  compact?: boolean
}>(), {
  variant: 'default',
  compact: false,
})

const surfaceClass = computed(() => {
  if (props.variant === 'accent') {
    return 'border-emerald-100/90 bg-[linear-gradient(160deg,_rgba(248,255,250,0.96)_0%,_rgba(220,252,231,0.88)_100%)]'
  }

  if (props.variant === 'soft') {
    return 'border-white/65 bg-white/76'
  }

  return 'border-white/72 bg-white/88'
})
</script>

<template>
  <section
    class="border rounded-[28px] shadow-[0_22px_60px_-36px_rgba(15,23,42,0.36)] overflow-hidden backdrop-blur-xl"
    :class="[surfaceClass, compact ? 'p-3.5' : 'p-4']"
  >
    <div
      v-if="title || description || $slots.headerExtra"
      class="mb-4 flex gap-3 items-start justify-between"
    >
      <div class="flex-1 min-w-0">
        <h2
          v-if="title"
          class="text-[15px] text-slate-900 font-semibold"
        >
          {{ title }}
        </h2>
        <p
          v-if="description"
          class="text-xs text-slate-500 leading-5 mt-1"
        >
          {{ description }}
        </p>
      </div>

      <slot name="headerExtra" />
    </div>

    <slot />
  </section>
</template>
