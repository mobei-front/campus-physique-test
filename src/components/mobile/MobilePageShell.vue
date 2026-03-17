<script setup lang="ts">
defineProps<{
  badge?: string
  title: string
  description?: string
  helper?: string
}>()
</script>

<template>
  <div class="px-4 pb-6 pt-4 relative">
    <div class="bg-[radial-gradient(circle_at_top_left,_rgba(34,197,94,0.16),_transparent_58%)] h-48 pointer-events-none inset-x-0 top-0 absolute" />

    <section class="mobile-page-hero px-5 py-5 border border-white/70 rounded-[30px] bg-white/82 shadow-[0_26px_70px_-34px_rgba(15,23,42,0.38)] relative overflow-hidden backdrop-blur-xl">
      <div class="bg-[linear-gradient(135deg,_rgba(220,252,231,0.95)_0%,_rgba(255,255,255,0.85)_42%,_rgba(240,253,244,0.92)_100%)] pointer-events-none inset-0 absolute" />
      <div class="mobile-page-hero-head relative">
        <div class="flex-1 min-w-0">
          <span
            v-if="badge"
            class="text-[11px] text-slate-500 tracking-[0.18em] font-medium px-3 py-1 rounded-full bg-slate-900/6 inline-flex uppercase items-center"
          >
            {{ badge }}
          </span>

          <h1 class="text-[28px] text-slate-900 leading-[1.05] font-semibold mt-3">
            {{ title }}
          </h1>

          <p
            v-if="description"
            class="text-sm text-slate-600 leading-6 mt-3 max-w-[28rem]"
          >
            {{ description }}
          </p>

          <p
            v-if="helper"
            class="text-xs text-slate-500 mt-3 px-3 py-1 rounded-full bg-white/70 inline-flex gap-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)] items-center"
          >
            <span class="i-carbon-time text-sm text-primary-700" />
            {{ helper }}
          </p>
        </div>

        <div v-if="$slots['hero-extra']" class="mobile-page-hero-extra">
          <slot name="hero-extra" />
        </div>
      </div>

      <div v-if="$slots.actions" class="mt-4 flex flex-wrap gap-2 relative">
        <slot name="actions" />
      </div>
    </section>

    <div class="mt-4 relative space-y-4">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.mobile-page-hero-head {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.mobile-page-hero-extra {
  display: flex;
  justify-content: flex-start;
}

@media (min-width: 480px) {
  .mobile-page-hero-head {
    flex-direction: row;
    align-items: flex-start;
    justify-content: space-between;
  }

  .mobile-page-hero-extra {
    margin-left: 16px;
  }
}
</style>
