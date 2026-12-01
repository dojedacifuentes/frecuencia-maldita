import { cine } from './cine.js';
// El interior de la fábrica R9 (historia, fase 5, 29-11-2026). Entre la puerta norte de la fiesta (donde se va el doble)
// y los pasillos que se cierran: cinco salas sin persecución, para mirar y entender a medias. Al final, el núcleo: una
// pregunta por la radio. Después, la puerta del fondo devuelve a los pasillos y todo sigue como antes (la garganta, la
// luz, los tres finales con sus mismas condiciones).
//   1 Línea de producción   abrigos numerados, cuerpos tapados en una cinta, fotos tuyas en la pared.
//   2 Geografía             la ciudad entera en una mesa (las mismas piezas del casco, chicas); tu figurita en el baño.
//   3 Archivo de iteraciones monitores: tu foto de esta noche y lo que hiciste en Llolleo, hecho por «otro».
//   4 Sala de nacimiento    cinco baños iguales con cinco cuerpos, cada uno más deteriorado. El 0317, vacío.
//   5 Núcleo                «¿Confirma la continuidad del sujeto 0317?»: contestar «sí» (Reconstrucción) o callar
//                           (después de callar, el final lo decide la última hoja del cuaderno: historia.js).
// En la línea de producción hay una bandeja de MOLDES (01-12-2026): 13.9 pide la foto, 94.3 pide guardarla. Entregarla
// termina una cara en la cinta; guardarla es la prueba que permite arrancar la lista al final.
// Zona aparte en RO = (300, 0, -300). Todo quieto va en un lote; sólo se mueven la cinta y las pantallas.
import * as THREE from 'three';
import { crearLote } from './lote.js';
import { material } from './ps1.js';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';

export const RO = new THREE.Vector3(300, 0, -300);
const Z = 'r9';
const SALAS = [   // [z0, z1, medio ancho, nombre]
  [6, -14, 4.5, 'LÍNEA DE PRODUCCIÓN'], [-14, -30, 4.5, 'GEOGRAFÍA'], [-30, -46, 4.5, 'ARCHIVO DE ITERACIONES'],
  [-46, -66, 9, 'SALA DE NACIMIENTO'], [-66, -78, 5, 'NÚCLEO'],
];
const ALTO = 5;

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

export function crearR9({ escena, ciudad, sangre, escenas }) {
  const grupo = new THREE.Group(); grupo.name = 'R9 por dentro'; grupo.visible = false; escena.add(grupo);
  const A = (x, z) => ({ x: RO.x + x, z: RO.z + z });
  const lote = crearLote();
  const M = {
    concreto: material('t_concreto', [1, 1], { vertexColors: true }),
    metal: new THREE.MeshLambertMaterial({ vertexColors: true }),
    azulejo: material('t_azulejo', [1, 1], { vertexColors: true }),
  };
  const col = [];
  const choque = (x0, x1, z0, z1) => col.push({ x0: RO.x + Math.min(x0, x1), x1: RO.x + Math.max(x0, x1), z0: RO.z + Math.min(z0, z1), z1: RO.z + Math.max(z0, z1) });
  const caja = (mat, w, h, d, x, y, z, op = {}) => lote.caja(mat, w, h, d, RO.x + x, y, RO.z + z, op);

  // ---------- el edificio: piso, techo, muros, tabiques con puerta
  caja(M.concreto, 20, 0.2, 86, 0, -0.1, -36, { tile: 3, color: 0x5a5048 });
  caja(M.concreto, 20, 0.2, 86, 0, ALTO + 0.1, -36, { tile: 3, color: 0x2a2624 });
  for (const [z0, z1, m] of SALAS) {
    const largo = z0 - z1, zc = (z0 + z1) / 2;
    for (const s of [-1, 1]) { caja(M.concreto, 0.3, ALTO, largo, s * (m + 0.15), ALTO / 2, zc, { tile: 2.5, color: 0x6a6058 }); choque(s * m, s * (m + 0.3), z1, z0); }
  }
  caja(M.concreto, 10, ALTO, 0.3, 0, ALTO / 2, 6.15, { tile: 2.5, color: 0x6a6058 }); choque(-5, 5, 6, 6.3);
  // tabiques entre salas, con un vano de 2 m al centro
  for (let k = 0; k < SALAS.length - 1; k++) {
    const z = SALAS[k][1], m = Math.max(SALAS[k][2], SALAS[k + 1][2]);
    for (const s of [-1, 1]) { const w = m - 1; caja(M.concreto, w, ALTO, 0.3, s * (1 + w / 2), ALTO / 2, z, { tile: 2.5, color: 0x5e554e }); choque(s * 1, s * m, z - 0.15, z + 0.15); }
    caja(M.concreto, 2, ALTO - 2.6, 0.3, 0, 2.6 + (ALTO - 2.6) / 2, z, { color: 0x5e554e });
  }
  // muro del fondo (la puerta del núcleo se abre después de la pregunta)
  for (const s of [-1, 1]) { caja(M.concreto, 4, ALTO, 0.3, s * 3, ALTO / 2, -78.15, { tile: 2.5, color: 0x5e554e }); choque(s * 1, s * 5, -78.3, -78); }
  const puertaFondo = new THREE.Mesh(new THREE.BoxGeometry(2, 2.8, 0.2), new THREE.MeshLambertMaterial({ color: 0x2a2018, emissive: 0x1a0402 }));
  puertaFondo.position.set(RO.x, 1.4, RO.z - 78.1); grupo.add(puertaFondo);
  const choquePuerta = { x0: RO.x - 1, x1: RO.x + 1, z0: RO.z - 78.3, z1: RO.z - 78 }; col.push(choquePuerta);

  // rótulos de cada sala, sobre su vano
  SALAS.forEach(([z0, , , nombre]) => {
    const t = lienzo(256, 40, (g, w, h) => { g.fillStyle = '#1a1614'; g.fillRect(0, 0, w, h); g.fillStyle = '#d48a58'; g.font = 'bold 18px monospace'; g.textAlign = 'center'; g.fillText('R9 · ' + nombre, w / 2, 27); });
    const p = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.5), new THREE.MeshBasicMaterial({ map: t })); p.position.set(RO.x, 3.4, RO.z + z0 - 0.2); p.rotation.y = Math.PI; grupo.add(p);
  });

  // ---------- 1 · línea de producción
  caja(M.metal, 2, 0.75, 18, 0, 0.38, -4, { color: 0x3a3a3e });
  for (const s of [-1, 1]) caja(M.metal, 0.1, 0.9, 18, s * 1.05, 0.45, -4, { color: 0x2a2a2e });
  const NAB = 22;
  const abrigos = new THREE.InstancedMesh(new THREE.BoxGeometry(0.62, 1.15, 0.16), new THREE.MeshLambertMaterial({ color: 0x3c5238 }), NAB * 2);
  const d = new THREE.Object3D();
  for (let i = 0; i < NAB * 2; i++) { const s = i < NAB ? -1 : 1; d.position.set(RO.x + s * 3.4, 2.1, RO.z + 4.5 - (i % NAB) * 0.78); d.rotation.set(0, Math.PI / 2, (i % 3 - 1) * 0.05); d.updateMatrix(); abrigos.setMatrixAt(i, d.matrix); }
  grupo.add(abrigos);
  for (const s of [-1, 1]) caja(M.metal, 0.06, 0.06, 18, s * 3.4, 2.72, -4, { color: 0x555555 });
  const cinta = [];   // cuerpos tapados sobre la cinta (se mueven despacio)
  const sabana = new THREE.MeshLambertMaterial({ color: 0xc8c4b8 });
  for (let k = 0; k < 3; k++) {
    const g = new THREE.Group(); g.position.set(RO.x, 0.78, RO.z + 3 - k * 6); grupo.add(g);
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.32, 1.8), sabana); s.position.y = 0.16; s.rotation.y = (k - 1) * 0.04; g.add(s);
    cinta.push(g);
  }
  // fotos tuyas en la pared este (la foto de esta noche, la que te sacaron al salir del baño)
  const fotoTex = escenas?.foto?.textura;
  for (let k = 0; k < 4; k++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.82), new THREE.MeshBasicMaterial({ map: fotoTex || null, color: fotoTex ? 0xffffff : 0x404040 }));
    m.position.set(RO.x + 4.33, 1.7, RO.z + 2 - k * 3.6); m.rotation.y = -Math.PI / 2; grupo.add(m);
  }

  // ---------- 2 · geografía: la ciudad en una mesa
  caja(M.metal, 6, 0.9, 6.4, 0, 0.45, -22, { color: 0x4a3a2e }); choque(-3.05, 3.05, -25.25, -18.75);   // 1,5 m libres a cada lado para pasar
  const maqueta = new THREE.Group(); maqueta.position.set(RO.x, 0.92, RO.z - 22); maqueta.scale.setScalar(0.05); grupo.add(maqueta);
  const matMaqueta = new THREE.MeshLambertMaterial({ color: 0xcfc6b0 });
  let maquetaArmada = false;
  const figurita = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.08), new THREE.MeshBasicMaterial({ color: 0x5aa05a }));
  figurita.position.set(RO.x + 0, 1.02, RO.z - 22 + 46 * 0.05); grupo.add(figurita);   // en el baño de la maqueta

  // ---------- 3 · archivo de iteraciones: monitores
  const estatica = lienzo(64, 48, (g, w, h) => { for (let i = 0; i < 1200; i++) { const v = Math.random() * 255; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 1); } });
  estatica.wrapS = estatica.wrapT = THREE.RepeatWrapping;
  const pantallas = [];
  for (const s of [-1, 1]) for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 5; k++) {
    const x = s * 3.9, y = 0.9 + fila * 1.05, z = -33 - k * 2.6;
    caja(M.metal, 0.7, 0.85, 1.0, x, y, z, { color: 0x1e1e22 });
    const usarFoto = fotoTex && (fila + k + (s > 0 ? 1 : 0)) % 3 === 0;
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 0.62), new THREE.MeshBasicMaterial({ map: usarFoto ? fotoTex : estatica, color: usarFoto ? 0xc8e0c8 : 0x9aa49a }));
    p.position.set(RO.x + x - s * 0.36, y, RO.z + z); p.rotation.y = -s * Math.PI / 2; grupo.add(p); pantallas.push(p);
  }
  for (const s of [-1, 1]) choque(s * 3.5, s * 4.5, -45, -31);

  // ---------- 4 · sala de nacimiento: cinco baños iguales
  const cubiculos = [];
  for (let k = 0; k < 5; k++) {
    const x = -7.2 + k * 3.6, z = -60;
    // el 0317 (el vacío, el tuyo) no tiene pared del fondo ni urinario: es el paso hacia el núcleo
    if (k < 4) caja(M.azulejo, 3.2, 3, 0.2, x, 1.5, z - 1.6, { tile: 1.2, color: [0xb0ab9c, 0xa8a090, 0x9a8a78, 0x8a6a5a, 0xb8b4a8][k] });
    for (const sx of [-1, 1]) caja(M.azulejo, 0.2, 3, 3.2, x + sx * 1.6, 1.5, z, { tile: 1.2, color: 0xa8a294 });
    caja(M.azulejo, 3.2, 0.06, 3.2, x, 0.03, z, { tile: 1.2, color: 0x9a9a8a });
    if (k < 4) caja(M.metal, 0.5, 0.8, 0.35, x, 0.9, z - 1.35, { color: 0xb4b2a4 });   // el urinario
    if (k < 4) choque(x - 1.7, x + 1.7, z - 1.8, z - 1.5); for (const sx of [-1, 1]) choque(x + sx * 1.6 - 0.1, x + sx * 1.6 + 0.1, z - 1.6, z + 1.6);
    const n = lienzo(96, 32, (g, w, h) => { g.fillStyle = '#d8d0b8'; g.fillRect(0, 0, w, h); g.fillStyle = k === 4 ? '#7a1510' : '#1a1612'; g.font = 'bold 20px monospace'; g.textAlign = 'center'; g.fillText('0' + (313 + k), w / 2, 24); });
    const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), new THREE.MeshBasicMaterial({ map: n })); cartel.position.set(RO.x + x, 3.25, RO.z + z + 1.7); grupo.add(cartel);
    if (k < 4) sangre.agregar(null, RO.x + x, 1.5, RO.z + z - 1.48, 0, 1.2 + k * 0.5, 2.6, -30 - k * 40, grupo);   // cada uno sangra más
    cubiculos.push({ x, z, k });
  }
  // la sala de nacimiento: la cámara recorre los cinco baños, del 0313 al 0317 vacío; una respiración sin cuerpo
  let audioR9 = null;
  function nacimiento() {
    const y = 1.55, zc = RO.z - 55.5;
    const ok = cine.travelling('sala-nacimiento', 8.5, new THREE.Vector3(RO.x - 7.2, y, zc), new THREE.Vector3(RO.x + 7.2, y + 0.1, zc + 0.6),
      (u, v) => v.set(RO.x - 7.2 + 14.4 * u, 1.1, RO.z - 61.4));
    if (ok) setTimeout(() => audioR9?.susurro?.(1.2), 5200);
  }
  const cuerpos = [];
  function armarCuerpos() {
    if (cuerpos.length || !cuerpoListo()) return;
    cubiculos.slice(0, 4).forEach(({ x, z, k }) => {
      const c = crearCuerpo3d(); c.brasa.visible = false;
      const m = c.malla.material.clone(); m.color = new THREE.Color().setHSL(0.08, 0.15 + k * 0.1, 0.62 - k * 0.1); c.malla.material = m;
      c.malla.rotation.x = -Math.PI / 2; c.malla.position.set(RO.x + x, 0.12, RO.z + z + 0.9); grupo.add(c.malla); cuerpos.push(c);
    });
    // la maqueta: las mismas piezas del casco, chicas
    if (!maquetaArmada) { maquetaArmada = true; for (const m of ciudad.grupo.children) if (m.isMesh && !m.isInstancedMesh) maqueta.add(new THREE.Mesh(m.geometry, matMaqueta)); }
  }

  // ---------- 5 · núcleo: la consola y la pregunta
  caja(M.metal, 3.4, 1.2, 1.2, 0, 0.6, -74, { color: 0x2a2622 }); choque(-1.8, 1.8, -74.7, -73.3);
  // la pantalla de la consola: el núcleo «lee» el cuerpo del sujeto (estado 0–5) y espera la respuesta
  const lienzoNucleo = document.createElement('canvas'); lienzoNucleo.width = 208; lienzoNucleo.height = 40;
  const texNucleo = new THREE.CanvasTexture(lienzoNucleo); texNucleo.magFilter = THREE.NearestFilter; texNucleo.minFilter = THREE.NearestFilter; texNucleo.colorSpace = THREE.SRGBColorSpace;
  let leerMolde = () => false;   // registrar(): ¿la foto quedó en la bandeja?
  function pintarNucleo(cuerpo = 0, respuesta = 'PENDIENTE') {
    const c = lienzoNucleo.getContext('2d'); c.fillStyle = '#2a120e'; c.fillRect(0, 0, 208, 40);
    c.fillStyle = '#ffc28c'; c.font = 'bold 9px monospace';
    c.fillText('SUJETO 0317 · MOLDE ' + (leerMolde() ? 'RECIBIDO' : 'PENDIENTE'), 6, 12);
    c.fillText('DETERIORO ' + '#'.repeat(cuerpo) + '.'.repeat(5 - cuerpo) + (cuerpo >= 4 ? '  NO INVALIDA' : '  APTO'), 6, 24);
    c.fillStyle = respuesta === 'PENDIENTE' ? '#d66b4f' : '#ffc28c'; c.fillText('CONTINUIDAD: ' + respuesta, 6, 36);
    texNucleo.needsUpdate = true;
  }
  pintarNucleo();
  const dial = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.5), new THREE.MeshBasicMaterial({ map: texNucleo })); dial.position.set(RO.x, 1.0, RO.z - 73.38); grupo.add(dial);

  // luces: pocas, cálidas y rojas
  for (const [x, z, c, i] of [[0, -4, 0xa95642, 6], [0, -22, 0x5e96a1, 4.5], [0, -38, 0x7e9c55, 4], [-4, -56, 0xcbcdb7, 4.5], [4, -56, 0xa0b3ac, 4.5], [0, -72, 0xd66b4f, 7]]) { const l = new THREE.PointLight(c, i * 2.9, 24, 1.1); l.position.set(RO.x + x, 4.2, RO.z + z); grupo.add(l); }
  // la bandeja de los moldes (línea de producción, a la izquierda de la cinta)
  caja(M.metal, 1.1, 0.95, 0.7, -3.3, 0.475, -4.2, { color: 0x3a3632 }); caja(M.metal, 1.0, 0.08, 0.62, -3.3, 0.99, -4.2, { color: 0x7a746a });
  choque(-3.9, -2.7, -4.6, -3.8);
  { const letrero = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.22), new THREE.MeshBasicMaterial({ map: lienzo(96, 26, (g, w, h) => {
      g.fillStyle = '#c9bfa0'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a0402'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText('MOLDES', w / 2, 19); }) }));
    letrero.position.set(RO.x - 3.3, 0.72, RO.z - 3.84); grupo.add(letrero); }
  lote.construir(grupo);

  // ---------------------------------------------------------------- vivo
  const est = { decision: null, abierta: false, salas: new Set(), preguntaT: 0 };
  function actualizar(dt, t, jugador, ctx) {
    armarCuerpos();
    // la cinta se detiene si entras con la foto: la estaban esperando
    if (!est.cintaQuieta) for (const g of cinta) { g.position.z += dt * 0.25; if (g.position.z > RO.z + 4.5) g.position.z -= 18; }
    estatica.offset.set(Math.random(), Math.random());
    figurita.visible = Math.sin(t * 3) > -0.6;
    const p = jugador.pos, z = p.z - RO.z;
    // un pensamiento al entrar a cada sala (la primera vez)
    const sala = SALAS.findIndex(([z0, z1]) => z <= z0 && z > z1);
    // en el núcleo, apagar la radio (C / LB+RB) es la respuesta: callar
    if (est.salas.has(4) && !est.decision && ctx.radioApagada) { est.silencioT = (est.silencioT || 0) + dt; if (est.silencioT > 1.5) est.callar?.(); } else est.silencioT = 0;
    // la tercera respuesta: 31.8, un minuto después (con las siete hojas del anterior)
    est.conoce318 = !!ctx.conoce318;
    if (est.salas.has(4) && !est.decision && ctx.conoce318 && !ctx.radioApagada && Math.abs((ctx.dial ?? 0) - 31.8) < 0.15) est.minuto?.();
    if (sala >= 0 && !est.salas.has(sala)) { est.salas.add(sala); if (sala === 3) nacimiento();
      if (sala === 0 && ctx.foto) { est.cintaQuieta = true; audioR9?.golpe?.(0.5); ctx.conciencia?.pensar('La cinta se detuvo cuando entré.\nLlevo la foto. Hay una bandeja que dice MOLDES. La estaban esperando.', { id: 'r9:foto', ya: true }); }
      if (sala === 4) pintarNucleo(Math.min(5, ctx.conciencia?.estadoCuerpo ?? 0)); ctx.conciencia?.pensar(PENSAMIENTOS[sala], { id: 'r9:' + sala, ya: true }); if (sala === 4) { ctx.hud?.limpiar(); ctx.hud?.decir('La radio de la consola, en 13.9:\n«¿Confirma la continuidad del sujeto 0317?»', 6); ctx.hud?.decir('«Le recordamos: su identidad llega hasta donde llega su memoria. Hemos extendido la suya hasta esta noche.\nPuede responder transmitiendo en este canal. O puede no responder. Ambas respuestas quedan registradas».', 8); ctx.voces?.decir('nucleo:pregunta', { forzar: true }); } }
    return { peligro: 0 };
  }
  const PENSAMIENTOS = [
    'Abrigos verdes colgados, con número. El mío también tiene uno.\nMe lo pusieron cuando dormía. O cuando todavía no existía.',
    'La ciudad entera cabe en esta mesa. Mi baño también.\nHay una figurita en el baño. Parpadea.',
    'En los monitores, un hombre con mi abrigo recoge la radio, mira el muro, vomita.\nLas fechas son de hace años.',
    'Cinco baños iguales. El 0317 está vacío. Las baldosas siguen tibias.\n«No quiero morirme, no. No quiero, ni quiero quererlo». Ese tampoco soy yo. Pero esta vez lo digo en serio.',
    'Es la primera vez en toda la noche que alguien me pregunta algo.\nY es una máquina.',
  ];

  function abrir() { est.abierta = true; puertaFondo.visible = false; const i = col.indexOf(choquePuerta); if (i >= 0) col.splice(i, 1); }
  function registrar(interaccion, { irA, juego, hud, audio, conciencia, alguien, ultimaHoja, tieneFoto, entregarFoto, fotoEntregada }) {
    if (fotoEntregada) leerMolde = fotoEntregada;
    audioR9 = audio; const ctx_conciencia = conciencia;
    est.listo = () => est.decision === 'si' || est.decision === 'minuto' || !ultimaHoja || !!juego.ultimaHoja;   // después de callar, primero la última hoja
    const en = (c) => interaccion.agregar({ zona: Z, radio: 2.4, ...c });
    en({ pos: A(0, -2), etiqueta: 'mirar la cinta', accion: () => 'Bajo las sábanas hay hombres sin terminar.\nUno tiene la boca. Otro, las manos. Ninguno los ojos.' });
    en({ pos: A(3.2, -2), etiqueta: 'mirar los abrigos', accion: () => `Abrigos verdes, cada uno con un número: 0301, 0302…\nEl último que cuelga dice 03${String(17 + (juego.vueltas || 0)).padStart(2, '0')}.` });
    // la bandeja: entregar la foto (lo que pide la lista a máquina y 13.9) o guardarla (lo que pide 94.3)
    en({ pos: A(-3.3, -3.3), etiqueta: () => (tieneFoto?.() && !leerMolde() ? 'entregar la foto en la bandeja' : 'mirar la bandeja'), accion: () => {
      if (tieneFoto?.() && !leerMolde() && entregarFoto?.()) {
        est.cintaQuieta = false; pintarNucleo(); audio.golpe?.(0.4);
        return 'La dejas en la bandeja. No hace ruido. La cinta vuelve a andar.\nBajo la sábana del primero que pasa, una cara se termina de hacer: la de la foto. Más joven que tú.\nEn 13.9, una voz amable: «Molde recibido. Gracias, sujeto».';
      }
      return leerMolde() ? 'Tu foto, encima de muchas otras. Todas del mismo hombre.\nNinguna es igual.'
        : 'Una bandeja de metal. La etiqueta dice MOLDES.\nAdentro hay fotos de un mismo hombre, ninguna igual. Falta una.';
    } });
    en({ pos: A(2.6, -21), etiqueta: 'mirar la maqueta', accion: () => 'Es la ciudad. El casco, el canal, la plaza del ojo.\nEn el baño hay una figurita con abrigo verde. Parpadea.\nLa maqueta del sanatorio era una copia de esta. O al revés.' });
    en({ pos: A(0, -38), etiqueta: 'mirar los monitores', accion: () => {
      const h = alguien?.depurar.halladas || new Map();
      const vistos = [['cuaderno', 'recoge un cuaderno de niño'], ['feria', 'pregunta por un reloj en la feria'], ['cine', 'firma su admisión en una película'], ['nichos', 'lee su propia lápida'], ['metro', 'mira un tren de carga'], ['radio', 'pone una cinta con su voz']].filter(([k]) => h.has(k)).map(([, t]) => t);
      return vistos.length ? `En los monitores, un hombre con tu abrigo ${vistos.slice(0, 3).join(', ')}.\nLo hiciste tú esta noche. La fecha de las grabaciones es de hace años.`
        : 'En los monitores, un hombre con tu abrigo sale de un baño.\nLuego otro. Luego otro. La fecha de cada grabación es distinta.';
    } });
    en({ pos: A(-3.5, -36), etiqueta: 'leer tu ficha completa', accion: () => {
      ctx_conciencia?.pensar('Entonces lo que pensé en el patio no lo pensé yo.', { id: 'r9:modulos', ya: true });
      return 'FICHA COMPLETA · SUJETO 0317\nMódulos culturales cargados: Pascal, Agustín, Hume, Unamuno. Función: angustia estable.\nMemoria afectiva: «madre», pan, perro (sin nombre). No corregir.';
    } });
    en({ pos: A(7.2, -58), radio: 2.6, etiqueta: 'mirar la última sala', accion: () => 'La 0317 está vacía.\nLas baldosas todavía están tibias.' });
    en({ pos: A(-3.6, -58), radio: 2.6, etiqueta: 'mirar los cuerpos', accion: () => 'Cuatro cuerpos, cuatro baños. El primero parece dormido.\nEl cuarto tiene tus heridas. Y una que todavía no tienes.' });
    // la pregunta
    en({ pos: A(-0.9, -72.6), radio: 2.2, prioridad: 1, activo: () => !est.decision, etiqueta: 'transmitir «sí» por 13.9', accion: () => {
      est.decision = 'si'; juego.eleccion = 'continuar'; abrir(); pintarNucleo(conciencia?.estadoCuerpo ?? 0, 'CONFIRMADA'); audio.pulsos3?.();
      return '«Continuidad confirmada. Gracias, sujeto 0317».\nSe abre la puerta del fondo.';
    } });
    const callar = () => {
      est.decision = 'no'; juego.eleccion = 'callar'; abrir(); pintarNucleo(conciencia?.estadoCuerpo ?? 0, 'SIN RESPUESTA'); audio.silencioAnomalo?.(true); setTimeout(() => audio.silencioAnomalo?.(false), 2500);
      conciencia?.pensar('Es la primera vez en toda la noche que no hay nada sonando.\nSe oye mi corazón. Es mío. Creo.', { id: 'r9:callar', ya: true });
      ultimaHoja?.();   // el cuaderno, en la última hoja (historia.js)
      return 'No contestas. La radio espera. Nadie había esperado tanto.\nSe abre la puerta del fondo, como si no supiera qué hacer.';
    };
    est.callar = () => { if (!est.decision) { const r = callar(); hud?.limpiar(); hud?.decir(r, 5); } };
    est.minuto = () => {
      if (est.decision) return;
      est.decision = 'minuto'; juego.eleccion = 'minuto'; abrir(); pintarNucleo(conciencia?.estadoCuerpo ?? 0, '03:18'); audio.silencioAnomalo?.(true); setTimeout(() => audio.silencioAnomalo?.(false), 3500);
      conciencia?.pensar('Quiero que pase un minuto.\nEstá pasando.', { id: 'r9:minuto', ya: true });
      hud?.limpiar(); hud?.decir('En 31.8 no transmite nadie. Por primera vez, la radio no espera nada de ti.\nEl reloj de la consola cambia: 03:18. La puerta del fondo se abre sola.', 6);
    };
    en({ pos: A(0.9, -72.6), radio: 2.2, prioridad: 1, activo: () => !est.decision, etiqueta: 'apagar la radio y callar', accion: () => { juego.radioApagada = true; return callar(); } });
    en({ pos: A(0, -77), radio: 2.2, prioridad: 2, activo: () => est.abierta && est.listo(), etiqueta: 'cruzar la puerta del fondo', accion: () => { irA('fiesta', 'pasillo'); return null; } });
  }

  function reiniciar() {
    est.decision = null; est.abierta = false; est.salas.clear(); est.cintaQuieta = false; pintarNucleo(); puertaFondo.visible = true;
    if (!col.includes(choquePuerta)) col.push(choquePuerta);
  }
  function objetivo(pj) {
    const z = pj.z - RO.z;
    if (est.abierta && est.listo && !est.listo()) return ['Abriste el cuaderno en la última hoja. Escríbele al que viene, o déjala en blanco.', null];
    if (est.abierta) return ['Cruza la puerta del fondo del núcleo (E). Después, corre.', A(0, -77)];
    if (z > -46) return ['Atraviesa la fábrica R9 hasta el núcleo, al fondo. Mira lo que quieras: aquí nada te persigue.', A(0, -44)];
    if (z > -61.4) return ['Los baños tapan el fondo. El 0317, el vacío, no tiene pared: entra en él y sigue.', A(7.2, -60.5)];
    if (z > -66) return ['Detrás de los baños, la puerta del núcleo, al centro.', A(0, -67)];
    return [est.conoce318 ? 'La radio pregunta. «Sí» (izquierda), callar (derecha)… o el número de las siete hojas en el dial.' : 'La radio pregunta. Contesta «sí» (izquierda) o quédate callado (derecha) frente a la consola.', A(0, -72.6)];
  }
  const llegadas = { r9: { entrada: { x: RO.x, z: RO.z + 4.2, rumbo: Math.PI } } };
  return { col, actualizar, registrar, reiniciar, objetivo, llegadas, grupo, depurar: est };
}
