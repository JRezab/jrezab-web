<script setup lang="ts">
import { DotStage } from '~/stage/engine'
import { createScenes } from '~/stage/scenes'

const props = defineProps<{ scene: string }>()

const { t, locale } = useI18n()
const canvas = useTemplateRef('canvas')
let stage: DotStage | undefined
let stop: (() => void) | undefined

defineExpose({ act: (scene: string, action: string) => stage?.act(scene, action) })
watch(() => props.scene, id => stage?.show(id))
// v klidovém režimu se scéna sama nepřekresluje
watch(locale, () => nextTick(() => stage?.resize()))

onMounted(async () => {
  // komponenta .client má při hydrataci šablonu až o tik později
  await nextTick()
  if (!canvas.value) return
  const s = stage = new DotStage(canvas.value, createScenes(() => t('poznamky.secret')), {
    anchor: () => document.querySelector<HTMLElement>('.jmeno'),
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches
  })
  s.show(props.scene)

  const move = (e: PointerEvent) => s.point(e)
  const leave = () => s.point(null)
  const watcher = new ResizeObserver(() => s.resize())
  watcher.observe(canvas.value)
  addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerdown', move, { passive: true })
  document.documentElement.addEventListener('pointerleave', leave)
  stop = () => {
    watcher.disconnect()
    removeEventListener('pointermove', move)
    removeEventListener('pointerdown', move)
    document.documentElement.removeEventListener('pointerleave', leave)
    s.destroy()
  }
})
onBeforeUnmount(() => stop?.())
</script>

<template>
  <canvas ref="canvas" aria-hidden="true" />
</template>
