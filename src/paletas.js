// Paletas por zona (fase 1 de docs/PROMPT-DIRECCION-ARTE.md, 28-11-2026). La paleta no repinta los objetos: tiñe la
// niebla, el cielo, la luz hemisférica, la luz ambiente y la luz de calle, y le da al efecto de pantalla (ps1.js) el
// tono de las sombras y de las luces. En la ciudad las zonas se mezclan por distancia a los hitos (sin cortes); en las
// otras zonas manda juego.zona. La anomalía (31.7) no es un lugar: contamina el perfil sólo en momentos de la historia.
import * as THREE from 'three';

// [dominante, secundario, medio, acento, claro] — 60 % dominante, 30 % secundario, 10 % acentos
export const PALETAS = {
  residencial: ['#1A2A33', '#3E5A5C', '#6F8F8D', '#C68A47', '#D9C7A2'],
  estrella: ['#20352F', '#4C6A5B', '#B6A27A', '#D8BE83', '#6E7F87'],
  sanatorio: ['#536B5E', '#6F7D64', '#8D8A80', '#C9C1AA', '#8E5B4D'],
  estacion: ['#263847', '#516575', '#7D868C', '#B9703E', '#D6A15B'],
  humedal: ['#1C3941', '#45676A', '#92A1A1', '#C7D1CC', '#7FA8AA'],
  r9: ['#23242B', '#4A4A52', '#6A554C', '#8F4B3D', '#D48A58'],
  anomalia: ['#2A2238', '#4A395C', '#7A5E80', '#B27A8D', '#D2B1A7'],
};

const C = (h) => new THREE.Color(h);
// de una paleta a un perfil de luz. Ni muy oscuro ni muy saturado: la niebla sale del secundario con un poco del medio
function perfil(nombre, ajustes = {}) {
  const p = PALETAS[nombre].map(C);
  return {
    niebla: p[1].clone().lerp(p[2], 0.18),
    cielo: p[2].clone().lerp(p[4], 0.25),          // luz que baja del cielo
    suelo: p[0].clone().lerp(p[1], 0.35),          // luz que sube del suelo
    ambiente: p[1].clone().lerp(p[4], 0.2),
    calle: p[3].clone().lerp(C('#ffffff'), 0.35),  // faroles de sodio, cálidos sobre lo frío
    sombra: p[0].clone().lerp(p[1], 0.3),          // tono de las sombras en pantalla
    luz: p[4].clone(),                             // tono de las luces en pantalla
    mezcla: 0.2, saturacion: 0.9, contraste: 1.06,
    ...ajustes,
  };
}
export const PERFILES = {
  residencial: perfil('residencial'),
  estrella: perfil('estrella', { mezcla: 0.22 }),
  sanatorio: perfil('sanatorio', { mezcla: 0.26, saturacion: 0.82 }),
  estacion: perfil('estacion'),
  humedal: perfil('humedal', { mezcla: 0.24, contraste: 1.02 }),
  r9: perfil('r9', { mezcla: 0.24, saturacion: 0.95, contraste: 1.1 }),
  anomalia: perfil('anomalia', { mezcla: 0.32, saturacion: 0.95 }),
};

// en la ciudad: cerca de estos lugares manda otra paleta (radio en metros; la transición dura media radio)
const LUGARES = [
  { zona: 'estrella', x: -88, z: 27, r: 34 },
  { zona: 'estacion', x: -110, z: -19, r: 32 },
  { zona: 'humedal', x: -94, z: -33, r: 26 },     // estero El Sauce
  { zona: 'humedal', x: -124, z: 78, r: 36 },     // Ojos de Mar
  { zona: 'humedal', x: -66, z: 87, r: 26 },      // mirador del Maipo, sobre las lagunas
];
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const CLAVES = ['niebla', 'cielo', 'suelo', 'ambiente', 'calle', 'sombra', 'luz'];
const NUMEROS = ['mezcla', 'saturacion', 'contraste'];

function copiar(a) { const o = {}; for (const k of CLAVES) o[k] = a[k].clone(); for (const k of NUMEROS) o[k] = a[k]; return o; }
function mezclar(o, b, t) {
  if (t <= 0) return o;
  for (const k of CLAVES) o[k].lerp(b[k], t);
  for (const k of NUMEROS) o[k] += (b[k] - o[k]) * t;
  return o;
}

export function crearPaletas() {
  const actual = copiar(PERFILES.residencial);
  const meta = copiar(PERFILES.residencial);
  let anomalia = 0;

  // perfil que corresponde a esta zona y posición (sin la anomalía)
  function destino(zona, pj) {
    const o = meta;
    const base = zona === 'sanatorio' ? PERFILES.sanatorio : zona === 'fiesta' || zona === 'pasillos' ? PERFILES.r9
      : zona === 'metro' ? PERFILES.estacion : PERFILES.residencial;
    for (const k of CLAVES) o[k].copy(base[k]); for (const k of NUMEROS) o[k] = base[k];
    if (zona === 'ciudad') {
      for (const l of LUGARES) mezclar(o, PERFILES[l.zona], 1 - suave(l.r * 0.5, l.r, Math.hypot(pj.x - l.x, pj.z - l.z)));
    } else if (zona === 'cerro') {
      // al subir, el aire se vuelve del sanatorio
      mezclar(o, PERFILES.sanatorio, suave(4, 18, pj.y - 0.15) * 0.75);
    }
    return o;
  }

  // dt; zona; posición del jugador; nivel de anomalía pedido (0..1, se limita a 0,35 de mezcla)
  function actualizar(dt, zona, pj, pedida = 0) {
    const d = destino(zona, pj);
    const k = Math.min(1, dt * 1.2);
    mezclar(actual, d, k);
    anomalia += (Math.min(0.35, pedida) - anomalia) * Math.min(1, dt * 2.2);
    if (anomalia > 0.002) {
      // la contaminación: violeta en la niebla y en las luces, no en todo
      const a = anomalia, A = PERFILES.anomalia, f = actual;
      salida.niebla.copy(f.niebla).lerp(A.niebla, a);
      salida.cielo.copy(f.cielo).lerp(A.cielo, a * 0.8);
      salida.suelo.copy(f.suelo); salida.ambiente.copy(f.ambiente).lerp(A.ambiente, a * 0.6);
      salida.calle.copy(f.calle).lerp(A.luz, a * 0.5);
      salida.sombra.copy(f.sombra).lerp(A.sombra, a); salida.luz.copy(f.luz).lerp(A.luz, a);
      salida.mezcla = f.mezcla + (A.mezcla - f.mezcla) * a; salida.saturacion = f.saturacion; salida.contraste = f.contraste;
    } else {
      for (const c of CLAVES) salida[c].copy(actual[c]); for (const c of NUMEROS) salida[c] = actual[c];
    }
    salida.anomalia = anomalia;
    return salida;
  }
  const salida = copiar(PERFILES.residencial);
  salida.anomalia = 0;
  // al cambiar de zona de golpe (un fundido a negro), saltar al perfil nuevo sin transición
  function saltar(zona, pj) { const d = destino(zona, pj); for (const k of CLAVES) actual[k].copy(d[k]); for (const k of NUMEROS) actual[k] = d[k]; }
  return { actualizar, saltar, get anomalia() { return anomalia; } };
}
