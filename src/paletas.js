// Paletas por zona (fase 2 de la dirección de arte, 28-11-2026; colores recomendados a la propietaria por ChatGPT).
// La paleta no repinta los objetos: da el color de la niebla y del horizonte, el cielo (cenit y brillo del horizonte,
// cielo.js), la luz hemisférica, la ambiente, los faroles, y al efecto de pantalla (ps1.js) el tono de sombras y luces.
// Las luces se normalizan al brillo de las originales: cambian de color, no oscurecen la escena.
// Todo se configura aquí. En la ciudad las zonas se mezclan por distancia (sin cortes); en el resto manda juego.zona.
// Violeta (anomalía), rojo (amenaza) y psicodelia (máxima intensidad) sólo llegan con acontecimientos que ya existen.
import * as THREE from 'three';

const C = (h) => new THREE.Color(h);
// brillo «de referencia» de cada luz del juego original: la paleta cambia el tono, no la intensidad
const REF = { cielo: C(0x9aa0aa), suelo: C(0x4a4034), ambiente: C(0x5a5a54), calle: C(0xffc48a) };
const lum = (c) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
const aLuz = (hex, ref) => { const c = C(hex); return c.multiplyScalar(lum(ref) / Math.max(lum(c), 1e-4)); };

// cenit: arriba del cielo · horizonte: niebla y horizonte · brillo: la franja incandescente sobre el horizonte
// cielo/suelo/ambiente/calle: tono de las luces · sombra/luz: tono de la pantalla · mezcla, saturación, contraste
function perfil(o) {
  return {
    cenit: C(o.cenit), horizonte: C(o.horizonte), brillo: C(o.brillo), fuerzaBrillo: o.fuerzaBrillo ?? 0.45,
    cielo: aLuz(o.cielo, REF.cielo), suelo: aLuz(o.suelo, REF.suelo), ambiente: aLuz(o.ambiente, REF.ambiente), calle: aLuz(o.calle, REF.calle),
    sombra: C(o.sombra), luz: C(o.luz), mezcla: o.mezcla ?? 0.38, saturacion: o.saturacion ?? 1.28, contraste: o.contraste ?? 1.08,
  };
}
export const PERFILES = {
  // calles residenciales: azul petróleo y ámbar
  residencial: perfil({ cenit: '#112630', horizonte: '#31575F', brillo: '#D49B51', fuerzaBrillo: 0.6, cielo: '#548D91', suelo: '#31575F',
    ambiente: '#548D91', calle: '#D49B51', sombra: '#112630', luz: '#F4DAB0' }),
  // plazas y vegetación: nostalgia verdosa
  plaza: perfil({ cenit: '#20352F', horizonte: '#4C6A5B', brillo: '#D8BE83', fuerzaBrillo: 0.5, cielo: '#728B71', suelo: '#4C6A5B',
    ambiente: '#728B71', calle: '#D8BE83', sombra: '#20352F', luz: '#D8BE83' }),
  // sanatorio: verde institucional y rojo prohibido
  sanatorio: perfil({ cenit: '#172C29', horizonte: '#385D51', brillo: '#B94435', fuerzaBrillo: 0.55, cielo: '#75A18B', suelo: '#385D51',
    ambiente: '#75A18B', calle: '#D3CF9E', sombra: '#172C29', luz: '#D3CF9E', saturacion: 1.2 }),
  // pasajes, interiores y metro: contaminación química
  quimico: perfil({ cenit: '#24291A', horizonte: '#48521B', brillo: '#C2A04B', fuerzaBrillo: 0.35, cielo: '#778B35', suelo: '#48521B',
    ambiente: '#778B35', calle: '#C2A04B', sombra: '#24291A', luz: '#C2A04B', saturacion: 1.15 }),
  // estero y humedales: melancolía oceánica (con un horizonte rosado)
  humedal: perfil({ cenit: '#192E4E', horizonte: '#426580', brillo: '#EAC0C4', fuerzaBrillo: 0.75, cielo: '#72A7AE', suelo: '#426580',
    ambiente: '#72A7AE', calle: '#EAC0C4', sombra: '#192E4E', luz: '#EAC0C4' }),
  // fábrica R9 e industria: apocalipsis térmico
  r9: perfil({ cenit: '#1B1925', horizonte: '#4B3539', brillo: '#D66B42', fuerzaBrillo: 0.6, cielo: '#8F343A', suelo: '#4B3539',
    ambiente: '#8F343A', calle: '#E9A86D', sombra: '#1B1925', luz: '#E9A86D', saturacion: 1.15, contraste: 1.1 }),
  // escenas sobrenaturales: violeta hipnagógico
  anomalia: perfil({ cenit: '#1D203E', horizonte: '#45416E', brillo: '#D38EAF', fuerzaBrillo: 0.6, cielo: '#88618F', suelo: '#45416E',
    ambiente: '#88618F', calle: '#D38EAF', sombra: '#1D203E', luz: '#EDB4A0', mezcla: 0.38 }),
  // máxima intensidad: psicodelia PS1
  psicodelia: perfil({ cenit: '#232D68', horizonte: '#236C8D', brillo: '#DAB826', fuerzaBrillo: 0.75, cielo: '#B36DA5', suelo: '#232D68',
    ambiente: '#D69AC4', calle: '#DAB826', sombra: '#232D68', luz: '#D69AC4', mezcla: 0.4, saturacion: 1.3 }),
  // amenaza: rojo incandescente (persecuciones)
  amenaza: perfil({ cenit: '#1B1925', horizonte: '#4B1F24', brillo: '#B92336', fuerzaBrillo: 0.7, cielo: '#8F343A', suelo: '#4B3539',
    ambiente: '#8F343A', calle: '#D66B42', sombra: '#1B1925', luz: '#E9A86D', mezcla: 0.36, contraste: 1.12 }),
  // R9 por dentro: una paleta por sala (producción del encargo, 29-11-2026). Cinco tonos: [fondo, medio, medio claro,
  // acento, luz]. La niebla toma el tono medio: el color llega por la bruma y por las luces de cada sala.
  ...Object.fromEntries(Object.entries({
    fiesta: ['#221733', '#613D83', '#A33E79', '#D57167', '#EDAE86'],       // euforia artificial
    produccion: ['#192725', '#36594C', '#82936E', '#A95642', '#DCA16D'],   // cuerpo y maquinaria
    geografia: ['#142E40', '#315975', '#5E96A1', '#A7B7B4', '#D6C99D'],    // realidad artificial
    archivo: ['#162419', '#395B35', '#7E9C55', '#A6BA74', '#D3DCA5'],      // memorias eléctricas
    nacimiento: ['#2B343D', '#657A7B', '#A0B3AC', '#CBCDB7', '#E6DCD0'],   // esterilidad
    nucleo: ['#21172E', '#543859', '#9D4053', '#D66B4F', '#FFC28C'],       // descomposición
  }).map(([k, [a, b, c, d, e]]) => [k, perfil({ cenit: a, horizonte: b, brillo: d, fuerzaBrillo: 0.5, cielo: c, suelo: b, ambiente: c,
    calle: e, sombra: a, luz: e, mezcla: 0.42, saturacion: 1.3, contraste: 1.1 })])),
};
// las salas de R9 en z relativo a su origen (r9.js: SALAS), con el perfil de cada una
const SALAS_R9 = [[6, -14, 'produccion'], [-14, -30, 'geografia'], [-30, -46, 'archivo'], [-46, -66, 'nacimiento'], [-66, -78, 'nucleo']];
const R9_Z = -300;

// en la ciudad: cerca de estos lugares manda otra paleta (radio en metros; la transición dura media radio; peso)
const LUGARES = [
  { zona: 'plaza', x: -88, z: 27, r: 34 },                 // Plaza La Estrella
  { zona: 'plaza', x: 0, z: 0, r: 16 },                    // plaza central del casco
  { zona: 'plaza', x: 0, z: 44, r: 12, peso: 0.6 },        // plaza del baño
  { zona: 'plaza', x: -22, z: 22, r: 14 },                 // sitio eriazo
  { zona: 'r9', x: -110, z: -19, r: 30, peso: 0.45 },      // ex estación: óxido y fierro
  { zona: 'humedal', x: -94, z: -33, r: 26 },              // estero El Sauce
  { zona: 'humedal', x: -124, z: 78, r: 36 },              // Ojos de Mar
  { zona: 'humedal', x: -66, z: 87, r: 26 },               // mirador del Maipo
  { zona: 'quimico', x: 11, z: 22, r: 11 },                // el pasaje
  { zona: 'r9', x: 0, z: -58, r: 22, peso: 0.5 },          // el portón R9
];
const suave = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const CLAVES = ['cenit', 'horizonte', 'brillo', 'cielo', 'suelo', 'ambiente', 'calle', 'sombra', 'luz'];
const NUMEROS = ['fuerzaBrillo', 'mezcla', 'saturacion', 'contraste'];
function copiar(a) { const o = {}; for (const k of CLAVES) o[k] = a[k].clone(); for (const k of NUMEROS) o[k] = a[k]; return o; }
function poner(o, b) { for (const k of CLAVES) o[k].copy(b[k]); for (const k of NUMEROS) o[k] = b[k]; return o; }
function mezclar(o, b, t) {
  if (t <= 0) return o;
  for (const k of CLAVES) o[k].lerp(b[k], t);
  for (const k of NUMEROS) o[k] += (b[k] - o[k]) * t;
  return o;
}

export function crearPaletas() {
  const actual = copiar(PERFILES.residencial), meta = copiar(PERFILES.residencial), salida = copiar(PERFILES.residencial);
  let anomalia = 0, amenaza = 0, psico = 0;

  function destino(zona, pj) {
    const base = zona === 'sanatorio' ? PERFILES.sanatorio : zona === 'fiesta' ? PERFILES.fiesta : zona === 'r9' ? PERFILES.produccion
      : zona === 'pasillos' ? PERFILES.nucleo
      : zona === 'ciudad' || zona === 'cerro' ? PERFILES.residencial : PERFILES.quimico;   // metro e interiores: químico
    poner(meta, base);
    if (zona === 'ciudad') {
      for (const l of LUGARES) mezclar(meta, PERFILES[l.zona], (l.peso ?? 1) * (1 - suave(l.r * 0.5, l.r, Math.hypot(pj.x - l.x, pj.z - l.z))));
    } else if (zona === 'r9') {
      // cada sala tiñe su tramo; en los umbrales se mezclan las dos (3 m a cada lado)
      const z = pj.z - R9_Z;
      for (const [z0, , nombre] of SALAS_R9) mezclar(meta, PERFILES[nombre], suave(z0 + 3, z0 - 3, z));
    } else if (zona === 'cerro') {
      mezclar(meta, PERFILES.sanatorio, suave(4, 18, pj.y - 0.15) * 0.7);   // al subir, el aire se vuelve del sanatorio
    }
    return meta;
  }

  // pedidos (0..1): anomalia (violeta), amenaza (rojo), psico (psicodelia). Los máximos de mezcla son moderados.
  function actualizar(dt, zona, pj, pedidos = {}) {
    mezclar(actual, destino(zona, pj), Math.min(1, dt * 1.2));
    const k = Math.min(1, dt * 2.2);
    anomalia += (Math.min(0.45, pedidos.anomalia || 0) - anomalia) * k;
    amenaza += (Math.min(0.55, pedidos.amenaza || 0) - amenaza) * k;
    psico += (Math.min(0.6, pedidos.psico || 0) - psico) * Math.min(1, dt * 1.5);
    poner(salida, actual);
    mezclar(salida, PERFILES.anomalia, anomalia);
    mezclar(salida, PERFILES.amenaza, amenaza);
    mezclar(salida, PERFILES.psicodelia, psico);
    salida.anomalia = anomalia; salida.amenaza = amenaza; salida.psico = psico;
    return salida;
  }
  function saltar(zona, pj) { poner(actual, destino(zona, pj)); }
  return { actualizar, saltar, get anomalia() { return anomalia; } };
}
