<template>
  <svg class="spark" viewBox="0 0 300 46" preserveAspectRatio="none">
    <polyline
      v-if="puntos"
      :points="puntos"
      fill="none"
      stroke-width="2"
      vector-effect="non-scaling-stroke"
      :style="{ stroke: color }"
    />
    <text v-else x="0" y="28" class="vacio">sin datos suficientes</text>
  </svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  valores: { type: Array, default: () => [] },
  color: { type: String, default: 'currentColor' },
})

// Convierte la serie de valores en puntos SVG, escalados entre su mínimo y máximo
const puntos = computed(() => {
  const v = props.valores
  if (v.length < 2) return ''
  const min = Math.min(...v)
  const max = Math.max(...v)
  const rango = max - min || 1
  const paso = 300 / (v.length - 1)
  return v
    .map((y, i) => `${(i * paso).toFixed(1)},${(44 - ((y - min) / rango) * 40).toFixed(1)}`)
    .join(' ')
})
</script>

<style scoped>
.spark { width: 100%; height: 46px; display: block; }
.vacio { font-size: 11px; fill: var(--loam-500); font-family: 'IBM Plex Sans', sans-serif; }
</style>
