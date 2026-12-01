// La historia principal, contada por el cuaderno (docs/PLAN_CUADERNO.md, 01-12-2026). Cada línea de la lista lleva a
// un lugar. Este módulo sabe, para cada línea:
//   · cuándo se cumple (el estado del juego o un aviso de un lugar: main.js le pasa avisar(nombre, datos));
//   · adónde lleva (el objetivo de arriba, la marca roja y la emisora 66.0, que da el rumbo);
//   · qué piensa el protagonista si pasa rato perdido (guia.js);
//   · qué deja pasar: la sombra no habla, la mancha del baño no despierta y el portón no abre mientras falte lo anterior.
// Lo que se cumple antes de tiempo (la foto, el reloj) queda guardado y se tacha apenas su línea se pueda leer.
import { crearCuaderno, HOJAS, notaHtml, fichaHtml, ultimaHojaHtml } from './cuaderno.js';

// de dónde salió una frecuencia, si nadie dice nada más preciso (emisoras.alAnotar: cómo se anotó)
const DE = { texto: 'escrita en alguna parte', 'oída': 'moviendo el dial', 'teléfono': 'me la dijeron por teléfono', pista: 'me la dijo la radio' };
// las pruebas del director de terror, como las anota él en «lo que no cuadra» (director-terror.js: alPrueba)
const PRUEBAS = {
  puerta: 'Una puerta que no estaba, con un letrero: «NO ES UNA SALIDA». La crucé y desperté en el baño. No me morí: me devolvieron.',
  cadaver: 'Un hombre boca abajo con mi abrigo. En el bolsillo: «R9 / COPIA DESCARTADA». Cuando volví a mirar, ya no estaba.',
  archivo: 'Hay un registro de mí: una ficha, una voz en 13.9 que dice «muestra, memoria implantada». Me cuentan como a un frasco.',
  transmision: 'Me graban. Una cámara en la calle con mi número, cintas con mi voz en el sanatorio. Todo con fecha de hoy.',
  pared: 'Un muro que respira. No es un muro: es una membrana. Algo al otro lado intenta acordarse de cómo se respira.',
  eco: 'En 77.3 alguien repite lo que pensé. A veces antes de que lo piense.',
};
const LUGAR_ZONA = { metro: 'bajo tierra, en el metro', sanatorio: 'en el sanatorio', cerro: 'en el cerro', r9: 'dentro de la fábrica',
  fiesta: 'en la fiesta', pasillos: 'en los pasillos', depto: 'en la casa', radio: 'en la radio 31.7', cine: 'en el cine' };

export function crearHistoria({ juego, mision, inventario, interaccion, hud, audio, conciencia, emisoras, siniestro, ciudad, alguien, pistas, telefonos, puerta, detalles, papeles }) {
  const cuaderno = crearCuaderno();
  const f = {};   // lo que ya pasó en los lugares (se tacha cuando su línea se puede leer)
  const lleva = inventario.lleva;
  // las cosas de los lugares (interaccion.js): encontrarlas por su etiqueta y cambiar lo que responden
  const etiq = (c) => (typeof c.etiqueta === 'function' ? c.etiqueta() : c.etiqueta);
  const cosas = (zona, etiqueta) => interaccion.depurar.filter((c) => c.zona === zona && etiq(c) === etiqueta);
  const posDe = (c) => (c ? (typeof c.pos === 'function' ? c.pos() : c.pos) : null);
  function enganchar(lista, fn) { for (const c of lista) { const vieja = c.accion; c.accion = () => fn(vieja, c); } }
  const toca = (id) => cuaderno.actual()?.id === id;   // es lo que sigue en la lista
  const P = {
    kumon: posDe(cosas('ciudad', 'mirar el cuaderno olvidado')[0]), depto: posDe(cosas('ciudad', 'entrar al departamento')[0]),
    mesa: posDe(cosas('depto', 'mirar la mesa')[0]), feria: posDe(cosas('ciudad', 'mirar las radios')[0]),
    columpio: posDe(cosas('ciudad', 'tocar el columpio')[0]),
    cabina: telefonos?.depurar.cabinas[1]?.pos, metro: posDe(cosas('ciudad', 'bajar al metro')[0]),
    cine: posDe(cosas('ciudad', 'entrar al cine')[0]), pantalla: posDe(cosas('cine', 'mirar la película')[0]),
    radio: posDe(cosas('ciudad', 'entrar a la radio')[0]), micro: posDe(cosas('radio', 'hablar por el micrófono')[0]),
    lapida: posDe(cosas('ciudad', 'leer la lápida')[0]), autoCasete: detalles?.autos[3], tvs: siniestro.depurar.tvs?.[0]?.position,
    boca: siniestro.depurar.boca?.position, puerta: puerta?.pos, capilla: posDe(cosas('ciudad', 'confesarte')[0]),
  };
  // la vieja más cercana que se ve (se mueven: una se da vuelta)
  function viejaCercana(pj) {
    let mejor = null, dm = Infinity;
    for (const v of siniestro.depurar.viejas || []) {
      if (!(v.espalda.visible || v.frente.visible)) continue;
      const p = v.girada ? v.frente.position : v.espalda.position, d = Math.hypot(p.x - pj.x, p.z - pj.z);
      if (d < dm) { dm = d; mejor = p; }
    }
    return mejor;
  }
  const sitios = ciudad.sitios;
  const m0 = siniestro.frecuencias[0];
  const porElPuente = (pj, d) => { const c = sitios.canal; return pj.z > c.z1 - 0.2 && d.z < c.z0 ? { x: c.puente.x, z: (c.z0 + c.z1) / 2 } : d; };

  // ------------------------------------------------------------------ cada línea
  //   cumple(): ya está hecho · destino(pj): adónde ir · donde: cómo se dice en el objetivo · delegar(): el objetivo lo
  //   escribe otro (mision.js, main.js) · pistas: [a los 75 s, a los 150 s] · nota / reescribe: lo que queda al tachar
  const L = {
    pilas: { cumple: () => inventario.lleva.pilas > 0 },
    // ---- recuerdo 1 · ¿quién era yo?
    kumon: {
      cumple: () => f.kumon, destino: () => P.kumon,
      donde: 'El Kumon está a una cuadra al suroeste del baño. En el escalón de la esquina.',
      lugar: 'el escalón del Kumon, al suroeste del baño', frase: 'El niño salía del Kumon a las tres y cuarto. Al suroeste del baño. Ya es tarde.',
      pistas: ['El Kumon. Tiene que estar cerca del baño, hacia el oeste.\nHay un letrero que dice KUMON.', 'El letrero de KUMON está al suroeste del baño. En el escalón hay algo.'],
      nota: 'no había niño',
    },
    casa: {
      cumple: () => f.casa, destino: () => P.depto,
      donde: 'El Depto 317 está al oeste del baño, en la misma cuadra.',
      lugar: 'el Depto 317, al oeste del baño', frase: 'Deja el cuaderno del niño en la casa. Depto 317, al oeste del baño.',
      pistas: ['El 317 es la puerta con el letrero DEPTO 317, al oeste del baño.', 'La puerta del Depto 317 está en la misma cuadra que el baño, mirando al este. Adentro, la mesa.'],
      interior: { depto: () => (lleva.cuadernoNino ? ['Cuaderno: «Dejar su cuaderno en la casa (317)». En la mesa del comedor (E).', P.mesa] : null) },
    },
    reloj: {
      cumple: () => f.reloj, destino: () => P.feria,
      donde: 'La feria está al oeste de la plaza central: el puesto de las radios.',
      lugar: 'la feria, al oeste: el puesto de las radios', frase: 'Tu reloj está en la feria, en el puesto de las radios. Ya está pagado.',
      pistas: ['La feria. Al oeste de la plaza central, una calle con toldos.', 'El puesto de las radios, en la feria. La vendedora tiene el reloj.'],
    },
    columpios: {
      cumple: () => f.columpios, destino: () => P.columpio,
      donde: 'Los columpios del sitio eriazo, junto a la feria. Llueve, pero igual.',
      lugar: 'los columpios del sitio eriazo', frase: 'Los columpios, junto a la feria. Alguien cuenta hasta tres y nunca llega.',
      pistas: ['Los columpios. Hay unos en el sitio eriazo, al lado de la feria.', 'El sitio eriazo está junto a la feria. Hay que tocar el columpio.'],
    },
    sombra: {
      cumple: () => mision.paso >= 2,
      // la columna roja, delante del muro y corrida a un lado: así no tapa el número
      destino: () => { const r = m0.fija.rotation.y; return { x: m0.pos.x + Math.sin(r) * 3 + Math.cos(r) * 2.8, z: m0.pos.z + Math.cos(r) * 3 - Math.sin(r) * 2.8 }; },
      delegar: (pj) => mision.fase === 'revela' || Math.hypot(pj.x - m0.pos.x, pj.z - m0.pos.z) < 11,
      donde: 'Tu sombra está en el muro frente a la plaza del baño. Llévale la radio en 71.3.',
      pistas: ['Mi sombra está en el muro frente a la plaza del baño.\nEl número de la lista es una frecuencia.', 'Hay que mover el dial hasta 71.3, cerca del muro. Con Z y X, o la rueda.'],
      lugar: 'el muro frente a la plaza del baño', frase: 'Tu sombra te espera en el muro frente a la plaza del baño. Llévale la radio en 71.3.',
      nota: 'mi voz. Pieza 12',
      alTachar: () => { cuaderno.frecuencia(71.3, 'se', 'frente a la plaza del baño'); cuaderno.frecuencia(71.3, 'dice', 'Pieza 12. Sanatorio de la Pendiente'); },
    },
    // ---- recuerdo 2 · ¿qué me hicieron?
    telefono: {
      cumple: () => f.tel2, destino: () => P.cabina,
      donde: 'La cabina roja junto al puente, al norte. Va a sonar.',
      lugar: 'la cabina junto al puente', frase: 'Hay una cabina junto al puente. Va a sonar para ti.',
      pistas: ['Una cabina de teléfono junto al puente del canal.\nSi me acerco, va a sonar.', 'La cabina está al norte, a este lado del canal, junto al puente. Hay que contestar.'],
      nota: 'era yo, más cansado',
      alTachar: () => cuaderno.frecuencia(66.0, 'de', 'rayada en el vidrio de la cabina del puente'),
    },
    metro: {
      cumple: () => f.metro, destino: () => P.metro,
      donde: 'La boca del metro está junto a la plaza central. Abajo, la radio en 66.0.',
      lugar: 'el metro, junto a la plaza central', frase: 'Baja al metro. Bajo tierra, el sesenta y seis lee tu número.',
      pistas: ['El metro. Hay una boca junto a la plaza central.', 'Hay que bajar al metro. Bajo tierra, 66.0 se oye limpia.'],
      nota: '0317. Carga',
    },
    cine: {
      cumple: () => f.cine, destino: () => P.cine,
      donde: 'El cine Rex, al sureste de la plaza del baño. La lista dice que no.',
      lugar: 'el cine Rex, al sureste', frase: 'En el cine Rex pasan tu película. Ya empezó. Siempre ya empezó.',
      pistas: ['La lista dice que no vaya al cine. Por eso tengo que ir.', 'El cine Rex está al sureste, cerca de la plaza del baño. La película, frente a la pantalla.'],
      reescribe: 'fui igual. Firmé.',
      interior: { cine: () => ['Cuaderno: «NO ir al cine». Mira la película, frente a la pantalla (E).', P.pantalla] },
    },
    cerro: {
      cumple: () => mision.paso >= 3,
      destino: () => sitios.bocaCerro,
      donde: 'Se sube por la boca del muro este, al final de la calle central.',
      pistas: ['Mi sombra señaló el cerro. El sanatorio está allá arriba, al este.', 'Al final de la calle central, en el muro del este, hay una boca. Por ahí se sube al cerro.'],
      lugar: 'el sanatorio del cerro', frase: 'Sube al sanatorio del cerro, por la boca del muro este. Pieza 12.',
      nota: 'ahí duermo yo',
    },
    // ---- recuerdo 3 · ¿qué soy?
    mensaje: {
      cumple: () => f.mensaje, destino: () => P.radio,
      donde: 'La radio 31.7 está al noreste, antes del canal. Adentro, el micrófono.',
      lugar: 'la radio 31.7, al noreste', frase: 'En la radio 31.7 hay una cinta con tu nombre. Al noreste, antes del canal.',
      pistas: ['La radio 31.7. Al noreste, en la calle que corre junto al canal.', 'La puerta dice RADIO 31.7. Adentro, el micrófono de la consola.'],
      interior: { radio: () => ['Cuaderno: «Grabar el mensaje para la casa». El micrófono, en la consola (E).', P.micro] },
    },
    papa: {
      cumple: () => f.papa, destino: () => P.lapida,
      donde: 'Los nichos del muro oeste. Uno tiene flores frescas.',
      lugar: 'los nichos del muro oeste', frase: 'Tu papá está en los nichos del muro oeste. El de las flores frescas.',
      pistas: ['Los nichos. Todo el muro del oeste está lleno de tumbas.', 'En el muro oeste, un nicho con flores rojas, frescas. Hay que leer la lápida.'],
      reescribe: 'Ir a verme',
    },
    casete: {
      cumple: () => f.casete, destino: () => (lleva.casete ? P.tvs : P.autoCasete),
      donde: () => (lleva.casete ? 'Los televisores de la vitrina, al suroeste del baño.' : 'El casete está en un auto, al oeste del baño, cerca del Depto 317.'),
      lugar: 'la vitrina de los televisores, al suroeste', frase: 'El casete está en un auto, al oeste del baño. Los televisores de la vitrina lo esperan.',
      pistas: ['Un casete. Estaba en la radio de un auto, cerca de la casa.', 'Los televisores de la vitrina, al suroeste del baño. Hay que ponerles el casete.'],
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
    // ---- antes del portón
    foto: {
      cumple: () => !!lleva.foto || !!juego.fotoEntregada,
      destino: () => (lleva.llave || puerta?.estado.abierta ? P.puerta : P.boca),
      donde: () => (lleva.llave ? 'La puerta con candado, frente a la plaza central.' : 'La boca del muro, al oeste de la plaza central, tiene la llave.'),
      lugar: 'la boca del muro, al oeste de la plaza central', frase: 'La boca del muro muerde, pero tiene la llave. Detrás del candado está tu foto.',
      pistas: ['La boca del muro tiene la llave. Al oeste de la plaza central.', 'Hay que meter la mano en la boca. La llave abre la puerta con candado, frente a la plaza.'],
      nota: 'antes de la fábrica',
    },
    mostrar: {
      cumple: () => f.mostrar, destino: (pj) => viejaCercana(pj),
      donde: 'Las viejas que miran la pared. Cualquiera de ellas.',
      lugar: 'una de las viejas que miran la pared', frase: 'Muéstrale la foto a una de nosotras. Sabemos quién eras.',
      pistas: ['Las viejas que miran la pared saben quién era yo.', 'Una vieja de espaldas, contra un muro. Hay que mostrarle la foto (E).'],
    },
    confesarme: {
      cumple: () => f.confeso, destino: () => P.capilla,
      donde: 'La capilla, al norte del canal, camino al portón. El confesionario.',
      lugar: 'la capilla, al norte del canal', frase: 'Confiésate en la capilla, al norte del canal. Siempre a las tres diecisiete.',
      pistas: ['La capilla está al otro lado del canal, cerca del portón.', 'Cruzando el puente, al norte: la capilla. El confesionario, a la izquierda del altar.'],
      nota: 'de algo que hizo otro',
    },
    porton: { cumple: () => !!juego.porton, destino: () => sitios.porton.position, delegar: () => true,
      lugar: 'el portón R9, al norte', frase: 'El portón R9 ya te espera. Al norte, pasando el puente. Trece nueve.',
      alTachar: () => conciencia.pensar('Las últimas líneas de la lista no están escritas a mano.\nEstán escritas a máquina.', { id: 'h:maquina', ya: true }) },
    // ---- en la fábrica: a máquina (el protocolo). Se pueden desobedecer: lo que hace en cambio queda anotado a lápiz
    bailar: { cumple: () => !!juego.r9Hecho || juego.zona === 'r9' },
    entregar: { cumple: () => !!juego.fotoEntregada },
    si: { cumple: () => juego.eleccion === 'continuar' },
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
    if (f.hojaT > 0 && (f.hojaT -= dt) <= 0) abrirUltimaHoja();
    enElMetro(dt);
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
    if (nombre === 'hoja') verNota(datos);
    if (nombre === 'telefono' && datos?.k === 1 && cuaderno.visible('telefono')) f.tel2 = true;   // el anterior, en la cabina del puente
    if (nombre === 'telefono' && datos?.k === 0 && datos.como === 'contestada') {   // la mujer: el pan, el niño, 94.3
      cuaderno.anotar('pan', 'me lo guardó ella');
      cuaderno.frecuencia(94.3, 'de', 'la mujer, por teléfono: «la que oías de noche»');
      if (!cuaderno.hecho('kumon')) conciencia.pensar('Dijo «el niño». No dijo cómo se llama.\nYo tampoco me lo sé.', { id: 'h:nino' });
    }
    if (nombre === 'prueba' && PRUEBAS[datos]) { alguien?.anotar('prueba:' + datos, PRUEBAS[datos]); avisar('Lo anotas en «lo que no cuadra»'); }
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
    if (que === 'ficha') return !!f.metro || cuaderno.hecho('metro');
    return true;
  }
  // [lugar, frase] de lo que sigue: lo dicen las viejas, el charco y los televisores (examinar.js)
  function siguiente() { const a = cuaderno.actual(), d = a && L[a.id]; return d?.lugar ? [d.lugar, d.frase] : null; }
  // ------------------------------------------------------------------ los lugares de la casa (recuerdo 1)
  enganchar(cosas('ciudad', 'mirar el cuaderno olvidado'), (vieja) => {
    const r = vieja();
    if (!cuaderno.visible('kumon') || f.kumon) return r;
    f.kumon = true; lleva.cuadernoNino = true; if (alguien?.depurar.cuadernoMalla) alguien.depurar.cuadernoMalla.visible = false;
    conciencia.pensar('Llegué dos minutos tarde.\nPor dos minutos.', { id: 'h:kumon' });
    return `${r}\nNo hay ningún niño. Te lo llevas. En la etiqueta dice: «Depto 317».`;
  });
  if (P.mesa) interaccion.agregar({ zona: 'depto', pos: P.mesa, radio: 2.2, prioridad: 1, activo: () => toca('casa') && lleva.cuadernoNino,
    etiqueta: 'dejar el cuaderno del niño en la mesa', accion: () => {
      f.casa = true; lleva.cuadernoNino = false; audio.tecla?.();
      cuaderno.frecuencia(71.3, 'de', 'un dibujo del niño: la radio del auto de papá');
      conciencia.pensar('En el dibujo, papá tiene mi abrigo.', { id: 'h:casa' });
      return 'Lo dejas junto al plato limpio.\nDebajo había un dibujo que antes no estaba: papá manejando de noche. La radio del auto dice 71.3.\nCon letra de niño: «papá pone su canal cuando vuelve».';
    } });
  const reloj = (vieja) => {
    const r = vieja();
    if (f.reloj) return r;
    f.reloj = true; cuaderno.iniciales = true;
    return `${r}\nTe lo guardas. Atrás tiene grabadas dos iniciales. Son las tuyas: se te borraron del cuaderno.`;
  };
  enganchar(cosas('ciudad', 'mirar las radios'), reloj);
  enganchar(cosas('ciudad', 'hablarle a la vendedora'), (vieja) => {
    if (f.reloj || !cuaderno.visible('reloj')) return vieja();
    f.reloj = true; cuaderno.iniciales = true;
    return '«¿Viene por el reloj? Ya está pagado. Usted ya pagó. Hace años».\nTe lo pasa sin mirarte. Atrás tiene dos iniciales: las tuyas.\n«Su señora vino a preguntar por usted. Dijo que la llamara».';
  });
  enganchar(cosas('ciudad', 'tocar el columpio'), (vieja) => {
    if (!toca('columpios')) return vieja();
    f.columpios = true; juego.dial = 71.3; juego.radioApagada = false; audio.susurro?.(1);
    cuaderno.frecuencia(71.3, 'se', 'frente a la plaza del baño');
    return 'Llueve. El columpio está tibio.\nLa radio baja sola a 71.3: una voz de niño cuenta «uno… dos…» y nunca llega al tres.\nEntre la estática: «…frente al baño, donde se ve la plaza…».';
  });

  // la boca del cerro espera a la lista (si no, se llega al sanatorio sin el número y no se entiende qué hacer)
  enganchar(cosas('ciudad', 'subir al cerro (el sanatorio)'), (vieja) => {
    if (!cuaderno.tiene || cuaderno.visible('cerro')) return vieja();
    conciencia.pensar('Todavía no. La lista dice otra cosa primero.', { id: 'h:reja' });
    return `La reja de la boca está amarrada con alambre. En el fierro, alguien rayó con una llave: «primero lo de la lista».\nTu cuaderno dice: «${cuaderno.actual()?.texto || '…'}».`;
  });
  // ------------------------------------------------------------------ los lugares del recuerdo 2
  enganchar(cosas('cine', 'mirar la película'), (vieja) => {
    if (!toca('cine')) return vieja();
    f.cine = true;
    alguien?.anotar('cine', 'En el Cine Rex: un hombre con su abrigo firma la admisión del sanatorio. Admisión voluntaria. Nadie lo obliga.');
    conciencia.pensar('¿Estoy recordando, o me están enseñando qué recordar?', { id: 'alg:cine', ya: true });
    return 'Hoy la película es otra: la admisión del sanatorio.\nUn hombre con tu abrigo firma un papel. Sonríe. Nadie lo obliga.\nEn el formulario: «Admisión voluntaria · Sujeto 0317». Y tus dos iniciales.';
  });
  // bajo tierra, la radio baja sola a 66.0 y lee la carga del tren
  function enElMetro(dt) {
    if (!toca('metro') || f.metro || juego.zona !== 'metro' || juego.estado !== 'jugando') { f.metroT = 0; return; }
    f.metroT = (f.metroT || 0) + dt;
    if (f.metroT < 1.6) return;
    f.metro = true; juego.dial = 66.0; juego.radioApagada = false;
    cuaderno.frecuencia(66.0, 'se', 'bajo tierra, en el metro'); cuaderno.frecuencia(66.0, 'dice', '0317. Destino: sanatorio');
    hud.limpiar(); hud.decir('La radio baja sola a 66.0. Bajo tierra se oye limpia: una voz lee números de carga.\n«…cero tres cero uno… cero tres uno seis… cero tres uno siete. Destino: sanatorio».', 7);
    conciencia.pensar('Cero tres uno siete. Lo dijo como se dice el número de un bulto.', { id: 'h:metro' });
  }

  // ------------------------------------------------------------------ los lugares del recuerdo 3
  enganchar(cosas('radio', 'hablar por el micrófono'), (vieja) => {
    const r = vieja();
    if (!toca('mensaje')) return r;
    f.mensaje = true;
    cuaderno.frecuencia(31.7, 'dice', 'la transmito yo');
    alguien?.anotar('radio', 'En la radio 31.7, una cinta «0316 → 0317»: el anterior lee la misma lista, con su voz cansada.');
    conciencia.pensar('La frecuencia muerta soy yo, hablando solo.\nY alguien lo graba.', { id: 'h:mensaje' });
    return 'Dices tu nombre. La radio lo repite un segundo tarde, con tu voz.\nEn la consola hay una cinta puesta: «0316 → 0317». La pones.\nEs tu voz, más cansada, leyendo esta misma lista: «…buscar al niño… el reloj… los columpios… ir a ver a papá…».';
  });
  const papa = (vieja) => {
    const r = vieja();
    if (!toca('papa')) return r;
    f.papa = true;
    cuaderno.frecuencia(31.7, 'se', 'en el baño de la plaza sur');
    alguien?.anotar('nichos', 'Los nichos: «ir a ver a papá» lleva a un nicho con su nombre raspado y flores frescas. Abajo, a lápiz: «Baño Plaza Sur · 03:17».');
    conciencia.pensar('Vine a ver a mi papá. Traje las flores que ya estaban.', { id: 'h:papa' });
    return `${r}\nNo hay ningún papá. El nombre está raspado. Abajo, a lápiz: «Baño Plaza Sur · 03:17».`;
  };
  enganchar(cosas('ciudad', 'leer la lápida'), papa);
  enganchar(cosas('ciudad', 'mirar los nichos'), papa);
  // los televisores: con el casete, el niño que vuelve al baño (cuenta aunque su línea no toque todavía)
  enganchar(cosas('ciudad', 'mirar los televisores'), (vieja) => {
    const tenia = !!lleva.casete, r = vieja();
    if (!tenia || lleva.casete) return r;
    f.casete = true;
    return 'En todas las pantallas: un niño en este mismo baño, meando en el muro. Eres tú.\nAl final el niño mira a la cámara, se sube el cierre y vuelve a entrar.\nSiempre vuelve.';
  });
  // ------------------------------------------------------------------ antes del portón
  enganchar(interaccion.depurar.filter((c) => c.zona === 'ciudad' && ['tocarle el hombro', 'mostrarle la foto', 'mirarla a la cara'].includes(etiq(c))), (vieja, c) => {
    if (!lleva.foto || f.mostrar || etiq(c) !== 'mostrarle la foto') return vieja();
    vieja(); f.mostrar = true;
    conciencia.pensar('Me reconoció. No sé si eso es bueno.', { id: 'h:mostrar' });
    return 'Mira la foto mucho rato, sin darse vuelta.\n«Ese eres tú. Antes de la fábrica. Tenías otra cara: la tuya».\n«Ya no te va a servir. Llévatela igual».';
  });
  enganchar(cosas('ciudad', 'confesarte'), (vieja) => {
    const r = vieja();
    f.confeso = true;
    if (!toca('confesarme')) return r;
    return `${r}\nAntes de que te pares, detrás de la rejilla: «Ellos escuchan en el trece nueve. Como yo».`;
  });

  // ------------------------------------------------------------------ la última hoja (el núcleo de R9, después de callar)
  //   «Escribirle al que viene» → RECONOCIMIENTO · «Arrancar la lista» (sólo con las siete hojas sueltas) → RECHAZO
  function pedirUltimaHoja() {
    if (juego.ultimaHoja || f.hojaT > 0 || juego.enPapel) return;
    cuaderno.anotar('si', 'me callé');   // la lista decía que contestara
    if (lleva.foto) cuaderno.anotar('entregar', 'no se la di');
    f.hojaT = 1.8;
  }
  // la bandeja de los moldes (r9.js): la foto se queda en la fábrica
  function entregarFoto() {
    if (!lleva.foto || juego.fotoEntregada) return false;
    lleva.foto = false; juego.fotoEntregada = true;
    conciencia.pensar('Era lo único que no fabricaron ellos.\nY se la di, porque la lista lo decía.', { id: 'h:entregar', ya: true });
    return true;
  }
  let fotoAlQueViene = false;   // «Escribirle al que viene, y dejarle la foto»: la próxima noche empieza con ella
  function abrirUltimaHoja() {
    if (juego.ultimaHoja || !papeles) return;
    // arrancar la lista pide las dos cosas que no fabricaron: las hojas del anterior y la foto
    const todas = cuaderno.hojas >= HOJAS.length, conFoto = !!lleva.foto;
    const falta = !todas ? 'Faltan hojas. Alguien arrancó el final de este cuaderno.' : !conFoto ? 'Sin la foto no tengo cómo probar que esta lista no es mía.' : '';
    const opciones = [{ texto: conFoto ? 'Escribirle al que viene, y dejarle la foto' : 'Escribirle al que viene', accion: () => elegirHoja('dejar') }];
    if (todas && conFoto) opciones.push({ texto: 'Arrancar la lista', accion: () => elegirHoja('arrancar') });
    opciones.push({ texto: 'Dejarla en blanco', accion: () => elegirHoja('blanco') });
    papeles.mostrar({ frase: 'Abriste el cuaderno en la última hoja.', clase: 'final papel rayado agujeros', html: ultimaHojaHtml({ falta }), opciones, casillas: true });
  }
  function elegirHoja(cual) {
    if (juego.ultimaHoja) return;
    juego.ultimaHoja = cual;
    hud.limpiar();
    if (cual === 'dejar' && lleva.foto) { fotoAlQueViene = true; hud.decir('Escribes con la letra que tienes, que es la de todos:\n«Contesta cuando llame. Pon la 94.3».\nDejas la foto entre las hojas, para que alguien sepa que hubo una cara antes de esta.', 6); }
    else if (cual === 'dejar') hud.decir('Escribes con la letra que tienes, que es la de todos:\n«Contesta cuando llame. Pon la 94.3».\nDejas el cuaderno sobre la consola. Alguien lo va a encontrar mojado.', 6);
    else if (cual === 'blanco') hud.decir('No escribes nada. Cierras el cuaderno.\nEl que viene va a empezar como tú: con la ropa mojada y una lista.', 6);
    else { hud.decir('Arrancas la lista. Se rompe fácil: estaba mojada desde siempre.\nPor primera vez no sabes qué viene ahora. Está bien.', 6); conciencia.pensar('No hay nada más que hacer hoy.\nNadie lo escribió.', { id: 'h:arrancar', ya: true }); }
  }

  // una hoja suelta de la basura: se lee en papel y se pega en el cuaderno
  function verNota(i) {
    if (!papeles) { if (cuaderno.hoja(i)) avisar(`Pegas la hoja suelta en el cuaderno (${cuaderno.hojas}/7)`); return; }
    papeles.mostrar({ frase: 'Una hoja arrancada de un cuaderno. Es tu letra.', html: notaHtml(i), escape: 0,
      opciones: [{ texto: 'Guardarla en el cuaderno', accion: () => { if (cuaderno.hoja(i)) avisar(`Pegas la hoja suelta en el cuaderno (${cuaderno.hojas}/7)`); } }] });
  }
  // la ficha del sanatorio: a máquina; se guarda en el cuaderno (y anota el canal 13.9)
  function verFicha(v) {
    const guardar = () => {
      cuaderno.guardarFicha(v);
      emisoras.anotar(13.9, 'texto'); cuaderno.frecuencia(13.9, 'de', 'mi ficha: «control continuo»');
      avisar('Guardas la ficha en el cuaderno');
    };
    if (!papeles) { guardar(); return; }
    papeles.mostrar({ frase: 'Estás leyendo tu ficha del sanatorio.', html: fichaHtml(v), escape: 0, opciones: [{ texto: 'Guardarla en el cuaderno', accion: guardar }] });
  }

  function pistasDeAhora() { const a = cuaderno.actual(); return (a && L[a.id]?.pistas) || null; }

  function html() {
    return cuaderno.html({ conocidas: emisoras.conocidas, inconsistencias: alguien?.depurar.inconsistencias || [], perdidas: juego.perdidas || [],
      halladas: juego.halladas, legado: !!juego.mensaje, ultima: juego.ultimaHoja, vueltas: (juego.vueltas || 0) + 1 });
  }
  // adentro (casa, radio, cine): lo que toca ahí, o salir a la calle si lo que sigue está afuera
  function objetivoInterior(zona) {
    const a = cuaderno.actual(), d = a && L[a.id];
    if (!cuaderno.tiene || !a) return null;
    const propio = d?.interior?.[zona]?.();
    if (propio) return propio;
    if (d?.interior && zona in d.interior) return null;
    return [`Cuaderno: «${a.texto}». Sal a la calle.`, posDe(cosas(zona, 'salir a la calle')[0])];
  }
  function reiniciar(motivo) {
    cuaderno.reiniciar(motivo);
    if (motivo !== 'final') return;
    // otra vuelta, otro sujeto: lo de los lugares vuelve a estar donde estaba
    for (const k of Object.keys(f)) delete f[k];
    lleva.cuadernoNino = false; if (alguien?.depurar.cuadernoMalla) alguien.depurar.cuadernoMalla.visible = true;
    // la foto: si se la dejaste al que viene, está entre las hojas; si no, vuelve detrás del candado
    lleva.foto = fotoAlQueViene; lleva.llave = false;
    if (fotoAlQueViene) cuaderno.anotar('foto', 'estaba entre las hojas'); else puerta?.cerrar?.();
    fotoAlQueViene = false;
    ultimaActual = cuaderno.actual();
  }

  // ------------------------------------------------------------------ las páginas: de a una, hacia el lado
  let pag = 0;
  function pagina(paso, abrirEn) {
    const libro = typeof document !== 'undefined' && document.getElementById('cuaderno');
    if (!libro) return false;
    const hojas = [...libro.querySelectorAll('.cu-pagina')], n = hojas.length;
    const antes = pag;
    pag = Math.max(0, Math.min(n - 1, abrirEn ?? pag + paso));
    if (abrirEn == null && pag === antes) return false;
    hojas.forEach((h, i) => { h.hidden = i !== pag; h.classList.remove('pasa-ad', 'pasa-at'); });
    const h = hojas[pag];
    if (abrirEn == null) { void h.offsetWidth; h.classList.add(pag > antes ? 'pasa-ad' : 'pasa-at'); (audio.papel || audio.tecla)?.(); }
    libro.querySelector('.cu-num').textContent = `${pag + 1} / ${n} · ${h.dataset.titulo}`;
    const [atras, adelante] = libro.querySelectorAll('.cu-flecha');
    atras.disabled = pag === 0; adelante.disabled = pag === n - 1;
    return true;
  }
  if (typeof document !== 'undefined') document.addEventListener('click', (e) => {
    const b = e.target.closest?.('.cu-flecha'); if (b) pagina(+b.dataset.paso);
  });
  // con el plano o el cuaderno abiertos, el aviso del lápiz no va encima
  function pausa(v) { if (caja) caja.style.visibility = v ? 'hidden' : ''; }
  // al abrir el cuaderno (J): en la página de lo que toca
  function abrirPagina() {
    if (typeof document === 'undefined') return;
    const hojas = [...document.querySelectorAll('#cuaderno .cu-pagina')];
    const i = hojas.findIndex((h) => h.hasAttribute('data-ahora'));
    pagina(0, i >= 0 ? i : 1);
  }
  return { cuaderno, objetivoInterior, actualizar, evento, pausa, pagina, pedirUltimaHoja, entregarFoto, elegirHoja, verNota, verFicha, abrirPagina, objetivo, numeros, permite, pistas: pistasDeAhora, siguiente, html, reiniciar,
    actual: () => cuaderno.actual()?.id || null, depurar: { L, f, P } };
}
