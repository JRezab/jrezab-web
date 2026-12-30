<script setup lang="ts">
defineProps<{
  id: string
  title: string
  /** tvar bodů v nadpisu, osa ELSH písma Handjet: 2 čtverec, 8 kruh */
  shape?: number
  made: string
  state: string
}>()
</script>

<template>
  <section :id="id" :data-scene="id" class="sekce" :aria-labelledby="`${id}-nadpis`">
    <h2 :id="`${id}-nadpis`" class="nadpis velky" :style="{ '--shape': shape }">
      {{ title }}
    </h2>
    <div class="mt-6 max-w-[30em] space-y-4 text-pretty">
      <slot />
    </div>
    <div v-if="$slots.actions" class="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
      <slot name="actions" />
    </div>
    <dl class="mt-10 grid max-w-[30em] grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[.9em]">
      <dt class="font-semibold">{{ $t('made') }}</dt>
      <dd>{{ made }}</dd>
      <dt class="font-semibold">{{ $t('state') }}</dt>
      <dd>{{ state }}</dd>
    </dl>
  </section>
</template>
