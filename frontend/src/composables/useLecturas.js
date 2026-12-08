// src/composables/useLecturas.js
//
// Estado reactivo COMPARTIDO de las lecturas de los sensores.
// Cualquier componente que llame useLecturas() ve el mismo estado, así que
// al llamar agregarLectura(...) todo el dashboard se actualiza solo.

import { ref, computed } from 'vue'
import { lecturasIniciales } from '../data/lecturas.js'

/* ------------------------------------------------------------------ */
/*  Configuración: rangos óptimos por parámetro (ajústalos a tu cultivo) */
/* ------------------------------------------------------------------ */
export const RANGOS = {
  temperatura_c:     { min: 18,  max: 30 },
  humedad_aire_pct:  { min: 50,  max: 80 },
  humedad_suelo_pct: { min: 35,  max: 70 },
  nitrogeno_mgkg:    { min: 120, max: 160 },
  fosforo_mgkg:      { min: 40,  max: 60 },
  potasio_mgkg:      { min: 180, max: 220 },
  conductividad_dsm: { min: 1.2, max: 2.6 },
  luminosidad_klux:  { min: 0,   max: 60 },
}

export const ETIQUETAS = {
  temperatura_c: 'Temperatura',
  humedad_aire_pct: 'Humedad del aire',
  humedad_suelo_pct: 'Humedad del suelo',
  nitrogeno_mgkg: 'Nitrógeno',
  fosforo_mgkg: 'Fósforo',
  potasio_mgkg: 'Potasio',
  conductividad_dsm: 'Conductividad eléctrica',
  luminosidad_klux: 'Luminosidad',
}

const MAX_LECTURAS = 1000 // evita que la memoria crezca sin límite

/* ------------------------------------------------------------------ */
/*  Utilidades                                                          */
/* ------------------------------------------------------------------ */
export const fechaDe = (l) => new Date(l.fecha_hora?.$date ?? l.fecha_hora)

export function estadoRango(valor, rango) {
  if (valor == null || !rango) return ''
  if (valor < rango.min) return 'bajo'
  if (valor > rango.max) return 'alto'
  return 'estable'
}

const generarOid = () =>
  Array.from({ length: 24 }, () => Math.floor(Math.random() * 16).toString(16)).join('')

const limitar = (v, min, max) => Math.min(max, Math.max(min, v))

/* ------------------------------------------------------------------ */
/*  Estado compartido (fuera de la función = una sola instancia)        */
/* ------------------------------------------------------------------ */
const lecturas = ref(lecturasIniciales.map((l) => ({ ...l })))
const sensorActivo = ref(lecturasIniciales[0]?.sensor_id ?? null)

const sensores = computed(() => [...new Set(lecturas.value.map((l) => l.sensor_id))])

// Historial del sensor seleccionado, ordenado de la más antigua a la más reciente
const historial = computed(() =>
  lecturas.value
    .filter((l) => l.sensor_id === sensorActivo.value)
    .sort((a, b) => fechaDe(a) - fechaDe(b))
)

const ultima = computed(() => historial.value.at(-1) ?? null)

// Última lectura de cada sensor (para la tabla)
const ultimasPorSensor = computed(() => {
  const mapa = new Map()
  for (const l of lecturas.value) {
    const previa = mapa.get(l.sensor_id)
    if (!previa || fechaDe(l) >= fechaDe(previa)) mapa.set(l.sensor_id, l)
  }
  return [...mapa.values()]
})

// Serie de valores de un parámetro (para las gráficas). Ej: serie('humedad_suelo_pct')
const serie = (clave, n = 24) =>
  historial.value.map((l) => l[clave]).filter((v) => v != null).slice(-n)

/* ------------------------------------------------------------------ */
/*  Agregar una lectura nueva (⭐ esta es la función que vas a usar)    */
/* ------------------------------------------------------------------ */
function agregarLectura(lectura) {
  const fecha = lectura.fecha_hora?.$date ?? lectura.fecha_hora ?? new Date()
  const doc = {
    ...lectura,
    _id: lectura._id ?? { $oid: generarOid() },
    fecha_hora: { $date: new Date(fecha).toISOString() },
  }
  lecturas.value.push(doc)
  if (lecturas.value.length > MAX_LECTURAS) {
    lecturas.value.splice(0, lecturas.value.length - MAX_LECTURAS)
  }
  return doc
}

/* ------------------------------------------------------------------ */
/*  Simulador (solo para probar; bórralo cuando uses sensores reales)   */
/* ------------------------------------------------------------------ */
const EXTRAS = {
  nitrogeno_mgkg:    { paso: 1.5,  dec: 0 },
  fosforo_mgkg:      { paso: 0.8,  dec: 0 },
  potasio_mgkg:      { paso: 1.5,  dec: 0 },
  conductividad_dsm: { paso: 0.06, dec: 2 },
  luminosidad_klux:  { paso: 2.5,  dec: 1 },
}

const deriva = (v, paso, dec, min, max) =>
  +limitar(v + (Math.random() - 0.5) * 2 * paso, min, max).toFixed(dec)

function simularLectura(sensorId = sensorActivo.value) {
  const base = ultimasPorSensor.value.find((l) => l.sensor_id === sensorId)
  if (!base) return null

  // El suelo sube mientras hay riego y baja lentamente cuando no
  const suelo = Math.round(
    limitar(base.humedad_suelo_pct + (base.riego_activo ? 3 : -1.5) + (Math.random() - 0.5) * 3, 5, 95)
  )
  const riego = suelo < 40 ? true : suelo > 70 ? false : base.riego_activo

  const ultimoT = fechaDe(base).getTime()
  const t = Date.now() > ultimoT ? Date.now() : ultimoT + 60_000

  const nueva = {
    sensor_id: base.sensor_id,
    parcela: base.parcela,
    cultivo: base.cultivo,
    temperatura_c: deriva(base.temperatura_c, 0.6, 1, 5, 45),
    humedad_aire_pct: Math.round(deriva(base.humedad_aire_pct, 2, 0, 20, 100)),
    humedad_suelo_pct: suelo,
    riego_activo: riego,
    fecha_hora: new Date(t),
  }
  for (const [clave, { paso, dec }] of Object.entries(EXTRAS)) {
    if (base[clave] != null) nueva[clave] = deriva(base[clave], paso, dec, 0, RANGOS[clave].max * 1.5)
  }
  return agregarLectura(nueva)
}

/* ------------------------------------------------------------------ */
export function useLecturas() {
  return {
    lecturas,
    sensores,
    sensorActivo,
    historial,
    ultima,
    ultimasPorSensor,
    serie,
    agregarLectura,
    simularLectura,
  }
}
