// Los teléfonos (docs/GUION_RADIO.md, 30-11-2026): la radio es para todos; el teléfono es para él.
// Desde el 01-12-2026 (pedido del propietario: «que suene menos, más misterioso, y cabinas a las que hay que entrar»):
//   · Dos cabinas, tres llamadas de dos personas que intentan hablarle directamente:
//       – la plaza del baño: la mujer, apenas sales con la radio. El niño del Kumon, 94.3 y el pan. Si no contestas, no
//         despierta nada: vuelve a llamar una vez.
//       – junto al puente: el anterior (con un recuerdo): la ficha y su número; en el vidrio del fondo, rayado, 66.0.
//         Antes de hablar quiere oír tu sombra: si la radio no está en 71.3, la pide y espera (estado 'pide').
//         Y la mujer otra vez (con los tres recuerdos): no quiere que vaya. Antes llamaba a una tercera cabina frente
//         al portón; ahora se oye sonar desde el otro lado del canal y hay que decidir si volver.
//   · A la cabina se entra: tres paredes de vidrio, una puerta que cede y el aparato al fondo. Sólo adentro se contesta.
//     Adentro la lluvia suena sobre el techo y la luz se prende: se te ve desde lejos.
//   · Suenan menos: un timbre cada 4,5 s (antes cada 2,2), sin cuenta en pantalla, y cada llamada una sola vez por noche
//     (si te atrapan, las contestadas no vuelven a sonar). La cabina que suena tiene la luz prendida.
//   · Llamada perdida: la luz queda parpadeando lento. Al levantar el auricular hay un mensaje grabado (una vez).
//     Como antes, perder la del anterior o la última de la mujer despierta a la sombra.
//   · Lo que contestaste cambia cómo empieza la llamada siguiente (saludo), y los silencios se cuentan
//     (juego.silencios): con dos silencios, la mujer lo dice en la última. Estas frases no tienen voz grabada todavía:
//     salen sólo como texto.
// Al contestar, el juego se detiene: la voz habla y él elige entre dos frases o el silencio (1, 2, 3; o la cruceta y A).
import * as THREE from 'three';
import { crearLote } from './lote.js';

const PAUSA = 4.5;   // segundos entre un timbre y el siguiente
// dónde están y hacia dónde mira la puerta (ry = 0: hacia +z, el sur)
const LUGARES = [
  { x: 4.6, z: 39.6, ry: -Math.PI / 2 },   // la plaza del baño: la puerta mira hacia el baño
  { x: 7.7, z: -25.5, ry: 0 },             // junto al puente: se entra desde el sur; el vidrio del fondo da al canal
];

export const LLAMADAS = [
  { quien: 'la mujer', cabina: 0, oye: 22, suena: (j) => j.afuera && j.metaDicha, rayado: null, plazo: 36, sinCastigo: true, reintenta: true,
    abre: '«¿Aló? … ¿Eres tú? No digas nada. Respira, para saber que eres tú».',
    opciones: [
      ['«¿Quién habla?»', '«Ay, no me hagas esto. Otra vez no. Soy yo. … Bueno. No importa. Estás afuera, eso importa».'],
      ['«Sí, soy yo».', '«Ya. Ya está. Pensé que esta vez no ibas a contestar».'],
      ['(quedarte callado)', '«…Ahí estás. Te escucho respirar. Siempre respiras por la boca cuando tienes miedo».'],
    ],
    cierra: '«Escúchame: el niño sale del Kumon a las tres y cuarto. Anda tú, que a mí ya no me lo entregan.\nY pon la noventa y cuatro tres, la que oías de noche. Ahí hay alguien que sabe cómo volver. No le creas todo.\nTe guardé pan. Está duro ya, pero te lo guardé igual».\nCuelga.',
    grabado: 'Quedó un mensaje grabado. Una mujer:\n«…No contestaste. Bueno. El niño sale del Kumon a las tres y cuarto: anda tú.\nPon la noventa y cuatro tres, la que oías de noche. Te guardé pan».',
    anota: 94.3, piensa: 'Sabe cosas mías que yo no sé.\nQue respiro por la boca, por ejemplo. Que hay un niño.' },
  { quien: 'el anterior', cabina: 1, oye: 22, suena: (j) => j.halladas >= 1, rayado: '66.0', pide: 71.3, plazo: 30,   // pide: quiere oír tu sombra antes de hablar
    saludo: { 0: '«A ella le preguntaste quién hablaba. Yo también. No se lo preguntes más».', 1: '«A ella le dijiste que eras tú. Todos se lo decimos».',
      2: '«A ella no le dijiste nada. Bien».', perdida: '«A ella no le contestaste. A mí sí. Algo es algo».' },
    abre: '«Cállate y escucha, que no tengo mucho rato. En el sanatorio hay una ficha con tu nombre. Léela. Abajo dice un número. Ese número es de ellos. Cuando lo sintonices, vas a saber lo que se siente que te miren».',
    opciones: [
      ['«¿Quién eres?»', '«El que llegó antes que tú al mismo muro».'],
      ['«¿Por qué me ayudas?»', '«Porque nadie me ayudó a mí. Y porque no me queda nada más que hacer con esta voz».'],
      ['(quedarte callado)', '«Bien. Aprende a callarte. Te va a servir al final».'],
    ],
    cierra: 'Cuelga sin despedirse.\nEn el vidrio de la cabina alguien rayó con una llave: 66.0.',
    grabado: 'Quedó un mensaje grabado. Una voz apurada, parecida a la tuya:\n«No contestaste. Yo tampoco, la primera vez. En el sanatorio hay una ficha con tu nombre. Léela. El número de abajo es de ellos».\nSe corta.',
    piensa: 'Esa voz se parece a la mía cuando estoy cansado.' },
  { quien: 'la mujer', cabina: 1, oye: 30, suena: (j) => j.halladas >= 3, rayado: null, plazo: 34,
    saludo: { 0: '«Esta vez no me preguntes quién habla».', 1: '«Me dijiste que eras tú. Te creí».',
      2: '«Respira, como la otra vez. Con eso me basta».', perdida: '«La otra vez no contestaste. Llamé igual».' },
    abre: '«No vayas. Te lo pido. No vayas a esa fábrica».',
    opciones: [
      ['«Tengo que saber qué soy».', '«Eres el que contesta cuando llamo. Con eso me basta. ¿Por qué a ti no?»'],
      ['«Ya no sé si eres real».', '«…Yo tampoco sé si tú eres real. Y te llamo igual. Todas las noches. Eso es lo real».'],
      ['(quedarte callado)', '«Ya. Entonces vas a ir. Siempre vas».'],
    ],
    // con dos silencios antes (no le dijo una palabra en toda la noche), el tercero se lo dice
    callado: '«Nunca me dijiste nada. Ni una palabra. … Ya. Anda. Siempre vas».',
    cierra: '«Me dijeron que no eres él. Que eres otro, igual. … Si vuelves, te abro igual. Aunque no seas tú».\nCuelga.',
    grabado: 'Quedó un mensaje grabado. Ella:\n«No vayas. … Ya. Si estás oyendo esto es que vas a ir igual. Siempre vas.\nSi vuelves, te abro igual. Aunque no seas tú».',
    piensa: 'Quiero creerle. Quiero que exista una cocina con dos platos\ny alguien que me espere ahí, aunque esté equivocada.' },
];

// Cómo empieza la llamada k según lo que pasó en la primera (hechas[0]: 0, 1 o 2 = la respuesta; 'perdida' o 'grabada').
export function saludo(k, hechas) {
  const s = LLAMADAS[k]?.saludo, antes = hechas[0];
  if (!s || antes == null) return '';
  return s[antes === 'grabada' ? 'perdida' : antes] || '';
}
// Lo que contesta a la opción i de la llamada k (los silencios anteriores cuentan en la última).
export function respuestaA(k, i, silencios = 0) {
  const L = LLAMADAS[k];
  return i === 2 && L.callado && silencios >= 2 ? L.callado : L.opciones[i][1];
}

// el 66.0 rayado con una llave en el vidrio (una textura de 128 × 64 hecha aquí mismo)
function rayado(texto) {
  const c = document.createElement('canvas'); c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  g.strokeStyle = 'rgba(226,232,224,.9)'; g.lineWidth = 2; g.lineCap = 'round'; g.font = 'bold 40px monospace'; g.textAlign = 'center';
  for (let k = 0; k < 3; k++) g.strokeText(texto, 64 + (k - 1) * 1.6, 46 + (k % 2) * 1.5);   // varias pasadas, como quien repasa el surco
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function crearTelefonos({ escena, ciudad, siniestro, audio, hud, interaccion, plano, estadoJuego, leerJuego, emisoras }) {
  const metal = new THREE.MeshLambertMaterial({ vertexColors: true });   // un solo material para toda la chapa
  const ROJO = 0x5a1814, OSCURO = 0x1a1614, NEGRO = 0x0c0c0c;
  let conciencia = null, alTerminar = null;   // alTerminar(k, 'contestada' | 'perdida' | 'grabada'): historia.js

  // cada llamada: 'espera' → 'suena' (→ 'pide') → 'contestado' | 'perdido' (→ 'grabado' al oír el mensaje)
  const est = LLAMADAS.map(() => ({ estado: 'espera', plazo: 0, timbre: 0, reintentado: false, vuelveEn: 0 }));
  const hechas = {};   // k → 0, 1, 2 (lo que contestó), 'perdida' o 'grabada'

  // ---------------- la llamada: un panel con lo que dice y tres respuestas (navegable con el mando: .panel-final)
  const panel = document.createElement('div'); panel.id = 'llamada'; panel.className = 'panel-final'; panel.hidden = true;
  document.getElementById('marco')?.append(panel);
  let enCurso = null, abiertaEn = 0;
  function abrirLlamada(k, extra = '') {   // extra: lo que dice si antes pidió oír la radio en 71.3
    const L = LLAMADAS[k], juego = leerJuego();
    juego.enLlamada = true; enCurso = k; abiertaEn = performance.now(); document.getElementById('objetivo')?.classList.add('oculto');
    const antes = saludo(k, hechas);
    panel.innerHTML = `<p class="ll-quien">TELÉFONO · ${L.quien.toUpperCase()}</p><p class="ll-dice">${extra}${antes ? antes + '\n' : ''}${L.abre}</p>` +
      L.opciones.map(([t], i) => `<button type="button" data-i="${i}">${i + 1}. ${t}</button>`).join('')
      + '<p class="ll-ayuda">1 · 2 · 3, o ↑ ↓ y Enter · mando: cruceta y A</p>';
    panel.hidden = false;
    setTimeout(() => panel.querySelector('button')?.focus(), 30);
  }
  function responder(i) {
    if (enCurso == null) return;
    const k = enCurso, L = LLAMADAS[k], juego = leerJuego();
    const respuesta = respuestaA(k, i, juego.silencios || 0);
    if (i === 2) juego.silencios = (juego.silencios || 0) + 1;
    (juego.respuestas ||= []).push(`${k}:${i}`); hechas[k] = i;
    panel.hidden = true; juego.enLlamada = false; enCurso = null;
    audio.golpe(0.3);
    hud.limpiar(); hud.decir(`${respuesta}\n${L.cierra}`, 6);
    if (L.anota) emisoras?.anotar(L.anota, 'teléfono');
    if (L.piensa) setTimeout(() => conciencia?.pensar(L.piensa, { id: 'tel:' + k, ya: true }), 7000);
    alTerminar?.(k, 'contestada');
  }
  panel.addEventListener('click', (e) => { const i = e.target.dataset?.i; if (i != null) responder(+i); });
  addEventListener('keydown', (e) => {
    if (enCurso == null || e.repeat) return;
    if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) { responder(+e.code.slice(-1) - 1); return; }
    const botones = [...panel.querySelectorAll('button')], i = botones.indexOf(document.activeElement);
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); botones[(i - 1 + botones.length) % botones.length]?.focus(); }
    if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); botones[(i + 1) % botones.length]?.focus(); }
    // Enter / E / Espacio: la marcada. La tecla con que se contestó no cuenta (300 ms)
    if (['Enter', 'KeyE', 'Space'].includes(e.code)) { e.preventDefault(); if (performance.now() - abiertaEn > 300) responder(i >= 0 ? i : 0); }
  });

  // ---------------- la cabina: 1,4 × 1,4 m, tres paredes de vidrio sobre un zócalo de chapa, techo y puerta
  const M = 0.66;   // del centro al eje de las paredes
  const cabinas = LUGARES.map((lugar, n) => {
    const g = new THREE.Group();
    g.position.set(lugar.x, 0.14, lugar.z); g.rotation.y = lugar.ry;
    const cos = Math.cos(lugar.ry), sin = Math.sin(lugar.ry);
    const aMundo = (x, z) => ({ x: lugar.x + x * cos + z * sin, z: lugar.z - x * sin + z * cos });
    const aLocal = (p) => { const dx = p.x - lugar.x, dz = p.z - lugar.z; return { x: dx * cos - dz * sin, z: dx * sin + dz * cos }; };

    const vidrio = new THREE.MeshBasicMaterial({ color: 0x2c3a38, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide });
    const lote = crearLote();
    lote.caja(metal, 1.4, 0.05, 1.4, 0, 0.025, 0, { color: OSCURO });                                   // piso
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) lote.caja(metal, 0.08, 2.3, 0.08, sx * M, 1.15, sz * M, { color: ROJO });   // postes
    lote.caja(metal, 1.24, 0.82, 0.05, 0, 0.46, -M, { color: ROJO });                                   // zócalo del fondo
    lote.caja(metal, 1.4, 0.1, 0.08, 0, 2.25, -M, { color: ROJO }); lote.caja(metal, 1.4, 0.1, 0.08, 0, 2.25, M, { color: ROJO });
    for (const s of [-1, 1]) {
      lote.caja(metal, 0.05, 0.82, 1.24, s * M, 0.46, 0, { color: ROJO });                              // zócalos de los lados
      lote.caja(metal, 0.08, 0.1, 1.4, s * M, 2.25, 0, { color: ROJO });
    }
    lote.caja(metal, 1.52, 0.12, 1.52, 0, 2.36, 0, { color: 0x3a100d });                                // techo
    lote.caja(metal, 0.34, 0.5, 0.14, 0.12, 1.36, -0.56, { color: OSCURO });                            // el aparato
    lote.caja(metal, 0.07, 0.26, 0.07, -0.02, 1.42, -0.47, { color: NEGRO });                           // el auricular, colgado
    lote.caja(metal, 0.5, 0.04, 0.22, 0.1, 1.02, -0.53, { color: OSCURO });                             // la repisa
    lote.caja(vidrio, 1.24, 1.33, 0.02, 0, 1.535, -M);                                                  // vidrios: fondo y lados
    for (const s of [-1, 1]) lote.caja(vidrio, 0.02, 1.33, 1.24, s * M, 1.535, 0);
    lote.construir(g);

    // la puerta: gira desde el poste izquierdo; cede cuando te acercas y se junta cuando estás al fondo
    const puerta = new THREE.Group(); puerta.position.set(-M + 0.02, 0, M);
    const hoja = crearLote();
    hoja.caja(metal, 1.22, 0.82, 0.04, 0.63, 0.46, 0, { color: ROJO });
    hoja.caja(metal, 1.22, 0.07, 0.04, 0.63, 2.17, 0, { color: ROJO });
    hoja.caja(metal, 0.06, 1.3, 0.04, 1.21, 1.52, 0, { color: ROJO });
    hoja.caja(vidrio, 1.14, 1.3, 0.02, 0.6, 1.52, 0);
    hoja.construir(puerta); puerta.rotation.y = -0.5; g.add(puerta);

    // la luz del techo (no ilumina de verdad: es un tubo que brilla solo y tiñe los vidrios)
    const tubo = new THREE.MeshBasicMaterial({ color: 0x0f0d0b, fog: false });
    const luz = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.03, 0.8), tubo); luz.position.y = 2.285; g.add(luz);

    // el número rayado en el vidrio del fondo (se lee desde adentro)
    let marca = null;
    const conRayado = LLAMADAS.find((L) => L.cabina === n && L.rayado);
    if (conRayado && typeof document !== 'undefined') {
      marca = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.22), new THREE.MeshBasicMaterial({ map: rayado(conRayado.rayado), transparent: true, depthWrite: false }));
      marca.position.set(-0.3, 1.62, -M + 0.02); marca.visible = false; g.add(marca);
    }
    escena.add(g);

    // choques: fondo y lados (más gruesos hacia afuera, para que corriendo no se atraviesen); la cámara pasa (bajo)
    for (const [x0, x1, z0, z1] of [[-0.7, 0.7, -0.9, -0.63], [-0.9, -0.63, -0.7, 0.7], [0.63, 0.9, -0.7, 0.7]]) {
      const a = aMundo(x0, z0), b = aMundo(x1, z1);
      ciudad.colisiones.push({ x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), bajo: true });
    }
    plano.agregarLugar({ zona: 'ciudad', pos: { x: lugar.x, z: lugar.z }, nota: 'teléfono', dx: 0, dy: -16 });

    const fono = aMundo(0.1, -0.5);
    const c = {
      n, pos: g.position, fono, pie: aMundo(0, -0.15), afuera: aMundo(0, 3.2), puerta, tubo, vidrio, marca, dentro: false, aLocal,   // pie y afuera: dónde pararse (pruebas)
      llamadas: LLAMADAS.map((L, k) => k).filter((k) => LLAMADAS[k].cabina === n),
      // para las herramientas de prueba (capturas.mjs): c.estado = 'contestado' calla la cabina
      get estado() { const k = this.llamadas.find((q) => est[q].estado === 'suena'); return k != null ? 'suena' : est[this.llamadas[0]].estado; },
      set estado(v) { for (const k of this.llamadas) est[k].estado = v; },
    };
    const sonandoAqui = () => c.llamadas.find((k) => est[k].estado === 'suena');
    const perdidaAqui = () => c.llamadas.find((k) => est[k].estado === 'perdido');
    const pidiendoAqui = () => c.llamadas.find((k) => est[k].estado === 'pide');   // el anterior espera oír 71.3
    interaccion.agregar({
      zona: 'ciudad', pos: fono, radio: 1.2, prioridad: 1,
      activo: () => c.dentro,
      etiqueta: () => (sonandoAqui() != null ? 'contestar el teléfono' : pidiendoAqui() != null ? 'levantar el auricular (con la radio en 71.3)'
        : perdidaAqui() != null ? 'oír el mensaje grabado' : 'levantar el auricular'),
      accion: () => {
        const j = leerJuego(), oye = (q) => !j.radioApagada && Math.abs(j.dial - LLAMADAS[q].pide) <= 0.35;
        const k = sonandoAqui();
        if (k != null) {
          const L = LLAMADAS[k];
          if (L.pide && !oye(k)) {   // primero quiere oír la radio en el número de tu sombra (no se pierde: espera)
            est[k].estado = 'pide'; audio.golpe(0.4);
            return '«¿Aló? … No digas nada todavía. Pon la radio en el número de tu sombra y vuelve a levantar el auricular. Quiero oír si ya habló».\nCuelga. (Radio en 71.3, y vuelve a levantar el auricular.)';
          }
          est[k].estado = 'contestado'; audio.golpe(0.5); abrirLlamada(k, L.pide ? '«Ya la tienes puesta. Bien».\n' : ''); return null;
        }
        const q = pidiendoAqui();
        if (q != null) {
          if (!oye(q)) return 'Sólo el tono.\nMuy lejos, su voz: «el número de tu sombra».';
          est[q].estado = 'contestado'; audio.golpe(0.5); abrirLlamada(q, '«Ahí está. Así suena cuando ya habló: nada. Bien».\n'); return null;
        }
        const p = perdidaAqui();
        if (p != null) {
          const L = LLAMADAS[p];
          est[p].estado = 'grabado'; est[p].vuelveEn = 0; hechas[p] = 'grabada';
          if (L.anota) emisoras?.anotar(L.anota, 'teléfono');
          alTerminar?.(p, 'grabada');
          return L.grabado + (L.rayado ? `\nEn el vidrio, rayado con una llave: ${L.rayado}.` : '');
        }
        const visto = c.marca?.visible ? `\nEn el vidrio, rayado con una llave: ${conRayado.rayado}.` : '';
        return 'Sólo se oye la estática.\nY alguien que respira igual que tú.' + visto;
      },
    });
    return c;
  });

  let adentro = false;   // ¿está el jugador dentro de alguna cabina? (para el sonido)
  function actualizar(dt, t, jugador) {
    const juego = leerJuego();
    // las llamadas
    for (let k = 0; k < LLAMADAS.length; k++) {
      const L = LLAMADAS[k], e = est[k], c = cabinas[L.cabina];
      const d = Math.hypot(c.pos.x - jugador.pos.x, c.pos.z - jugador.pos.z);
      if (e.estado === 'perdido' && e.vuelveEn > 0 && (e.vuelveEn -= dt) <= 0) e.estado = 'espera';   // la mujer vuelve a llamar (una vez)
      const otraSuena = c.llamadas.some((q) => q !== k && est[q].estado === 'suena');
      if (e.estado === 'espera' && !otraSuena && L.suena(juego) && d < L.oye) { e.estado = 'suena'; e.plazo = L.plazo; e.timbre = 0.6; }
      if (e.estado !== 'suena') continue;
      e.plazo -= dt; e.timbre -= dt;
      if (e.timbre <= 0) { audio.timbre(d); e.timbre = PAUSA; }
      if (e.plazo <= 0) {
        e.estado = 'perdido'; hechas[k] = 'perdida';
        (juego.perdidas ||= []).push(L.quien); alTerminar?.(k, 'perdida');
        if (L.reintenta && !e.reintentado) { e.reintentado = true; e.vuelveEn = 90; }
        hud.limpiar();
        if (L.sinCastigo) { hud.decir('El teléfono dejó de sonar.\nLa luz de la cabina quedó parpadeando.', 4); continue; }
        const s = siniestro.sombra;
        if (!s.activa) { s.forzar = true; s.espera = 0; }
        estadoJuego.susto(0.6);
        hud.decir('El teléfono dejó de sonar.\nAlgo más lo estaba escuchando.', 4);
      }
    }
    // las cabinas: la puerta, la luz y el vidrio
    let alguna = false;
    for (const c of cabinas) {
      const p = c.aLocal(jugador.pos);
      const lejos = Math.abs(p.x) > 14 || Math.abs(p.z) > 14;
      c.dentro = juego.zona === 'ciudad' && Math.abs(p.x) < 0.62 && p.z > -0.64 && p.z < 0.62;
      alguna ||= c.dentro;
      // mientras el anterior espera oír 71.3, la luz sigue prendida (no suena ni se pierde)
      const suena = c.llamadas.some((k) => est[k].estado === 'suena' || est[k].estado === 'pide'), perdida = c.llamadas.some((k) => est[k].estado === 'perdido');
      // la luz: prendida (con un tiritón) si suena o si hay alguien adentro; parpadeo lento si quedó un mensaje
      const tirita = Math.sin(t * 31) * Math.sin(t * 7.3) > 0.82 ? 0.35 : 1;
      const nivel = suena || c.dentro ? tirita : perdida ? (Math.sin(t * 1.6) > 0.55 ? 0.7 : 0) : 0;
      c.tubo.color.setRGB(0.06 + 0.94 * nivel, 0.05 + 0.82 * nivel, 0.04 + 0.6 * nivel);
      // con la luz prendida el vidrio se aclara y se tiñe apenas (son cuatro capas: más opaco tapa al que está adentro)
      c.vidrio.color.setRGB(0.17 + 0.38 * nivel, 0.23 + 0.24 * nivel, 0.22 + 0.06 * nivel);
      c.vidrio.opacity = 0.2 - 0.09 * nivel;
      if (c.marca) c.marca.visible = (juego.halladas || 0) >= 1;
      if (lejos) continue;
      // la puerta: casi cerrada si estás al fondo; abierta si vienes entrando o saliendo; entornada si no hay nadie cerca
      const cerca = p.z > 0 && p.z < 2.6 && Math.abs(p.x) < 1.6;
      const meta = c.dentro && p.z < 0.12 ? -0.06 : cerca || c.dentro ? -1.75 : -0.5;
      c.puerta.rotation.y += (meta - c.puerta.rotation.y) * Math.min(1, dt * 7);
    }
    if (alguna !== adentro) { adentro = alguna; audio.cabina?.(adentro); }
  }

  // la que suena ahora (para el objetivo y el minimapa)
  function sonando() {
    const k = est.findIndex((e) => e.estado === 'suena');
    if (k < 0) return null;
    const c = cabinas[LLAMADAS[k].cabina];
    return { pos: c.pos, quedan: Math.ceil(est[k].plazo), dentro: c.dentro };
  }
  // Si te atraparon, las llamadas que ya oíste no vuelven a sonar (el cuaderno tampoco se destacha). Noche nueva: todo.
  function reiniciar() {
    const j = leerJuego(), captura = j?.motivo === 'captura';
    est.forEach((e, k) => {
      const oida = e.estado === 'contestado' || e.estado === 'grabado';
      if (!(captura && oida)) { e.estado = 'espera'; if (!captura) delete hechas[k]; }
      e.reintentado = false; e.vuelveEn = 0;
    });
    if (j && !captura) { j.silencios = 0; j.respuestas = []; }
    panel.hidden = true; enCurso = null; if (j) j.enLlamada = false;
    if (adentro) { adentro = false; audio.cabina?.(false); }
  }

  return { actualizar, sonando, reiniciar, responder, conectar: (o) => { conciencia = o.conciencia ?? conciencia; alTerminar = o.alTerminar ?? alTerminar; },
    get enLlamada() { return enCurso != null; }, depurar: { cabinas, LLAMADAS, est, hechas } };
}
