// Los teléfonos (docs/GUION_RADIO.md, 30-11-2026): la radio es para todos; el teléfono es para él. Tres cabinas, tres
// llamadas de dos personas que intentan hablarle directamente:
//   · la plaza del baño: la mujer, apenas sales con la radio. El niño del Kumon, 94.3 y el pan. Si no contestas, no
//     despierta nada: vuelve a llamar una vez (01-12-2026; antes estaba en el pasaje, lejos del camino).
//   · junto al puente: el anterior (con un recuerdo). Le habla de la ficha y su número. En el vidrio está rayado 66.0.
//   · frente al portón: la mujer otra vez (con los tres recuerdos). No quiere que vaya.
// Al contestar, el juego se detiene: la voz habla y él elige entre dos frases o el silencio (1, 2, 3; o la cruceta y A).
// Los silencios se cuentan (juego.silencios). Si no contestas en 14 s, la llamada queda perdida (en el diario) y algo se
// despierta: la sombra sale a buscarte.
import * as THREE from 'three';
import { ps1Material } from './ps1.js';

const PLAZO = 14;
const LUGARES = [[4.6, 39.6], [9.0, -25.5], [-3.5, -53.2]];   // la plaza del baño, el puente, el portón

const LLAMADAS = [
  { quien: 'la mujer', suena: (j) => j.afuera && j.metaDicha, rayado: null, plazo: 25, sinCastigo: true, reintenta: true,
    abre: '«¿Aló? … ¿Eres tú? No digas nada. Respira, para saber que eres tú».',
    opciones: [
      ['«¿Quién habla?»', '«Ay, no me hagas esto. Otra vez no. Soy yo. … Bueno. No importa. Estás afuera, eso importa».'],
      ['«Sí, soy yo».', '«Ya. Ya está. Pensé que esta vez no ibas a contestar».'],
      ['(quedarte callado)', '«…Ahí estás. Te escucho respirar. Siempre respiras por la boca cuando tienes miedo».'],
    ],
    cierra: '«Escúchame: el niño sale del Kumon a las tres y cuarto. Anda tú, que a mí ya no me lo entregan.\nY pon la noventa y cuatro tres, la que oías de noche. Ahí hay alguien que sabe cómo volver. No le creas todo.\nTe guardé pan. Está duro ya, pero te lo guardé igual».\nCuelga.',
    anota: 94.3, piensa: 'Sabe cosas mías que yo no sé.\nQue respiro por la boca, por ejemplo. Que hay un niño.' },
  { quien: 'el anterior', suena: (j) => j.halladas >= 1, rayado: '66.0', pide: 71.3,   // quiere oír tu sombra antes de hablar
    abre: '«Cállate y escucha, que no tengo mucho rato. En el sanatorio hay una ficha con tu nombre. Léela. Abajo dice un número. Ese número es de ellos. Cuando lo sintonices, vas a saber lo que se siente que te miren».',
    opciones: [
      ['«¿Quién eres?»', '«El que llegó antes que tú al mismo muro».'],
      ['«¿Por qué me ayudas?»', '«Porque nadie me ayudó a mí. Y porque no me queda nada más que hacer con esta voz».'],
      ['(quedarte callado)', '«Bien. Aprende a callarte. Te va a servir al final».'],
    ],
    cierra: 'Cuelga sin despedirse.\nEn el vidrio de la cabina alguien rayó con una llave: 66.0.',
    piensa: 'Esa voz se parece a la mía cuando estoy cansado.' },
  { quien: 'la mujer', suena: (j) => j.halladas >= 3, rayado: null,
    abre: '«No vayas. Te lo pido. No vayas a esa fábrica».',
    opciones: [
      ['«Tengo que saber qué soy».', '«Eres el que contesta cuando llamo. Con eso me basta. ¿Por qué a ti no?»'],
      ['«Ya no sé si eres real».', '«…Yo tampoco sé si tú eres real. Y te llamo igual. Todas las noches. Eso es lo real».'],
      ['(quedarte callado)', '«Ya. Entonces vas a ir. Siempre vas».'],
    ],
    cierra: '«Me dijeron que no eres él. Que eres otro, igual. … Si vuelves, te abro igual. Aunque no seas tú».\nCuelga.',
    piensa: 'Quiero creerle. Quiero que exista una cocina con dos platos\ny alguien que me espere ahí, aunque esté equivocada.' },
];

export function crearTelefonos({ escena, ciudad, siniestro, audio, hud, interaccion, plano, estadoJuego, leerJuego, emisoras }) {
  const vidrio = ps1Material(new THREE.MeshLambertMaterial({ color: 0x4a1210, transparent: true, opacity: 0.85 }));
  const negro = ps1Material(new THREE.MeshLambertMaterial({ color: 0x111111 }));
  let conciencia = null, alTerminar = null;   // alTerminar(k, 'contestada' | 'perdida'): historia.js

  // ---------------- la llamada: un panel con lo que dice y tres respuestas (navegable con el mando: .panel-final)
  const panel = document.createElement('div'); panel.id = 'llamada'; panel.className = 'panel-final'; panel.hidden = true;
  document.getElementById('marco')?.append(panel);
  let enCurso = null, abiertaEn = 0;
  function abrirLlamada(c, antes = '') {
    const L = LLAMADAS[c.k], juego = leerJuego();
    juego.enLlamada = true; enCurso = c; abiertaEn = performance.now(); document.getElementById('objetivo')?.classList.add('oculto');
    panel.innerHTML = `<p class="ll-quien">TELÉFONO · ${L.quien.toUpperCase()}</p><p class="ll-dice">${antes}${L.abre}</p>` +
      L.opciones.map(([t], i) => `<button type="button" data-i="${i}">${i + 1}. ${t}</button>`).join('')
      + '<p class="ll-ayuda">1 · 2 · 3, o ↑ ↓ y Enter · mando: cruceta y A</p>';
    panel.hidden = false;
    setTimeout(() => panel.querySelector('button')?.focus(), 30);
  }
  function responder(i) {
    if (!enCurso) return;
    const c = enCurso, L = LLAMADAS[c.k], juego = leerJuego();
    const [, respuesta] = L.opciones[i];
    if (i === 2) juego.silencios = (juego.silencios || 0) + 1;
    (juego.respuestas ||= []).push(`${c.k}:${i}`);
    panel.hidden = true; juego.enLlamada = false; enCurso = null;
    audio.golpe(0.3);
    hud.limpiar(); hud.decir(`${respuesta}\n${L.cierra}`, 6);
    if (L.anota) emisoras?.anotar(L.anota, 'teléfono');
    if (L.piensa) setTimeout(() => conciencia?.pensar(L.piensa, { id: 'tel:' + c.k, ya: true }), 7000);
    alTerminar?.(c.k, 'contestada');
  }
  panel.addEventListener('click', (e) => { const i = e.target.dataset?.i; if (i != null) responder(+i); });
  addEventListener('keydown', (e) => {
    if (!enCurso || e.repeat) return;
    if (['Digit1', 'Digit2', 'Digit3'].includes(e.code)) { responder(+e.code.slice(-1) - 1); return; }
    const botones = [...panel.querySelectorAll('button')], i = botones.indexOf(document.activeElement);
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); botones[(i - 1 + botones.length) % botones.length]?.focus(); }
    if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); botones[(i + 1) % botones.length]?.focus(); }
    // Enter / E / Espacio: la marcada. La tecla con que se contestó no cuenta (300 ms)
    if (['Enter', 'KeyE', 'Space'].includes(e.code)) { e.preventDefault(); if (performance.now() - abiertaEn > 300) responder(i >= 0 ? i : 0); }
  });

  const cabinas = LUGARES.map(([x, z], k) => {
    const g = new THREE.Group();
    const marco = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.3, 1.0), vidrio);
    marco.position.y = 1.15;
    const fono = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.45, 0.12), negro);
    fono.position.set(0, 1.4, 0.45);
    const foco = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.1, 0.3), new THREE.MeshBasicMaterial({ color: 0x331010, fog: false }));
    foco.position.y = 2.36;
    g.add(marco, fono, foco);
    g.position.set(x, 0.14, z);
    g.rotation.y = Math.abs(x) > Math.abs(z) ? (x > 0 ? Math.PI / 2 : -Math.PI / 2) : (z > 0 ? 0 : Math.PI);
    escena.add(g);
    ciudad.colisiones.push({ x0: x - 0.5, x1: x + 0.5, z0: z - 0.5, z1: z + 0.5 });
    plano.agregarLugar({ zona: 'ciudad', pos: { x, z }, nota: 'teléfono', dx: 0, dy: -16 });
    const c = { pos: g.position, foco, estado: 'espera', plazo: 0, timbre: 0, k };
    interaccion.agregar({
      zona: 'ciudad', pos: g.position, radio: 2.6,
      etiqueta: () => (c.estado === 'suena' ? 'contestar el teléfono' : c.estado === 'pide' ? 'levantar el auricular (con la radio en 71.3)' : 'levantar el auricular'),
      accion: () => {
        const L = LLAMADAS[k];
        const j = leerJuego(), oye = L.pide && !j.radioApagada && Math.abs(j.dial - L.pide) <= 0.35;
        if (c.estado === 'suena' && L.pide && !oye) {   // primero quiere oír la radio en el número de tu sombra
          c.estado = 'pide'; audio.golpe(0.4);
          return '«¿Aló? … No digas nada todavía. Pon la radio en el número de tu sombra y vuelve a levantar el auricular. Quiero oír si ya habló».\nCuelga. (Radio en 71.3, y vuelve a levantar el auricular.)';
        }
        if (c.estado === 'pide') {
          if (!oye) return 'Sólo el tono.\nMuy lejos, su voz: «el número de tu sombra».';
          c.estado = 'contestado'; audio.golpe(0.5); abrirLlamada(c, '«Ahí está. Así suena cuando ya habló: nada. Bien».\n'); return null;
        }
        if (c.estado === 'suena') { c.estado = 'contestado'; audio.golpe(0.5); abrirLlamada(c, L.pide ? '«Ya la tienes puesta. Bien».\n' : ''); return null; }
        if (c.estado === 'perdido') return `Tono de ocupado.\nLlamó ${L.quien}. No alcanzaste.` + (L.rayado ? `\nEn el vidrio, rayado: ${L.rayado}.` : '');
        return 'Sólo se oye la estática.\nY alguien que respira igual que tú.' + (L.rayado && c.estado === 'contestado' ? `\nEn el vidrio, rayado: ${L.rayado}.` : '');
      },
    });
    return c;
  });

  function actualizar(dt, t, jugador) {
    const juego = leerJuego();
    for (const c of cabinas) {
      const d = Math.hypot(c.pos.x - jugador.pos.x, c.pos.z - jugador.pos.z);
      if (c.estado === 'perdido' && c.vuelveEn > 0 && (c.vuelveEn -= dt) <= 0) c.estado = 'espera';   // la mujer vuelve a llamar (una vez)
      if (c.estado === 'espera' && LLAMADAS[c.k].suena(juego) && d < 20) { c.estado = 'suena'; c.plazo = LLAMADAS[c.k].plazo ?? PLAZO; c.timbre = 0; }
      if (c.estado !== 'suena') { c.foco.material.color.setHex(0x331010); continue; }
      c.plazo -= dt;
      c.timbre -= dt;
      c.foco.material.color.setHex(Math.sin(t * 12) > 0 ? 0xff3020 : 0x331010);
      if (c.timbre <= 0) { audio.timbre(Math.min(d, 12)); c.timbre = 2.2; }
      if (c.plazo <= 0) {
        c.estado = 'perdido';
        (juego.perdidas ||= []).push(LLAMADAS[c.k].quien); alTerminar?.(c.k, 'perdida');
        const L = LLAMADAS[c.k];
        if (L.reintenta && !c.reintentado) { c.reintentado = true; c.vuelveEn = 40; }
        if (L.sinCastigo) { hud.limpiar(); hud.decir(`El teléfono dejó de sonar. Llamaba ${L.quien}.\nVa a volver a llamar. Siempre vuelve a llamar.`, 4); continue; }
        const s = siniestro.sombra;
        if (!s.activa) { s.forzar = true; s.espera = 0; }
        estadoJuego.susto(0.6);
        hud.limpiar();
        hud.decir(`El teléfono dejó de sonar. Llamaba ${LLAMADAS[c.k].quien}.\nAlgo se despertó. Viene por ti. (La linterna la frena)`, 4);
      }
    }
  }

  function sonando() {
    const c = cabinas.find((x) => x.estado === 'suena');
    return c ? { pos: c.pos, quedan: Math.ceil(c.plazo) } : null;
  }
  function reiniciar() { for (const c of cabinas) { c.estado = 'espera'; c.reintentado = false; c.vuelveEn = 0; } panel.hidden = true; enCurso = null; const j = leerJuego(); if (j) j.enLlamada = false; }

  return { actualizar, sonando, reiniciar, responder, conectar: (o) => { conciencia = o.conciencia ?? conciencia; alTerminar = o.alTerminar ?? alTerminar; }, get enLlamada() { return !!enCurso; }, depurar: { cabinas, LLAMADAS } };
}
