<script setup>
import { ref, nextTick, computed } from 'vue'

// URL del microservicio. En .env del proyecto Vue: VITE_BETITO_API_URL=http://localhost:8000
const props = defineProps({
  apiUrl: {
    type: String,
    default: import.meta.env.VITE_BETITO_API_URL ?? 'http://localhost:8000',
},
})

const abierto = ref(false)
const texto = ref('')
const cargando = ref(false)
const agente = ref('') // '' = automático, 'monitoreo', 'sensores'
const lista = ref(null)
const mensajes = ref([
  {
    id: 0,
    rol: 'bot',
    texto: 'Hola, soy Betito Bot. Pregúntame por el estado de los cultivos o de los sensores.',
  },
])
let contador = 1

const sugerencias = [
  '¿Cómo está el tomate?',
  '¿Hay algún sensor con falla?',
  '¿Cómo están los depósitos?',
]

const hayConversacion = computed(() => mensajes.value.length > 1)

function bajar() {
  nextTick(() => {
    if (lista.value) lista.value.scrollTop = lista.value.scrollHeight
  })
}

function agregar(rol, contenido, extra = {}) {
  mensajes.value.push({ id: contador++, rol, texto: contenido, ...extra })
  bajar()
}

// El backend puede nombrar el campo de distintas maneras; se toma el primero que exista
function extraerRespuesta(data) {
  return (
    data?.respuesta ?? data?.response ?? data?.reply ?? data?.mensaje ?? data?.message ?? data?.text ??
    (typeof data === 'string' ? data : JSON.stringify(data))
  )
}
function extraerTools(data) {
  const t = data?.tools ?? data?.tools_usadas ?? data?.herramientas ?? []
  return Array.isArray(t) ? t.map((x) => (typeof x === 'string' ? x : x?.name ?? x?.nombre ?? '')).filter(Boolean) : []
}

async function enviar(pregunta) {
  const contenido = (pregunta ?? texto.value).trim()
  if (!contenido || cargando.value) return

  texto.value = ''
  agregar('yo', contenido)
  cargando.value = true

  // Si se eligió un agente, se antepone la @mención para forzar el ruteo
  const mensaje = agente.value ? `@${agente.value} ${contenido}` : contenido

  try {
    const res = await fetch(`${props.apiUrl}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mensaje }),
    })
    if (!res.ok) throw new Error(`HTTP ${res.status}`)
    const data = await res.json()
    agregar('bot', extraerRespuesta(data), {
      agente: data?.agente ?? data?.agent ?? null,
      tools: extraerTools(data),
    })
  } catch (e) {
    agregar('error', 'No pude conectar con Betito Bot. Revisa que el servicio esté corriendo en ' + props.apiUrl + '.')
  } finally {
    cargando.value = false
  }
}

async function limpiar() {
  try {
    await fetch(`${props.apiUrl}/reset`, { method: 'POST' })
  } catch (_) {
    /* si falla el reset remoto, igual se limpia la vista */
  }
  mensajes.value = [mensajes.value[0]]
}

function alTeclear(e) {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault()
    enviar()
  }
}
</script>

<template>
  <div class="betito">
    <!-- ---------- PANEL ---------- -->
    <transition name="panel">
      <section v-if="abierto" class="panel" role="dialog" aria-label="Chat con Betito Bot">
        <header class="panel-head">
          <div>
            <div class="titulo">Betito Bot</div>
            <div class="sub">Monitoreo y sensores</div>
          </div>
          <div class="acciones">
            <button v-if="hayConversacion" type="button" class="link" @click="limpiar">Nueva conversación</button>
            <button type="button" class="cerrar" aria-label="Cerrar chat" @click="abierto = false">×</button>
          </div>
        </header>

        <div class="agentes" role="group" aria-label="Agente">
          <button type="button" :class="{ on: agente === '' }" @click="agente = ''">Automático</button>
          <button type="button" :class="{ on: agente === 'monitoreo' }" @click="agente = 'monitoreo'">Monitoreo</button>
          <button type="button" :class="{ on: agente === 'sensores' }" @click="agente = 'sensores'">Sensores</button>
        </div>

        <div ref="lista" class="mensajes" aria-live="polite">
          <div v-for="m in mensajes" :key="m.id" class="msg" :class="m.rol">
            <div class="burbuja">{{ m.texto }}</div>
            <div v-if="m.rol === 'bot' && (m.agente || (m.tools && m.tools.length))" class="meta">
              <span v-if="m.agente">{{ m.agente }}</span>
              <span v-for="t in m.tools" :key="t" class="tool">{{ t }}</span>
            </div>
          </div>

          <div v-if="cargando" class="msg bot">
            <div class="burbuja pensando" aria-label="Betito Bot está respondiendo"><i></i><i></i><i></i></div>
          </div>

          <div v-if="!hayConversacion && !cargando" class="sugerencias">
            <button v-for="s in sugerencias" :key="s" type="button" @click="enviar(s)">{{ s }}</button>
          </div>
        </div>

        <div class="entrada">
          <textarea
            v-model="texto"
            rows="1"
            placeholder="Escribe tu pregunta"
            :disabled="cargando"
            @keydown="alTeclear"
          ></textarea>
          <button type="button" class="enviar" :disabled="cargando || !texto.trim()" @click="enviar()">Enviar</button>
        </div>
      </section>
    </transition>

    <!-- ---------- BOTÓN FLOTANTE ---------- -->
    <button
      v-if="!abierto"
      type="button"
      class="fab"
      aria-label="Abrir chat con Betito Bot"
      @click="abierto = true"
    >
      <span class="fab-dot"></span>
      Preguntar a Betito
    </button>
  </div>
</template>

<style scoped>
/* Usa las variables del dashboard; los valores de respaldo permiten usarlo suelto */
.betito {
  --b-panel: var(--panel, #FBF8F0);
  --b-bg: var(--parchment, #F1ECDF);
  --b-ink: var(--loam-900, #2B2116);
  --b-ink2: var(--loam-700, #4A3A28);
  --b-ink3: var(--loam-500, #7A6650);
  --b-line: var(--line, #DDD4C0);
  --b-green: var(--n-green, #4F7942);
  --b-orange: var(--p-orange, #C4622D);

  position: fixed;
  right: clamp(12px, 3vw, 28px);
  bottom: clamp(12px, 3vw, 28px);
  z-index: 50;
  font-family: 'IBM Plex Sans', sans-serif;
  color: var(--b-ink);
}

/* ---------- Botón flotante ---------- */
.fab {
  display: inline-flex; align-items: center; gap: 10px;
  font: inherit; font-size: 13.5px; font-weight: 500;
  background: var(--b-ink); color: var(--b-panel);
  border: 1px solid var(--b-ink); border-radius: 0;
  padding: 12px 18px; cursor: pointer;
  box-shadow: 4px 4px 0 var(--b-line);
}
.fab:hover { background: var(--b-ink2); }
.fab:focus-visible, .agentes button:focus-visible, .enviar:focus-visible,
.cerrar:focus-visible, .link:focus-visible, .sugerencias button:focus-visible {
  outline: 2px solid var(--b-green); outline-offset: 2px;
}
.fab-dot { width: 8px; height: 8px; border-radius: 50%; background: #8FC27E; }

/* ---------- Panel ---------- */
.panel {
  width: min(380px, calc(100vw - 24px));
  height: min(560px, calc(100vh - 24px));
  display: flex; flex-direction: column;
  background: var(--b-panel);
  border: 1px solid var(--b-ink);
  box-shadow: 6px 6px 0 var(--b-line);
}
.panel-head {
  display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;
  padding: 14px 16px 12px; border-bottom: 1px solid var(--b-ink);
}
.titulo { font-family: 'Newsreader', serif; font-size: 18px; font-weight: 500; }
.sub { font-size: 12px; color: var(--b-ink3); margin-top: 1px; }
.acciones { display: flex; align-items: center; gap: 10px; }
.link {
  font: inherit; font-size: 12px; color: var(--b-ink3);
  background: none; border: none; padding: 2px 0; cursor: pointer; text-decoration: underline;
}
.link:hover { color: var(--b-ink); }
.cerrar {
  font: inherit; font-size: 22px; line-height: 1; color: var(--b-ink);
  background: none; border: 1px solid transparent; width: 28px; height: 28px; cursor: pointer;
}
.cerrar:hover { border-color: var(--b-ink); }

/* Selector de agente */
.agentes { display: flex; border-bottom: 1px solid var(--b-line); }
.agentes button {
  flex: 1; font: inherit; font-size: 12px; color: var(--b-ink3);
  background: transparent; border: none; border-right: 1px solid var(--b-line);
  padding: 8px 4px; cursor: pointer;
}
.agentes button:last-child { border-right: none; }
.agentes button:hover { color: var(--b-ink); }
.agentes button.on { background: var(--b-ink); color: var(--b-panel); }

/* Mensajes */
.mensajes {
  flex: 1; overflow-y: auto; padding: 16px;
  display: flex; flex-direction: column; gap: 12px;
  background: var(--b-bg);
}
.msg { display: flex; flex-direction: column; max-width: 86%; }
.msg.yo { align-self: flex-end; align-items: flex-end; }
.msg.bot, .msg.error { align-self: flex-start; }
.burbuja {
  font-size: 13.5px; line-height: 1.5; padding: 9px 12px;
  white-space: pre-wrap; overflow-wrap: anywhere;
  border: 1px solid var(--b-line); background: var(--b-panel); color: var(--b-ink);
}
.msg.yo .burbuja { background: var(--b-ink); color: var(--b-panel); border-color: var(--b-ink); }
.msg.error .burbuja { border-color: var(--b-orange); color: var(--b-orange); background: var(--b-panel); }
.meta { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 4px; font-size: 11px; color: var(--b-ink3); }
.meta .tool { border: 1px solid var(--b-line); padding: 0 5px; background: var(--b-panel); }

/* Indicador de escritura */
.pensando { display: flex; gap: 4px; align-items: center; padding: 12px; }
.pensando i { width: 6px; height: 6px; background: var(--b-ink3); border-radius: 50%; animation: pulso 1.1s infinite ease-in-out; }
.pensando i:nth-child(2) { animation-delay: 0.15s; }
.pensando i:nth-child(3) { animation-delay: 0.3s; }
@keyframes pulso { 0%, 80%, 100% { opacity: 0.25; } 40% { opacity: 1; } }

/* Sugerencias */
.sugerencias { display: flex; flex-direction: column; align-items: flex-start; gap: 6px; margin-top: 4px; }
.sugerencias button {
  font: inherit; font-size: 12.5px; color: var(--b-ink2);
  background: var(--b-panel); border: 1px solid var(--b-line);
  padding: 6px 10px; cursor: pointer; text-align: left;
}
.sugerencias button:hover { border-color: var(--b-ink); color: var(--b-ink); }

/* Entrada */
.entrada { display: flex; gap: 8px; padding: 12px; border-top: 1px solid var(--b-ink); background: var(--b-panel); }
.entrada textarea {
  flex: 1; font: inherit; font-size: 13.5px; color: var(--b-ink);
  background: var(--b-bg); border: 1px solid var(--b-line); border-radius: 0;
  padding: 8px 10px; resize: none; max-height: 96px; min-height: 38px;
}
.entrada textarea:focus { outline: 2px solid var(--b-green); outline-offset: 0; border-color: var(--b-green); }
.enviar {
  font: inherit; font-size: 13px; font-weight: 500;
  background: var(--b-ink); color: var(--b-panel); border: 1px solid var(--b-ink);
  padding: 0 14px; cursor: pointer;
}
.enviar:hover:not(:disabled) { background: var(--b-ink2); }
.enviar:disabled { opacity: 0.4; cursor: not-allowed; }

/* Apertura del panel: responde a la acción de la persona */
.panel-enter-active, .panel-leave-active { transition: opacity 0.18s ease, transform 0.18s ease; }
.panel-enter-from, .panel-leave-to { opacity: 0; transform: translateY(10px); }

@media (prefers-reduced-motion: reduce) {
  .panel-enter-active, .panel-leave-active { transition: none; }
  .pensando i { animation: none; opacity: 0.6; }
}
</style>
