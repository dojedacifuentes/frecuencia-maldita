// «Alguien te esperaba» (historia, fase 4, 29-11-2026): la misión optativa de Llolleo y los interiores con sentido.
// Siete pistas repartidas por los barrios que ya existen; ninguna es obligatoria. Cada una deja un pensamiento y una
// «inconsistencia» en el registro del plano. Con tres o más, cambia la cena del departamento y el protagonista arma una
// idea (sin que nada lo confirme). Además, los textos de los interiores (departamento, cine, capilla, feria, metro,
// nichos, columpio) se reescriben según el capítulo, sin tocar sus condiciones. Ver docs/STORY_BIBLE.md.
import * as THREE from 'three';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

export function crearAlguien({ escena, ciudad, jugador, hud, audio, juego, interaccion, conciencia, plano, director, voces }) {
  const grupo = new THREE.Group(); grupo.name = 'alguien te esperaba'; escena.add(grupo);
  const halladas = new Map();   // id → texto de la inconsistencia
  const inconsistencias = [];
  const anotar = (id, texto) => { if (halladas.has(id)) return; halladas.set(id, texto); inconsistencias.push(texto); };
  const choque = (x, z, w, d) => ciudad.colisiones.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const caja = (w, h, d, color, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.rotation.y = ry; grupo.add(m); return m; };
  const capitulo = () => conciencia.capitulo();
  const agregar = (c) => interaccion.agregar({ zona: 'ciudad', radio: 2.4, ...c });

  // ---------------------------------------------------------------- 1 · Plaza La Estrella: el teléfono
  const tel = { x: -79, z: 20, suena: false, contesto: false, t: 0 };
  caja(0.9, 2.3, 0.9, 0x3a4a42, tel.x, 1.15, tel.z); caja(0.3, 0.4, 0.12, 0x151515, tel.x, 1.5, tel.z + 0.5);
  choque(tel.x, tel.z, 1, 1);
  agregar({ pos: { x: tel.x, z: tel.z + 1.3 }, etiqueta: () => (tel.suena ? 'contestar el teléfono' : 'levantar el auricular'), prioridad: 1,
    accion: () => {
      if (!tel.contesto && capitulo() >= 2) {
        tel.contesto = true; tel.suena = false; audio.susurro?.(1.4);
        anotar('tel', 'Una llamada en Plaza La Estrella: «Te esperamos. No tardes esta vez». Una cena que nunca ocurrió.');
        conciencia.pensar('Conozco esa voz. No sé de quién es.\nSé que la quise.', { id: 'alg:tel', ya: true });
        voces?.decir('telefono:estrella', { forzar: true });
        return 'Una voz de mujer, cerca, como en la misma pieza:\n«Te esperamos. No tardes esta vez. Puse dos platos».\nCuelga antes de que digas algo.';
      }
      return tel.contesto ? 'Tono de ocupado. Siempre ocupado.' : 'Silencio. Un silencio con alguien adentro.';
    } });

  // ---------------------------------------------------------------- 2 · Los Aromos: el cartel de búsqueda
  const cartel = { x: -70, z: 38.2, vistas: 0 };
  caja(0.1, 2.4, 0.1, 0x4a4a44, cartel.x - 0.55, 1.2, cartel.z); caja(0.1, 2.4, 0.1, 0x4a4a44, cartel.x + 0.55, 1.2, cartel.z);
  const texCartel = (n) => lienzo(96, 128, (g, w, h) => {
    g.fillStyle = '#e4dcc4'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1612'; g.textAlign = 'center';
    g.font = 'bold 14px monospace'; g.fillText('SE BUSCA', w / 2, 16);
    g.fillStyle = '#3a4a38'; g.fillRect(28, 24, 40, 50);   // la foto: un abrigo verde
    g.fillStyle = n ? '#3a4a38' : '#c8b49a'; g.beginPath(); g.arc(48, 36, 9, 0, Math.PI * 2); g.fill();   // la cara (de espaldas en la segunda vista)
    g.fillStyle = '#1a1612'; g.font = '9px monospace';
    g.fillText('HOMBRE, ABRIGO VERDE', w / 2, 88); g.fillText('VISTO: BAÑO PLAZA SUR', w / 2, 99);
    g.fillStyle = '#7a1510'; g.fillText(n ? 'DESAPARECIDO: MAÑANA' : 'DESAPARECIDO: 31-02', w / 2, 112);
  });
  const matCartel = new THREE.MeshLambertMaterial({ map: texCartel(0) });
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 1.33), matCartel); placa.position.set(cartel.x, 1.75, cartel.z - 0.03); placa.rotation.y = Math.PI; grupo.add(placa);
  choque(cartel.x, cartel.z, 1.3, 0.3);
  agregar({ pos: { x: cartel.x, z: cartel.z - 1.3 }, etiqueta: 'mirar el cartel',
    accion: () => {
      cartel.vistas++;
      if (cartel.vistas === 1) { anotar('cartel', 'Un cartel en Los Aromos con su foto. Fecha: 31 de febrero.'); return 'SE BUSCA. Un hombre con tu abrigo, de frente.\n«Desaparecido: 31-02». Ese día no existe.'; }
      if (cartel.vistas === 2) { matCartel.map = texCartel(1); matCartel.needsUpdate = true; anotar('cartel2', 'El mismo cartel cambió: ahora él sale de espaldas y la fecha dice «mañana».'); conciencia.pensar('Hace un rato salía de frente.', { id: 'alg:cartel', ya: true }); return 'La foto cambió: ahora sale de espaldas.\n«Desaparecido: mañana».'; }
      return 'No lo mires más. Cada vez que lo miras, cambia algo.';
    } });

  // ---------------------------------------------------------------- 3 · el cuaderno (en el escalón, frente a Kumon)
  const cuaderno = { x: -21.2, z: 51.4 };
  caja(0.28, 0.04, 0.2, 0x8a3030, cuaderno.x, 0.17, cuaderno.z, 0.4);
  agregar({ pos: cuaderno, radio: 2, prioridad: 1, etiqueta: 'mirar el cuaderno olvidado',
    accion: () => {
      anotar('cuaderno', 'Un cuaderno de niño: todas las sumas dan 317. Al margen: «papá vuelve a las 3:17».');
      conciencia.pensar('Las series no son para aprender a sumar.\nSon para aprender a repetir.', { id: 'alg:cuaderno', ya: true });
      return 'Un cuaderno de ejercicios olvidado en el escalón.\n1 + 316 = 317. 300 + 17 = 317. 3 · 100 + 17 = 317.\nAl margen, con letra de niño: «papá vuelve a las 3:17».';
    } });

  // ---------------------------------------------------------------- 4 · la ex estación: el libro de pasajeros
  const libro = { x: -108, z: -15.5 };
  caja(0.8, 0.9, 0.6, 0x5a4a3a, libro.x, 0.45, libro.z); caja(0.5, 0.06, 0.36, 0x2a2018, libro.x, 0.93, libro.z);
  choque(libro.x, libro.z, 0.9, 0.7);
  agregar({ pos: { x: libro.x + 1.2, z: libro.z }, etiqueta: 'leer el libro de pasajeros',
    accion: () => {
      audio.bocina?.(); anotar('libro', 'El libro de pasajeros de la estación: el pasajero 0317 viajó catorce veces el mismo día, a la misma hora, a destinos distintos.');
      conciencia.pensar('Catorce viajes. Ninguno de vuelta.', { id: 'alg:libro', ya: true });
      return 'Libro de pasajeros. «0317» aparece catorce veces:\nmismo día, misma hora, catorce destinos.\nA lo lejos pasa un tren sin vías. En cada ventana, un hombre con tu abrigo.';
    } });

  // ---------------------------------------------------------------- 5 · el estero: el del abrigo verde y su reflejo
  const estero = { x: -99, z: -40, visto: false, ido: false };
  let figura = null, reflejo = null;
  function armarEstero() {
    if (figura || !cuerpoListo()) return;
    const mat = new THREE.MeshLambertMaterial({ color: 0x5a7a5a, emissive: 0x0a120a });
    figura = crearCuerpo3d(); figura.malla.material = mat; figura.brasa.visible = false;
    figura.malla.position.set(estero.x, 0, estero.z); grupo.add(figura.malla);
    // el reflejo aparece en el agua donde no hay nadie
    reflejo = crearCuerpo3d(); reflejo.malla.material = new THREE.MeshBasicMaterial({ color: 0x2a3a3a, transparent: true, opacity: 0.55 }); reflejo.brasa.visible = false;
    reflejo.malla.scale.set(1, -1, 1); reflejo.malla.position.set(estero.x + 7, 0.02, estero.z + 1); grupo.add(reflejo.malla);
    figura.malla.visible = reflejo.malla.visible = false;
  }

  // ---------------------------------------------------------------- 6 · Ojos de Mar: el agua refleja una pieza
  const laguna = { x: -124, z: 78 };
  const interior = lienzo(128, 96, (g, w, h) => {
    g.fillStyle = '#1a140e'; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(64, 26, 2, 64, 26, 50); gr.addColorStop(0, 'rgba(240,190,110,.9)'); gr.addColorStop(1, 'rgba(240,190,110,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#4a3020'; g.fillRect(34, 56, 60, 6); g.fillRect(38, 62, 4, 20); g.fillRect(86, 62, 4, 20);   // mesa
    g.fillStyle = '#d8d2c0'; g.beginPath(); g.ellipse(52, 55, 7, 2, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(76, 55, 7, 2, 0, 0, 7); g.fill();   // dos platos
    g.fillStyle = '#2a1a12'; g.fillRect(20, 50, 8, 30); g.fillRect(100, 50, 8, 30);   // sillas
    g.fillStyle = '#3a4a58'; g.fillRect(96, 10, 22, 26);   // una ventana con noche
  });
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(9, 6.8), new THREE.MeshBasicMaterial({ map: interior, transparent: true, opacity: 0, depthWrite: false }));
  agua.rotation.x = -Math.PI / 2; agua.rotation.z = 0.3; agua.position.set(laguna.x, 0.07, laguna.z); grupo.add(agua);
  agregar({ pos: { x: laguna.x + 5, z: laguna.z }, radio: 4, etiqueta: 'mirar el agua',
    accion: () => {
      anotar('laguna', 'El agua de Ojos de Mar no refleja el cielo: refleja una pieza con una mesa para dos.');
      conciencia.pensar('Es la misma mesa. Tengo hambre y no puedo pensar en comida.', { id: 'alg:laguna', ya: true });
      return 'El agua no refleja el cielo. Refleja un techo, una lámpara\ny una mesa con dos platos. La radio, bajito:\n«¿Le pongo azúcar? Siempre se te olvida».';
    } });

  // ---------------------------------------------------------------- 7 · Los Geranios: el letrero que manda al cerro
  const letrero = { x: -66, z: -12.5 };
  const tex = lienzo(128, 48, (g, w, h) => {
    g.fillStyle = '#c8c0a8'; g.fillRect(0, 0, w, h); g.fillStyle = '#1e3a2a'; g.textAlign = 'center'; g.font = 'bold 11px monospace';
    g.fillText('SANATORIO DE LA PENDIENTE', w / 2, 16); g.font = '9px monospace'; g.fillText('ADMISIONES 24 HORAS', w / 2, 29);
    g.fillStyle = '#7a1510'; g.fillText('→ BOCA DEL MURO ESTE', w / 2, 41);
  });
  caja(0.1, 2.2, 0.1, 0x4a4a44, letrero.x, 1.1, letrero.z);
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.64), new THREE.MeshLambertMaterial({ map: tex })); pl.position.set(letrero.x, 2.1, letrero.z + 0.06); grupo.add(pl);
  choque(letrero.x, letrero.z, 0.3, 0.3);
  agregar({ pos: { x: letrero.x, z: letrero.z + 1.4 }, etiqueta: 'leer el letrero',
    accion: () => {
      anotar('geranios', 'Un letrero en Los Geranios: el sanatorio admite «24 horas». El sanatorio dice no tener pacientes.');
      return 'SANATORIO DE LA PENDIENTE · ADMISIONES 24 HORAS.\nAlguien rayó debajo: «la 12 está ocupada».';
    } });

  // marcas en el plano
  for (const [x, z, nota] of [[tel.x, tel.z, 'teléfono'], [cartel.x, cartel.z, 'cartel'], [cuaderno.x, cuaderno.z + 1, 'cuaderno'], [libro.x, libro.z, 'libro'], [estero.x, estero.z, '¿alguien?'], [laguna.x, laguna.z, 'el agua'], [letrero.x, letrero.z, 'letrero']])
    plano.agregarLugar({ zona: 'ciudad', pos: { x, z }, nota });

  // ---------------------------------------------------------------- los interiores, reescritos según la historia
  const cosas = interaccion.depurar;
  const reescribir = (zona, etiqueta, accion) => { const c = cosas.find((x) => x.zona === zona && (typeof x.etiqueta === 'function' ? x.etiqueta() : x.etiqueta) === etiqueta); if (c) { const vieja = c.accion; c.accion = () => accion(vieja); } };
  reescribir('depto', 'mirar la mesa', (vieja) => {
    if (halladas.size >= 3) { anotar('cena', 'La cena del departamento: dos platos servidos, uno limpio. Lo esperaban a él. O esperaban a alguien con su cara.'); return 'La mesa está puesta. Ahora te fijas: dos platos servidos y el tuyo limpio.\nLa llamada, el cartel, el agua. Te esperaban a cenar.\nNo sabes si eras tú el que llegaba tarde.'; }
    return vieja();
  });
  reescribir('cine', 'mirar la película', (vieja) => {
    if (capitulo() >= 3) { anotar('cine', 'En el Cine Rex: un hombre con su abrigo firma un papel en la admisión del sanatorio. Nadie lo obliga.'); conciencia.pensar('¿Estoy recordando, o me están enseñando qué recordar?', { id: 'alg:cine', ya: true });
      return 'Hoy la película es otra: la admisión del sanatorio.\nUn hombre con tu abrigo firma un papel. Sonríe. Nadie lo obliga.\nCorte a negro: 03:17.'; }
    return vieja();
  });
  reescribir('ciudad', 'confesarte', (vieja) => {
    const n = 17 + (juego.vueltas || 0) * 3 + (juego.muertes || 0);
    const r = vieja();
    return `${r}\n«Es tu confesión número ${n}. Te arrepientes de algo que hizo otro.\nEso también cuenta».`;
  });
  reescribir('ciudad', 'mirar las radios', (vieja) => {
    const r = vieja();
    anotar('feria', 'En la feria, radios con recuerdos que no son suyos y un reloj con sus iniciales. Lo había perdido antes.');
    return `${r}\nEn el mesón, un reloj de bolsillo con tus iniciales.\n«Lo dejó usted la otra vez», dice la vendedora. «Y la otra».`;
  });
  reescribir('ciudad', 'mirar los nichos', () => {
    anotar('nichos', 'Los nichos: la misma hora en todos, fechas distintas, números rayados (0298, 0305, 0311…). Un nicho vacío con su nombre a lápiz.');
    return 'Cientos de nichos. Todos con la misma hora y distinta fecha.\nAlgunos números rayados: 0298, 0305, 0311…\nHay uno vacío. Tiene tu nombre escrito a lápiz.';
  });
  reescribir('ciudad', 'tocar el columpio', () => 'El asiento está tibio. Alguien me empujaba aquí.\nContaba hasta tres antes de soltarme. Nunca llegaba al tres.');
  reescribir('metro', 'mirar el tren', (vieja) => { anotar('metro', 'El metro: un vagón rotulado «CARGA R9 · SUJETOS 0301–0340 · ORIGEN: BAÑO PLAZA SUR · DESTINO: SANATORIO».'); return `${vieja()}\nEn el costado del último vagón:\n«CARGA R9 · SUJETOS 0301–0340 · DESTINO: SANATORIO».`; });

  // ---------------------------------------------------------------- cada cuadro
  const dir = new THREE.Vector3();
  function actualizar(dt, t, camara) {
    if (juego.zona !== 'ciudad') { grupo.visible = false; return; }
    grupo.visible = true;
    const pj = jugador.estado.pos, cap = capitulo();
    // el teléfono suena cuando te acercas (desde el capítulo 2)
    const dT = Math.hypot(pj.x - tel.x, pj.z - tel.z);
    tel.suena = !tel.contesto && cap >= 2 && dT < 22;
    tel.t -= dt; if (tel.suena && tel.t <= 0) { audio.timbre?.(dT); tel.t = 3.2; }
    // el estero: la figura de abrigo verde, a lo lejos; si te acercas, ya no está
    armarEstero();
    if (figura) {
      const dE = Math.hypot(pj.x - estero.x, pj.z - estero.z);
      const ver = cap >= 2 && !estero.ido && dE < 45;   // de lejos no se dibuja (dos cuerpos pesan)
      figura.malla.visible = reflejo.malla.visible = ver;
      if (ver) {
        figura.posar('quieto', 0, t); reflejo.posar('quieto', 0, t + 1.3);   // el reflejo no lo imita a tiempo
        figura.malla.rotation.y = Math.atan2(pj.x - estero.x, pj.z - estero.z);
        if (!estero.visto && dE < 30) { estero.visto = true; anotar('estero', 'En el estero El Sauce: un hombre con su abrigo. Su reflejo estaba en otra parte del agua.'); conciencia.pensar('Ese hombre no tiene reflejo.\nY ese reflejo no tiene hombre.', { id: 'alg:estero', ya: true }); }
        if (dE < 9) { estero.ido = true; audio.susurro?.(1); }
      }
    }
    // el agua de Ojos de Mar muestra la pieza sólo de cerca
    const dL = Math.hypot(pj.x - laguna.x, pj.z - laguna.z);
    agua.material.opacity += ((cap >= 2 && dL < 16 ? 0.55 : 0) - agua.material.opacity) * Math.min(1, dt * 1.5);
    // una idea cuando ya hay varias pistas (sin confirmar nada)
    if (halladas.size >= 3) conciencia.pensar('Una cena, un cuaderno de niño, un tren sin vuelta.\nAlguien me esperaba. No sé a quién esperaba yo.', { id: 'alg:idea' });
    if (halladas.size >= 5) conciencia.pensar('La foto, la ficha, ese cartel… no pueden ser del mismo hombre.\nSalvo que todos sean yo.', { id: 'alg:todos' });
  }

  // el registro discreto de inconsistencias (en la pausa, junto al plano); las pruebas del final, sin decir cuáles faltan
  function listaPausa() {
    const pruebas = director?.estado?.().pruebas || [];
    const filas = inconsistencias.slice(-5).reverse().map((t) => `<p>${t}</p>`).join('');
    return `<div class="inc"><div class="ctl-titulo">INCONSISTENCIAS (${inconsistencias.length})</div>${filas || '<p>Todavía nada que no cuadre. Todavía.</p>'}`
      + (pruebas.length ? `<p><i>Pruebas guardadas: ${pruebas.length}</i></p>` : '') + '</div>';
  }
  function reiniciar() { tel.contesto = false; estero.ido = false; estero.visto = false; }

  return { actualizar, listaPausa, reiniciar, anotar, depurar: { halladas, inconsistencias, tel, estero } };
}
