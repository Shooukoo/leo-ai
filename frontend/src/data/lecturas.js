// src/data/lecturas.js
//
// Lecturas de sensores con la misma estructura que tus documentos de MongoDB
// (_id.$oid y fecha_hora.$date incluidos).
//
// Campos base:      sensor_id, parcela, cultivo, temperatura_c,
//                   humedad_aire_pct, humedad_suelo_pct, riego_activo, fecha_hora
// Campos OPCIONALES (si el sensor no los envía, el dashboard muestra "—"):
//                   nitrogeno_mgkg, fosforo_mgkg, potasio_mgkg,
//                   conductividad_dsm, luminosidad_klux

export const lecturasIniciales = [
  // ---------- SEN-004 · Parcela Oriente · Sandía ----------
  {
    _id: { $oid: '6ac509f1811d16c8ba208026' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 24.5, humedad_aire_pct: 78, humedad_suelo_pct: 64, riego_activo: false,
    nitrogeno_mgkg: 132, fosforo_mgkg: 44, potasio_mgkg: 196, conductividad_dsm: 1.9, luminosidad_klux: 12.0,
    fecha_hora: { $date: '2026-10-05T11:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208027' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 26.1, humedad_aire_pct: 74, humedad_suelo_pct: 60, riego_activo: false,
    nitrogeno_mgkg: 133, fosforo_mgkg: 44, potasio_mgkg: 197, conductividad_dsm: 1.9, luminosidad_klux: 21.5,
    fecha_hora: { $date: '2026-10-05T12:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208028' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 28.0, humedad_aire_pct: 70, humedad_suelo_pct: 55, riego_activo: false,
    nitrogeno_mgkg: 133, fosforo_mgkg: 43, potasio_mgkg: 197, conductividad_dsm: 2.0, luminosidad_klux: 31.0,
    fecha_hora: { $date: '2026-10-05T13:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208029' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 29.9, humedad_aire_pct: 66, humedad_suelo_pct: 49, riego_activo: false,
    nitrogeno_mgkg: 134, fosforo_mgkg: 43, potasio_mgkg: 198, conductividad_dsm: 2.0, luminosidad_klux: 39.8,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802a' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 31.2, humedad_aire_pct: 72, humedad_suelo_pct: 42, riego_activo: true,
    nitrogeno_mgkg: 134, fosforo_mgkg: 43, potasio_mgkg: 198, conductividad_dsm: 2.1, luminosidad_klux: 46.2,
    fecha_hora: { $date: '2026-10-05T15:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802b' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 32.3, humedad_aire_pct: 76, humedad_suelo_pct: 55, riego_activo: true,
    nitrogeno_mgkg: 135, fosforo_mgkg: 42, potasio_mgkg: 199, conductividad_dsm: 2.1, luminosidad_klux: 50.5,
    fecha_hora: { $date: '2026-10-05T16:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802c' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 32.9, humedad_aire_pct: 84, humedad_suelo_pct: 68, riego_activo: true,
    nitrogeno_mgkg: 135, fosforo_mgkg: 42, potasio_mgkg: 199, conductividad_dsm: 2.2, luminosidad_klux: 53.1,
    fecha_hora: { $date: '2026-10-05T17:00:00.000Z' },
  },
  {
    // Tu documento de ejemplo (+ campos opcionales de NPK, EC y luz)
    _id: { $oid: '6ac509f1811d16c8ba208033' }, sensor_id: 'SEN-004', parcela: 'Parcela Oriente', cultivo: 'Sandía',
    temperatura_c: 33.2, humedad_aire_pct: 89, humedad_suelo_pct: 76, riego_activo: false,
    nitrogeno_mgkg: 136, fosforo_mgkg: 42, potasio_mgkg: 200, conductividad_dsm: 2.2, luminosidad_klux: 54.0,
    fecha_hora: { $date: '2026-10-05T18:00:00.000Z' },
  },

  // ---------- SEN-001 · Parcela Norte · Jitomate ----------
  {
    _id: { $oid: '6ac509f1811d16c8ba20802d' }, sensor_id: 'SEN-001', parcela: 'Parcela Norte', cultivo: 'Jitomate',
    temperatura_c: 22.8, humedad_aire_pct: 66, humedad_suelo_pct: 30, riego_activo: true,
    nitrogeno_mgkg: 144, fosforo_mgkg: 39, potasio_mgkg: 209, conductividad_dsm: 2.2, luminosidad_klux: 30.1,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802e' }, sensor_id: 'SEN-001', parcela: 'Parcela Norte', cultivo: 'Jitomate',
    temperatura_c: 23.4, humedad_aire_pct: 64, humedad_suelo_pct: 38, riego_activo: true,
    nitrogeno_mgkg: 144, fosforo_mgkg: 39, potasio_mgkg: 210, conductividad_dsm: 2.3, luminosidad_klux: 33.6,
    fecha_hora: { $date: '2026-10-05T15:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802f' }, sensor_id: 'SEN-001', parcela: 'Parcela Norte', cultivo: 'Jitomate',
    temperatura_c: 23.9, humedad_aire_pct: 63, humedad_suelo_pct: 43, riego_activo: false,
    nitrogeno_mgkg: 145, fosforo_mgkg: 38, potasio_mgkg: 210, conductividad_dsm: 2.3, luminosidad_klux: 36.4,
    fecha_hora: { $date: '2026-10-05T16:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208030' }, sensor_id: 'SEN-001', parcela: 'Parcela Norte', cultivo: 'Jitomate',
    temperatura_c: 24.3, humedad_aire_pct: 62, humedad_suelo_pct: 38, riego_activo: false,
    nitrogeno_mgkg: 145, fosforo_mgkg: 38, potasio_mgkg: 211, conductividad_dsm: 2.4, luminosidad_klux: 37.9,
    fecha_hora: { $date: '2026-10-05T17:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208031' }, sensor_id: 'SEN-001', parcela: 'Parcela Norte', cultivo: 'Jitomate',
    temperatura_c: 24.6, humedad_aire_pct: 61, humedad_suelo_pct: 34, riego_activo: false,
    nitrogeno_mgkg: 146, fosforo_mgkg: 38, potasio_mgkg: 211, conductividad_dsm: 2.4, luminosidad_klux: 38.2,
    fecha_hora: { $date: '2026-10-05T18:00:00.000Z' },
  },

  // ---------- SEN-002 · Parcela Sur · Maíz ----------
  {
    _id: { $oid: '6ac509f1811d16c8ba208032' }, sensor_id: 'SEN-002', parcela: 'Parcela Sur', cultivo: 'Maíz',
    temperatura_c: 30.1, humedad_aire_pct: 52, humedad_suelo_pct: 41, riego_activo: false,
    nitrogeno_mgkg: 158, fosforo_mgkg: 51, potasio_mgkg: 186, conductividad_dsm: 1.6, luminosidad_klux: 45.0,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208034' }, sensor_id: 'SEN-002', parcela: 'Parcela Sur', cultivo: 'Maíz',
    temperatura_c: 30.8, humedad_aire_pct: 50, humedad_suelo_pct: 39, riego_activo: false,
    nitrogeno_mgkg: 158, fosforo_mgkg: 51, potasio_mgkg: 186, conductividad_dsm: 1.6, luminosidad_klux: 47.3,
    fecha_hora: { $date: '2026-10-05T15:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208035' }, sensor_id: 'SEN-002', parcela: 'Parcela Sur', cultivo: 'Maíz',
    temperatura_c: 31.5, humedad_aire_pct: 48, humedad_suelo_pct: 36, riego_activo: true,
    nitrogeno_mgkg: 157, fosforo_mgkg: 50, potasio_mgkg: 185, conductividad_dsm: 1.7, luminosidad_klux: 49.0,
    fecha_hora: { $date: '2026-10-05T16:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208036' }, sensor_id: 'SEN-002', parcela: 'Parcela Sur', cultivo: 'Maíz',
    temperatura_c: 31.2, humedad_aire_pct: 53, humedad_suelo_pct: 47, riego_activo: true,
    nitrogeno_mgkg: 157, fosforo_mgkg: 50, potasio_mgkg: 185, conductividad_dsm: 1.7, luminosidad_klux: 46.2,
    fecha_hora: { $date: '2026-10-05T17:00:00.000Z' },
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208037' }, sensor_id: 'SEN-002', parcela: 'Parcela Sur', cultivo: 'Maíz',
    temperatura_c: 30.6, humedad_aire_pct: 57, humedad_suelo_pct: 58, riego_activo: false,
    nitrogeno_mgkg: 157, fosforo_mgkg: 50, potasio_mgkg: 185, conductividad_dsm: 1.7, luminosidad_klux: 43.8,
    fecha_hora: { $date: '2026-10-05T18:00:00.000Z' },
  },
  // SENSOR 005
  {
    _id: { $oid: '6ac509f1811d16c8ba208027' },
    sensor_id: 'SEN-005',
    parcela: 'Parcela Norte',
    cultivo: 'Sandía',
    temperatura_c: 26.3,
    humedad_aire_pct: 72,
    humedad_suelo_pct: 58,
    riego_activo: true,
    nitrogeno_mgkg: 128,
    fosforo_mgkg: 42,
    potasio_mgkg: 190,
    conductividad_dsm: 1.7,
    luminosidad_klux: 14.5,
    fecha_hora: { $date: '2026-10-05T12:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208028' },
    sensor_id: 'SEN-005',
    parcela: 'Parcela Norte',
    cultivo: 'Sandía',
    temperatura_c: 27.1,
    humedad_aire_pct: 69,
    humedad_suelo_pct: 52,
    riego_activo: false,
    nitrogeno_mgkg: 135,
    fosforo_mgkg: 46,
    potasio_mgkg: 198,
    conductividad_dsm: 1.8,
    luminosidad_klux: 16.2,
    fecha_hora: { $date: '2026-10-05T13:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba208029' },
    sensor_id: 'SEN-005',
    parcela: 'Parcela Norte',
    cultivo: 'Sandía',
    temperatura_c: 25.8,
    humedad_aire_pct: 75,
    humedad_suelo_pct: 61,
    riego_activo: true,
    nitrogeno_mgkg: 131,
    fosforo_mgkg: 43,
    potasio_mgkg: 194,
    conductividad_dsm: 1.6,
    luminosidad_klux: 13.8,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' }
  },

  // SENSOR 006
  {
    _id: { $oid: '6ac509f1811d16c8ba20802a' },
    sensor_id: 'SEN-006',
    parcela: 'Parcela Sur',
    cultivo: 'Jitomate',
    temperatura_c: 23.7,
    humedad_aire_pct: 81,
    humedad_suelo_pct: 67,
    riego_activo: false,
    nitrogeno_mgkg: 145,
    fosforo_mgkg: 51,
    potasio_mgkg: 215,
    conductividad_dsm: 2.1,
    luminosidad_klux: 10.7,
    fecha_hora: { $date: '2026-10-05T12:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802b' },
    sensor_id: 'SEN-006',
    parcela: 'Parcela Sur',
    cultivo: 'Jitomate',
    temperatura_c: 28.2,
    humedad_aire_pct: 65,
    humedad_suelo_pct: 43,
    riego_activo: true,
    nitrogeno_mgkg: 152,
    fosforo_mgkg: 48,
    potasio_mgkg: 222,
    conductividad_dsm: 2.3,
    luminosidad_klux: 18.4,
    fecha_hora: { $date: '2026-10-05T13:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802c' },
    sensor_id: 'SEN-006',
    parcela: 'Parcela Sur',
    cultivo: 'Jitomate',
    temperatura_c: 24.9,
    humedad_aire_pct: 77,
    humedad_suelo_pct: 72,
    riego_activo: false,
    nitrogeno_mgkg: 148,
    fosforo_mgkg: 53,
    potasio_mgkg: 218,
    conductividad_dsm: 2.0,
    luminosidad_klux: 12.6,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' }
  },

  // SENSOR 007
  {
    _id: { $oid: '6ac509f1811d16c8ba20802d' },
    sensor_id: 'SEN-007',
    parcela: 'Parcela Poniente',
    cultivo: 'Chile serrano',
    temperatura_c: 29.1,
    humedad_aire_pct: 63,
    humedad_suelo_pct: 39,
    riego_activo: true,
    nitrogeno_mgkg: 118,
    fosforo_mgkg: 39,
    potasio_mgkg: 185,
    conductividad_dsm: 1.5,
    luminosidad_klux: 19.2,
    fecha_hora: { $date: '2026-10-05T12:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802e' },
    sensor_id: 'SEN-007',
    parcela: 'Parcela Poniente',
    cultivo: 'Chile serrano',
    temperatura_c: 30.4,
    humedad_aire_pct: 59,
    humedad_suelo_pct: 32,
    riego_activo: false,
    nitrogeno_mgkg: 124,
    fosforo_mgkg: 41,
    potasio_mgkg: 192,
    conductividad_dsm: 1.7,
    luminosidad_klux: 21.5,
    fecha_hora: { $date: '2026-10-05T13:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802f' },
    sensor_id: 'SEN-007',
    parcela: 'Parcela Poniente',
    cultivo: 'Chile serrano',
    temperatura_c: 27.6,
    humedad_aire_pct: 68,
    humedad_suelo_pct: 47,
    riego_activo: true,
    nitrogeno_mgkg: 121,
    fosforo_mgkg: 40,
    potasio_mgkg: 188,
    conductividad_dsm: 1.6,
    luminosidad_klux: 17.3,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802f' },
    sensor_id: 'SEN-008',
    parcela: 'Parcela Poniente',
    cultivo: 'Chile serrano',
    temperatura_c: 27.6,
    humedad_aire_pct: 68,
    humedad_suelo_pct: 47,
    riego_activo: true,
    nitrogeno_mgkg: 121,
    fosforo_mgkg: 40,
    potasio_mgkg: 188,
    conductividad_dsm: 1.6,
    luminosidad_klux: 17.3,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' }
  },
  {
    _id: { $oid: '6ac509f1811d16c8ba20802f' },
    sensor_id: 'SEN-009',
    parcela: 'Parcela Poniente',
    cultivo: 'Chile serrano',
    temperatura_c: 27.6,
    humedad_aire_pct: 68,
    humedad_suelo_pct: 47,
    riego_activo: true,
    nitrogeno_mgkg: 121,
    fosforo_mgkg: 40,
    potasio_mgkg: 188,
    conductividad_dsm: 1.6,
    luminosidad_klux: 17.3,
    fecha_hora: { $date: '2026-10-05T14:00:00.000Z' }
  }
]
