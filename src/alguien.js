// «Alguien te esperaba» (historia, fase 4, 29-11-2026): pistas optativas e interiores con sentido. Desde el 30-11-2026,
// sin la expansión de Llolleo, queda una pista en el casco (el cuaderno frente a Kumon); las demás inconsistencias
// salen de los interiores reescritos (departamento, cine, capilla, feria, metro, nichos, columpio), sin tocar sus
// condiciones. Con tres o más, cambia la cena del departamento. Ver docs/STORY_BIBLE.md.
import * as THREE from 'three';

export function crearAlguien({ escena, ciudad, jugador, hud, audio, juego, interaccion, conciencia, plano, director, voces }) {
  const grupo = new THREE.Group(); grupo.name = 'alguien te esperaba'; escena.add(grupo);
  const halladas = new Map();   // id → texto de la inconsistencia
  const inconsistencias = [];
  const anotar = (id, texto) => { if (halladas.has(id)) return; halladas.set(id, texto); inconsistencias.push(texto); };
  const caja = (w, h, d, color, x, y, z, ry = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color })); m.position.set(x, y, z); m.rotation.y = ry; grupo.add(m); return m; };
  const capitulo = () => conciencia.capitulo();
  const agregar = (c) => interaccion.agregar({ zona: 'ciudad', radio: 2.4, ...c });

  // ---------------------------------------------------------------- 3 · el cuaderno (en el escalón, frente a Kumon)
  const cuaderno = { x: -21.2, z: 51.4 };
  const cuadernoMalla = caja(0.28, 0.04, 0.2, 0x8a3030, cuaderno.x, 0.17, cuaderno.z, 0.4);
  agregar({ pos: cuaderno, radio: 2, prioridad: 1, etiqueta: 'mirar el cuaderno olvidado',
    accion: () => {
      anotar('cuaderno', 'Un cuaderno de niño: todas las sumas dan 317. Al margen: «papá vuelve a las 3:17».');
      conciencia.pensar('Las series no son para aprender a sumar.\nSon para aprender a repetir.', { id: 'alg:cuaderno', ya: true });
      return 'Un cuaderno de ejercicios olvidado en el escalón.\n1 + 316 = 317. 300 + 17 = 317. 3 · 100 + 17 = 317.\nAl margen, con letra de niño: «papá vuelve a las 3:17».';
    } });

  // marcas en el plano
  plano.agregarLugar({ zona: 'ciudad', pos: { x: cuaderno.x, z: cuaderno.z + 1 }, nota: 'cuaderno' });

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
  function actualizar(dt, t, camara) {
    if (juego.zona !== 'ciudad') { grupo.visible = false; return; }
    grupo.visible = true;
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
  function reiniciar() { /* las pistas que quedan no tienen estado por vuelta */ }

  return { actualizar, listaPausa, reiniciar, anotar, depurar: { halladas, inconsistencias, cuadernoMalla } };
}
