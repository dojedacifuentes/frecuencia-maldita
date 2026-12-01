// La historia principal, contada por el cuaderno (docs/PLAN_CUADERNO.md, 01-12-2026). Cada línea de la lista lleva a
// un lugar. Este módulo sabe, para cada línea:
//   · cuándo se cumple (el estado del juego o un aviso de un lugar: main.js le pasa avisar(nombre, datos));
//   · adónde lleva (el objetivo de arriba, la marca roja y la emisora 66.0, que da el rumbo);
//   · qué piensa el protagonista si pasa rato perdido (guia.js);
//   · qué deja pasar: la sombra no habla, la mancha del baño no despierta y el portón no abre mientras falte lo anterior.
// Lo que se cumple antes de tiempo (la foto, el reloj) queda guardado y se tacha apenas su línea se pueda leer.
import { crearCuaderno } from './cuaderno.js';

// de dónde salió una frecuencia, si nadie dice nada más preciso (emisoras.alAnotar: cómo se anotó)
const DE = { texto: 'escrita en alguna parte', 'oída': 'moviendo el dial', 'teléfono': 'me la dijeron por teléfono', pista: 'me la dijo la radio' };
const LUGAR_ZONA = { metro: 'bajo tierra, en el metro', sanatorio: 'en el sanatorio', cerro: 'en el cerro', r9: 'dentro de la fábrica',
  fiesta: 'en la fiesta', pasillos: 'en los pasillos', depto: 'en la casa', radio: 'en la radio 31.7', cine: 'en el cine' };

export function crearHistoria({ juego, mision, inventario, interaccion, hud, audio, conciencia, emisoras, siniestro, ciudad, alguien, pistas, jugador }) {
  const cuaderno = crearCuaderno();
  const sitios = ciudad.sitios;
  const m0 = siniestro.frecuencias[0];
  const porElPuente = (pj, d) => { const c = sitios.canal; return pj.z > c.z1 - 0.2 && d.z < c.z0 ? { x: c.puente.x, z: (c.z0 + c.z1) / 2 } : d; };

  // ------------------------------------------------------------------ cada línea
  //   cumple(): ya está hecho · destino(pj): adónde ir · donde: cómo se dice en el objetivo · delegar(): el objetivo lo
  //   escribe otro (mision.js, main.js) · pistas: [a los 75 s, a los 150 s] · nota / reescribe: lo que queda al tachar
  const L = {
    pilas: { cumple: () => inventario.lleva.pilas > 0 },
    sombra: {
      cumple: () => mision.paso >= 2,
      destino: () => m0.pos,
      delegar: (pj) => mision.fase === 'revela' || Math.hypot(pj.x - m0.pos.x, pj.z - m0.pos.z) < 11,
      donde: 'Tu sombra está en el muro frente a la plaza del baño. Llévale la radio en 71.3.',
      pistas: ['Mi sombra está en el muro frente a la plaza del baño.\nEl número de la lista es una frecuencia.', 'Hay que mover el dial hasta 71.3, cerca del muro. Con Z y X, o la rueda.'],
      lugar: 'el muro frente a la plaza del baño', frase: 'Tu sombra te espera en el muro frente a la plaza del baño. Llévale la radio en 71.3.',
      nota: 'mi voz. Pieza 12',
      alTachar: () => { cuaderno.frecuencia(71.3, 'se', 'frente a la plaza del baño'); cuaderno.frecuencia(71.3, 'dice', 'Pieza 12. Sanatorio de la Pendiente'); },
    },
    cerro: {
      cumple: () => mision.paso >= 3,
      destino: () => sitios.bocaCerro,
      donde: 'Se sube por la boca del muro este, al final de la calle central.',
      pistas: ['Mi sombra señaló el cerro. El sanatorio está allá arriba, al este.', 'Al final de la calle central, en el muro del este, hay una boca. Por ahí se sube al cerro.'],
      lugar: 'el sanatorio del cerro', frase: 'Sube al sanatorio del cerro, por la boca del muro este. Pieza 12.',
      nota: 'ahí duermo yo',
    },
    bano: {
      cumple: () => mision.paso >= 4,
      destino: () => sitios.bano.centro,
      delegar: () => true,
      pistas: ['Tengo que volver al baño donde desperté. Al muro de los urinarios.', 'El baño está en la plaza del sur. Hay que acercarse al fondo, a los urinarios.'],
      lugar: 'el baño donde despertaste', frase: 'Vuelve al baño donde despertaste. Al muro de los urinarios.',
      nota: 'siempre vuelvo al mismo muro',
      alTachar: () => cuaderno.frecuencia(31.7, 'dice', 'La ciudad era la mancha del baño'),
    },
    porton: { cumple: () => !!juego.porton, destino: () => sitios.porton.position, delegar: () => true,
      lugar: 'el portón R9, al norte', frase: 'El portón R9 ya te espera. Al norte, pasando el puente. Trece nueve.' },
  };

  // ------------------------------------------------------------------ avisos chicos, abajo a la izquierda (✎)
  let caja = null; const cola = []; let mostrando = 0;
  function avisar(texto, tachado = false) { cola.push({ texto, tachado }); }
  function pintarAviso(dt) {
    if (typeof document === 'undefined') return;
    if (!caja) { caja = document.createElement('div'); caja.id = 'aviso-cuaderno'; caja.className = 'fuera'; document.getElementById('marco')?.append(caja); }
    mostrando -= dt;
    if (mostrando <= 0 && cola.length) {
      const a = cola.shift(); mostrando = 3.6;
      caja.innerHTML = `<span class="cu-lapiz">✎</span> <span class="${a.tachado ? 'cu-tachado' : ''}">${a.texto}</span>`;
      caja.classList.remove('fuera'); audio.tecla?.();
    }
    if (mostrando <= 0.4) caja.classList.add('fuera');
  }

  // ------------------------------------------------------------------ tachar lo cumplido (en cascada)
  let ultimaActual = null;
  function revisar() {
    if (!cuaderno.tiene) return;
    for (let vuelta = 0; vuelta < 30; vuelta++) {
      const l = [...cuaderno.visibles()].map(cuaderno.linea).find((x) => !cuaderno.hecho(x.id) && L[x.id]?.cumple?.());
      if (!l) break;
      const d = L[l.id];
      cuaderno.tachar(l.id, { nota: d.nota, reescribe: d.reescribe });
      d.alTachar?.();
      avisar(`«${l.texto}»`, true);
    }
    const a = cuaderno.actual();
    if (a && a !== ultimaActual) { if (ultimaActual) avisar(`Lo que sigue: «${a.texto}»`); ultimaActual = a; }
  }

  // ------------------------------------------------------------------ lo que se oye limpio queda anotado
  const corto = (s) => { const t = String(s).replace(/[«»()]/g, '').replace(/\s+/g, ' ').trim(); return t.length > 70 ? t.slice(0, 68) + '…' : t; };
  function dondeEstoy(pj) {
    if (juego.zona !== 'ciudad') return LUGAR_ZONA[juego.zona] || 'lejos';
    return pistas.describir(pj).replace(/\ba el\b/g, 'al').replace(/\bde el\b/g, 'del');
  }
  emisoras.alAnotar((f, como) => cuaderno.frecuencia(f, 'de', DE[como] || DE.texto, false));

  function actualizar(dt, emisora, pj) {
    if (!cuaderno.tiene && inventario.lleva.radio) dar();
    revisar();
    if (emisora && emisora.claridad >= 0.85 && emisora.frase && !emisora.frase.startsWith('(')) {
      cuaderno.frecuencia(emisora.f, 'dice', corto(emisora.frase), false);
      cuaderno.frecuencia(emisora.f, 'se', dondeEstoy(pj), false);
    }
    pintarAviso(dt);
  }

  // ------------------------------------------------------------------ lo que avisan los lugares (main.js: avisar)
  function dar() {
    if (!cuaderno.dar()) return;
    inventario.lleva.cuaderno = true;
    cuaderno.frecuencia(31.7, 'de', 'grabada en la tapa de la radio');
    ultimaActual = cuaderno.actual();
    avisar('Un cuaderno mojado, con tu letra. <kbd>J</kbd> para leerlo');
  }
  function evento(nombre, datos) {
    if (nombre === 'radio') dar();
    if (nombre === 'hoja' && cuaderno.hoja(datos)) avisar(`Pegas la hoja suelta en el cuaderno (${cuaderno.hojas}/7)`);
  }

  // ------------------------------------------------------------------ hacia dónde ir
  function destino(pj) {
    const a = cuaderno.actual(), d = a && L[a.id];
    const p = d?.destino?.(pj);
    return p ? porElPuente(pj, p) : null;
  }
  // [texto, destino] para el objetivo de arriba, o null si lo dice otro (mision.js o el portón de main.js)
  function objetivo(pj) {
    if (!cuaderno.tiene) return null;
    const a = cuaderno.actual(), d = a && L[a.id];
    if (!d || d.delegar?.(pj)) return null;
    const donde = typeof d.donde === 'function' ? d.donde(pj) : d.donde || '';
    return [`Cuaderno: «${a.texto}». ${donde}`.trim(), destino(pj)];
  }
  // 66.0 lee números: el rumbo y las cuadras hasta lo que sigue en la lista
  function numeros(pj) {
    const p = destino(pj);
    if (!p) return null;
    const d = pistas.desde(pj, p), R = d.rumbo[0].toUpperCase() + d.rumbo.slice(1);
    return [`${R}. ${R}. ${d.cuadras[0].toUpperCase() + d.cuadras.slice(1)}.`, `Lo que sigue en tu lista: ${d.rumbo}, ${d.cuadras}.`];
  }
  // lo que la historia deja pasar
  function permite(que) {
    const a = cuaderno.actual()?.id;
    if (que === 'sombra') return cuaderno.visible('sombra');
    if (que === 'bano') return cuaderno.visible('bano');
    if (que === 'porton') return cuaderno.visible('porton');
    if (que === 'columna') return a === 'cerro' || a === 'bano';
    return true;
  }
  // [lugar, frase] de lo que sigue: lo dicen las viejas, el charco y los televisores (examinar.js)
  function siguiente() { const a = cuaderno.actual(), d = a && L[a.id]; return d?.lugar ? [d.lugar, d.frase] : null; }
  function pistasDeAhora() { const a = cuaderno.actual(); return (a && L[a.id]?.pistas) || null; }

  function html() {
    return cuaderno.html({ conocidas: emisoras.conocidas, inconsistencias: alguien?.depurar.inconsistencias || [], perdidas: juego.perdidas || [],
      halladas: juego.halladas, legado: !!juego.mensaje });
  }
  function reiniciar(motivo) { cuaderno.reiniciar(motivo); if (motivo === 'final') ultimaActual = cuaderno.actual(); }

  // con la pausa abierta, el aviso del lápiz no tapa el cuaderno
  function pausa(v) { if (caja) caja.style.visibility = v ? 'hidden' : ''; }
  return { cuaderno, actualizar, evento, pausa, objetivo, numeros, permite, pistas: pistasDeAhora, siguiente, html, reiniciar,
    actual: () => cuaderno.actual()?.id || null, depurar: { L } };
}
