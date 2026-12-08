<script setup>
import { computed } from 'vue'

const props = defineProps({
  nombre: { type: String, required: true },
  unidad: { type: String, default: '' },
  valor: { type: Number, required: true },
  min: { type: Number, required: true },
  max: { type: Number, required: true },
  color: { type: String, default: '#4F7942' },
  estado: { type: String, default: '' },
})

const radio = 36
const circunferencia = 2 * Math.PI * radio // ≈ 226.19

// Progreso del valor respecto al máximo recomendado, acotado a 0–1
const progreso = computed(() => {
  if (props.max <= 0) return 0
  return Math.min(1, Math.max(0, props.valor / props.max))
})

const dashOffset = computed(() => circunferencia * (1 - progreso.value))
</script>

<template>
  <div class="gauge-card" :style="{ color: color }">
    <div class="gauge-top">
      <span class="name">{{ nombre }}</span>
      <span class="unit">{{ unidad }}</span>
    </div>
    <div class="gauge-wrap">
      <svg width="86" height="86" viewBox="0 0 86 86">
        <circle cx="43" cy="43" r="36" fill="none" stroke="var(--line)" stroke-width="8" />
        <circle
          cx="43" cy="43" r="36" fill="none"
          :stroke="color" stroke-width="8"
          :stroke-dasharray="circunferencia"
          :stroke-dashoffset="dashOffset"
          stroke-linecap="butt"
          transform="rotate(-90 43 43)"
        />
      </svg>
      <div class="gauge-read">
        <div class="num mono">{{ valor }}</div>
        <div class="range">rango óptimo {{ min }}–{{ max }}</div>
        <div class="tag">{{ estado }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gauge-card {
  background: var(--panel);
  border: 1px solid var(--line);
  padding: 20px 20px 18px;
}
.gauge-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
.gauge-top .name { font-size: 13.5px; font-weight: 500; color: var(--loam-900); }
.gauge-top .unit { font-size: 11px; color: var(--loam-500); }

.gauge-wrap { display: flex; align-items: center; gap: 16px; margin-top: 6px; }
.gauge-wrap svg { flex-shrink: 0; }

.gauge-read .num { font-size: 30px; font-weight: 500; line-height: 1; font-family: 'IBM Plex Mono', monospace; }
.gauge-read .range { font-size: 11px; color: var(--loam-500); margin-top: 6px; }
.gauge-read .tag {
  display: inline-block; margin-top: 8px; font-size: 10.5px;
  padding: 2px 7px; border: 1px solid currentColor;
}
</style>