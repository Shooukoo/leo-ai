<script setup>
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import Sparkline from './Sparkline.vue'
import GaugeCard from './GaugeCard.vue'
import { useLecturas, RANGOS, ETIQUETAS, estadoRango, fechaDe } from './composables/useLecturas.js'
import ChatBetito from './ChatBetito.vue'

// Estado reactivo compartido: cuando cambia cualquier lectura, todo lo de abajo se recalcula
const { sensores, sensorActivo, historial, ultima, ultimasPorSensor, serie, simularLectura } = useLecturas()

/* ---------- Formato ---------- */
const fmt = (v, dec = 1) => (v == null ? '—' : Number(v).toFixed(dec))

const fechaUltima = computed(() =>
  ultima.value
    ? fechaDe(ultima.value).toLocaleString('es-MX', {
        day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
      })
    : ''
)

// Reloj para actualizar "hace X min" sin necesidad de nuevas lecturas
const ahora = ref(Date.now())
let relojTimer
function haceCuanto(l) {
  const min = Math.floor((ahora.value - fechaDe(l).getTime()) / 60000)
  if (min < 1) return 'justo ahora'
  if (min < 60) return `hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `hace ${h} h`
  return `hace ${Math.floor(h / 24)} d`
}

/* ---------- Índice de condición ---------- */
const CLAVES_INDICE = [
  'temperatura_c', 'humedad_aire_pct', 'humedad_suelo_pct',
  'nitrogeno_mgkg', 'fosforo_mgkg', 'potasio_mgkg', 'conductividad_dsm',
]

function puntaje(valor, { min, max }) {
  if (valor >= min && valor <= max) return 100
  const distancia = valor < min ? min - valor : valor - max
  return Math.max(0, 100 - (distancia / (max - min)) * 100)
}

const indice = computed(() => {
  if (!ultima.value) return 0
  const p = CLAVES_INDICE
    .filter((k) => ultima.value[k] != null)
    .map((k) => puntaje(ultima.value[k], RANGOS[k]))
  return p.length ? Math.round(p.reduce((a, b) => a + b, 0) / p.length) : 0
})

const notaCondicion = computed(() => {
  if (!ultima.value) return ''
  const alertas = CLAVES_INDICE
    .filter((k) => ultima.value[k] != null && estadoRango(ultima.value[k], RANGOS[k]) !== 'estable')
    .map((k) => {
      const e = estadoRango(ultima.value[k], RANGOS[k])
      return `${ETIQUETAS[k]} ${e === 'alto' ? 'por encima' : 'por debajo'} del rango`
    })
  return alertas.length
    ? `Revisar: ${alertas.join('; ')}.`
    : 'Todos los parámetros medidos están dentro de rango óptimo.'
})

/* ---------- Mapa: últimas 16 lecturas de humedad de suelo ---------- */
function estadoSuelo(v) {
  const { min, max } = RANGOS.humedad_suelo_pct
  if (v < min) return 'low'
  return v < (min + max) / 2 ? 'mid' : 'high'
}
const zonas = computed(() =>
  historial.value.slice(-16).map((l) => ({
    id: l._id.$oid,
    estado: estadoSuelo(l.humedad_suelo_pct),
    titulo: `${l.humedad_suelo_pct}% · ${fechaDe(l).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}`,
  }))
)

/* ---------- NPK ---------- */
const NPK_BASE = [
  { clave: 'nitrogeno_mgkg', nombre: 'Nitrógeno (N)', color: 'var(--n-green)' },
  { clave: 'fosforo_mgkg', nombre: 'Fósforo (P)', color: 'var(--p-orange)' },
  { clave: 'potasio_mgkg', nombre: 'Potasio (K)', color: 'var(--k-purple)' },
]
const npkDisponible = computed(() =>
  NPK_BASE
    .map((c) => ({
      ...c,
      unidad: 'mg/kg',
      valor: ultima.value?.[c.clave],
      min: RANGOS[c.clave].min,
      max: RANGOS[c.clave].max,
      estado: estadoRango(ultima.value?.[c.clave], RANGOS[c.clave]),
    }))
    .filter((c) => c.valor != null)
)

/* ---------- Tendencias y luz ---------- */
function tendencia(clave) {
  const s = serie(clave, 6)
  if (s.length < 2) return 'sin tendencia'
  const dif = s.at(-1) - s[0]
  if (Math.abs(dif) <= Math.abs(s[0]) * 0.02) return 'estable'
  return dif > 0 ? 'subiendo' : 'bajando'
}

const luzPico = computed(() => {
  const s = serie('luminosidad_klux')
  return s.length ? Math.max(...s) : null
})
const luzPorcentaje = computed(() => {
  const v = ultima.value?.luminosidad_klux
  return v == null ? 0 : Math.min(100, (v / RANGOS.luminosidad_klux.max) * 100)
})

/* ---------- Simulación automática (opcional) ---------- */
const auto = ref(false)
let autoTimer
watch(auto, (activo) => {
  clearInterval(autoTimer)
  if (activo) autoTimer = setInterval(() => simularLectura(), 3000)
})

onMounted(() => {
  relojTimer = setInterval(() => (ahora.value = Date.now()), 30000)
})
onUnmounted(() => {
  clearInterval(relojTimer)
  clearInterval(autoTimer)
})
</script>

<template>
  <div class="dashboard">
    <!-- ---------- HEADER ---------- -->
    <header>
      <div class="brand">
        <h1>Estación de Campo — {{ ultima ? ultima.parcela : 'sin datos' }}</h1>
        <p v-if="ultima">Cultivo de {{ ultima.cultivo?.toLowerCase() }} · Sensor {{ ultima.sensor_id }}</p>
      </div>

      <div class="controls">
        <label>
          Sensor
          <select v-model="sensorActivo">
            <option v-for="s in ultimasPorSensor" :key="s.sensor_id" :value="s.sensor_id">
              {{ s.sensor_id }} · {{ s.parcela }}
            </option>
          </select>
        </label>
        <button type="button" @click="simularLectura()">+ Simular lectura</button>
        <label class="auto"><input type="checkbox" v-model="auto" /> Auto (3 s)</label>
      </div>

      <div class="status">
        <div><span class="dot"></span>{{ sensores.length }} sensores registrados</div>
        <div v-if="ultima" class="time mono">Última lectura · {{ fechaUltima }}</div>
      </div>
    </header>

    <div v-if="!ultima" class="vacio">
      Aún no hay lecturas. Agrega una con <code>agregarLectura(...)</code>.
    </div>

    <template v-else>
      <!-- ---------- HERO ---------- -->
      <div class="hero">
        <div class="hero-score">
          <div class="label">Índice de condición de parcela</div>
          <div class="value serif">{{ indice }}<sup>/100</sup></div>
          <div class="note">{{ notaCondicion }}</div>
        </div>
        <div class="hero-map">
          <div class="label">Últimas {{ zonas.length }} lecturas · humedad del suelo</div>
          <div class="plot-grid">
            <div
              v-for="z in zonas"
              :key="z.id"
              class="plot-cell"
              :class="z.estado"
              :title="z.titulo"
            ></div>
          </div>
          <div class="plot-legend">
            <span><span class="swatch" style="background:var(--n-green); opacity:0.95;"></span>óptimo</span>
            <span><span class="swatch" style="background:var(--n-green); opacity:0.5;"></span>aceptable</span>
            <span><span class="swatch" style="background:var(--p-orange); opacity:0.55;"></span>revisar riego</span>
          </div>
        </div>
      </div>

      <!-- ---------- NPK ---------- -->
      <section class="block">
        <div class="section-head">
          <h2>Macronutrientes del suelo</h2>
          <div class="furrows"></div>
        </div>
        <div v-if="npkDisponible.length" class="npk-row">
          <GaugeCard
            v-for="n in npkDisponible"
            :key="n.clave"
            :nombre="n.nombre"
            :unidad="n.unidad"
            :valor="n.valor"
            :min="n.min"
            :max="n.max"
            :color="n.color"
            :estado="n.estado"
          />
        </div>
        <p v-else class="sin-dato">Este sensor no reporta nitrógeno, fósforo ni potasio.</p>
      </section>

      <!-- ---------- AMBIENTE Y SUSTRATO ---------- -->
      <section class="block">
        <div class="section-head">
          <h2>Ambiente y sustrato</h2>
          <div class="furrows"></div>
        </div>

        <div class="env-grid">
          <!-- Conductividad eléctrica -->
          <div class="ec-panel">
            <div>
              <div class="gauge-top">
                <span class="name">Conductividad eléctrica</span>
                <span class="unit">dS/m</span>
              </div>
              <div class="ec-value mono">
                {{ fmt(ultima.conductividad_dsm) }}<span> / {{ RANGOS.conductividad_dsm.max }} máx. recomendado</span>
              </div>
            </div>
            <Sparkline :valores="serie('conductividad_dsm')" color="var(--ec-teal)" />
            <div class="ec-caption">
              tendencia · últimas {{ serie('conductividad_dsm').length }} lecturas — {{ tendencia('conductividad_dsm') }}
            </div>
          </div>

          <!-- Luminosidad -->
          <div class="luz-panel" style="color:var(--luz-gold);">
            <div class="gauge-top"><span class="name">Luminosidad</span><span class="unit">klux</span></div>
            <div class="env-num mono">{{ fmt(ultima.luminosidad_klux) }}</div>
            <div class="env-sub">máx. reciente {{ fmt(luzPico) }} klux</div>
            <Sparkline :valores="serie('luminosidad_klux')" color="var(--luz-gold)" style="height:36px; margin-top:10px;" />
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: luzPorcentaje + '%', background: 'var(--luz-gold)' }"></div>
            </div>
          </div>

          <!-- Humedad de suelo -->
          <div class="soil-panel" style="color:var(--hs-teal);">
            <div class="body-pad">
              <div class="gauge-top"><span class="name">Humedad de suelo</span><span class="unit">% VWC</span></div>
              <div class="env-num mono">{{ fmt(ultima.humedad_suelo_pct, 0) }}%</div>
              <div class="env-sub">
                <span class="riego" :class="{ on: ultima.riego_activo }"><i></i>{{ ultima.riego_activo ? 'Riego activo' : 'Riego en reposo' }}</span>
              </div>
              <Sparkline :valores="serie('humedad_suelo_pct')" color="var(--hs-teal)" style="height:36px; margin-top:10px;" />
            </div>
            <div class="soil-bands">
              <div class="band" style="background:rgba(63,107,94,0.15);"></div>
              <div class="band" style="background:rgba(63,107,94,0.30);"></div>
              <div class="band" style="background:rgba(63,107,94,0.48);"></div>
            </div>
          </div>

          <!-- Humedad del aire -->
          <div class="sky-panel" style="color:var(--ha-sky);">
            <div class="gauge-top"><span class="name">Humedad del aire</span><span class="unit">% HR</span></div>
            <div class="env-num mono">{{ fmt(ultima.humedad_aire_pct, 0) }}%</div>
            <div class="env-sub">temperatura del aire {{ fmt(ultima.temperatura_c) }} °C</div>
            <Sparkline :valores="serie('humedad_aire_pct')" color="var(--ha-sky)" style="height:36px; margin-top:10px;" />
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: Math.min(100, ultima.humedad_aire_pct) + '%', background: 'var(--ha-sky)' }"></div>
            </div>
          </div>
        </div>
      </section>

      <!-- ---------- ESTADO DE SENSORES ---------- -->
      <section class="block last">
        <div class="section-head">
          <h2>Estado de los sensores</h2>
          <div class="furrows"></div>
        </div>
        <table class="sensor-table">
          <thead>
            <tr><th>ID</th><th>Parcela · Cultivo</th><th>Temp.</th><th>H. suelo</th><th>Riego</th><th>Última lectura</th></tr>
          </thead>
          <tbody>
            <tr
              v-for="s in ultimasPorSensor"
              :key="s.sensor_id"
              :class="{ activa: s.sensor_id === sensorActivo }"
              @click="sensorActivo = s.sensor_id"
            >
              <td class="id mono">{{ s.sensor_id }}</td>
              <td>{{ s.parcela }} · {{ s.cultivo }}</td>
              <td class="mono">{{ fmt(s.temperatura_c) }} °C</td>
              <td class="mono">{{ fmt(s.humedad_suelo_pct, 0) }}%</td>
              <td><span class="riego" :class="{ on: s.riego_activo }"><i></i>{{ s.riego_activo ? 'Activo' : 'Reposo' }}</span></td>
              <td>{{ haceCuanto(s) }}</td>
            </tr>
          </tbody>
        </table>
      </section>
    </template>
    <ChatBetito/>
  </div>
</template>


<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;500;600&display=swap');

.dashboard {
  --parchment: #F1ECDF;
  --panel: #FBF8F0;
  --loam-900: #2B2116;
  --loam-700: #4A3A28;
  --loam-500: #7A6650;
  --line: #DDD4C0;

  --n-green: #4F7942;
  --p-orange: #C4622D;
  --k-purple: #8B5FA3;
  --ec-teal: #2E6E7E;
  --luz-gold: #D9A441;
  --hs-teal: #3F6B5E;
  --ha-sky: #6C93B0;

  min-height: 100vh;
  background: var(--parchment);
  color: var(--loam-900);
  font-family: 'IBM Plex Sans', sans-serif;
  padding: 32px clamp(16px, 4vw, 56px) 64px;
}

.mono { font-family: 'IBM Plex Mono', monospace; }
.serif { font-family: 'Newsreader', serif; }

/* ---------- HEADER ---------- */
header {
  display: flex; justify-content: space-between; align-items: flex-end;
  border-bottom: 1px solid var(--loam-900); padding-bottom: 18px; margin-bottom: 28px;
  flex-wrap: wrap; gap: 16px;
}
.brand h1 { font-family: 'Newsreader', serif; font-weight: 500; font-size: 26px; letter-spacing: 0.2px; }
.brand p { color: var(--loam-500); font-size: 13px; margin-top: 4px; }
.status { text-align: right; font-size: 13px; color: var(--loam-700); }
.status .dot { display: inline-block; width: 7px; height: 7px; border-radius: 50%; background: var(--n-green); margin-right: 6px; }
.status .time { color: var(--loam-900); font-size: 13px; margin-top: 2px; }

.controls { display: flex; gap: 10px; align-items: center; flex-wrap: wrap; font-size: 12.5px; color: var(--loam-700); }
.controls select, .controls button {
  font: inherit; background: var(--panel); color: var(--loam-900);
  border: 1px solid var(--loam-900); padding: 6px 10px; border-radius: 0; cursor: pointer;
}
.controls button:hover { background: var(--loam-900); color: var(--panel); }
.controls label { display: flex; align-items: center; gap: 6px; }

.vacio { padding: 48px 0; color: var(--loam-500); }
.sin-dato { font-size: 13px; color: var(--loam-500); }

/* ---------- HERO ---------- */
.hero { display: grid; grid-template-columns: 1.1fr 1.4fr; background: var(--panel); border: 1px solid var(--line); margin-bottom: 40px; }
.hero-score { padding: 28px 32px; border-right: 1px solid var(--line); display: flex; flex-direction: column; justify-content: center; }
.hero-score .label { font-size: 12px; color: var(--loam-500); margin-bottom: 6px; }
.hero-score .value { font-weight: 500; font-style: italic; font-size: 76px; line-height: 0.95; color: var(--loam-900); }
.hero-score .value sup { font-size: 22px; font-style: normal; color: var(--loam-500); }
.hero-score .note { margin-top: 10px; font-size: 13.5px; color: var(--loam-700); max-width: 44ch; }

.hero-map { padding: 24px 28px; display: flex; flex-direction: column; justify-content: center; }
.hero-map .label { font-size: 12px; color: var(--loam-500); margin-bottom: 12px; }
.plot-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 5px; }
.plot-cell { aspect-ratio: 1; background: var(--n-green); opacity: 0.35; }
.plot-cell.mid { opacity: 0.65; }
.plot-cell.high { opacity: 0.95; }
.plot-cell.low { background: var(--p-orange); opacity: 0.55; }
.plot-legend { display: flex; gap: 18px; margin-top: 12px; font-size: 11.5px; color: var(--loam-500); }
.plot-legend span { display: flex; align-items: center; gap: 6px; }
.swatch { width: 8px; height: 8px; display: inline-block; }

/* ---------- SECTION ---------- */
.section-head { display: flex; align-items: baseline; gap: 14px; margin-bottom: 16px; }
.section-head h2 { font-family: 'Newsreader', serif; font-weight: 500; font-size: 19px; }
.section-head .furrows { flex: 1; height: 6px; background-image: repeating-linear-gradient(to right, var(--line) 0 1px, transparent 1px 9px); }
.block { margin-bottom: 44px; }
.block.last { margin-bottom: 0; }

.npk-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }

/* ---------- ENV GRID ---------- */
.env-grid { display: grid; grid-template-columns: 1.4fr 1fr 1fr 1fr; gap: 16px; }

.ec-panel { background: var(--panel); border: 1px solid var(--line); padding: 20px 22px; display: flex; flex-direction: column; justify-content: space-between; }
.gauge-top { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2px; }
.gauge-top .name { font-size: 13px; font-weight: 500; color: var(--loam-900); }
.gauge-top .unit { font-size: 11px; color: var(--loam-500); }
.ec-value { font-size: 34px; font-weight: 500; color: var(--ec-teal); margin: 8px 0 4px; }
.ec-value span { font-size: 15px; color: var(--loam-500); font-weight: 400; font-family: 'IBM Plex Sans', sans-serif; }
.ec-caption { font-size: 11px; color: var(--loam-500); margin-top: 6px; }

.soil-panel, .sky-panel, .luz-panel { background: var(--panel); border: 1px solid var(--line); padding: 20px 20px 18px; }
.soil-panel { position: relative; overflow: hidden; display: flex; flex-direction: column; padding-bottom: 0; }
.soil-panel .body-pad { padding-bottom: 16px; }
.soil-bands { height: 64px; margin-top: auto; display: flex; flex-direction: column; }
.soil-bands .band { flex: 1; border-top: 1px solid rgba(43, 33, 22, 0.12); }
.sky-panel { background: linear-gradient(180deg, #EAF1F5 0%, var(--panel) 70%); }

.env-num { font-size: 28px; font-weight: 500; margin-top: 10px; }
.env-sub { font-size: 11px; color: var(--loam-500); margin-top: 4px; }
.bar-track { width: 100%; height: 5px; background: var(--line); margin-top: 14px; position: relative; }
.bar-fill { height: 100%; transition: width 0.4s ease; }

.riego { display: inline-flex; align-items: center; gap: 6px; }
.riego i { width: 7px; height: 7px; border-radius: 50%; background: var(--line); display: inline-block; }
.riego.on i { background: var(--ec-teal); }
.riego.on { color: var(--ec-teal); }

/* ---------- TABLE ---------- */
.sensor-table { width: 100%; border-collapse: collapse; font-size: 12.5px; }
.sensor-table th { text-align: left; font-weight: 500; color: var(--loam-500); font-size: 11px; padding: 8px 10px; border-bottom: 1px solid var(--loam-900); }
.sensor-table td { padding: 10px 10px; border-bottom: 1px solid var(--line); color: var(--loam-700); }
.sensor-table td.id { color: var(--loam-900); }
.sensor-table tbody tr { cursor: pointer; }
.sensor-table tbody tr:hover td { background: rgba(43, 33, 22, 0.03); }
.sensor-table tbody tr.activa td { background: rgba(79, 121, 66, 0.10); }

@media (max-width: 900px) {
  .hero { grid-template-columns: 1fr; }
  .hero-score { border-right: none; border-bottom: 1px solid var(--line); }
  .npk-row { grid-template-columns: 1fr; }
  .env-grid { grid-template-columns: 1fr 1fr; }
  .status { text-align: left; }
}
@media (max-width: 560px) {
  .env-grid { grid-template-columns: 1fr; }
  .hero-score .value { font-size: 56px; }
}
</style>
