// La historia principal, contada por el cuaderno (docs/PLAN_CUADERNO.md, 01-12-2026). Cada línea de la lista lleva a
// un lugar. Este módulo sabe, para cada línea:
//   · cuándo se cumple (el estado del juego o un aviso de un lugar: main.js le pasa avisar(nombre, datos));
//   · adónde lleva (el objetivo de arriba, la marca roja y la emisora 66.0, que da el rumbo);
//   · qué piensa el protagonista si pasa rato perdido (guia.js);
//   · qué deja pasar: la sombra no habla, la mancha del baño no despierta y el portón no abre mientras falte lo anterior.
// Lo que se cumple antes de tiempo (la foto, el reloj) queda guardado y se tacha apenas su línea se pueda leer.
import * as THREE from 'three';
import { crearCuaderno, HOJAS, HOJA_LUGARES, notaHtml, fichaHtml, ultimaHojaHtml, papelHtml } from './cuaderno.js';

// Obedecer o torcer (02-12-2026): cada parada se cumple como dice la lista o a su manera. Lo torcido es lo único suyo:
// queda a lápiz en «Lo que hice yo», la capilla le pide confesarlo y lo que guarda aparece en la última hoja.
const A_TIEMPO = 90;   // segundos de calle con el cuaderno hasta el Kumon: llegar a la hora es torcer la rutina
// lo que dicen las cintas de los nichos: la primera noche, la del anterior; después, la que grabaste tú la noche antes
const CINTA_0316 = 'Al que venga: la lista no es tuya. Hazla igual, en orden. Lo único tuyo va a ser lo que hagas distinto.';
const MENSAJES = ['Ya voy para la casa. Guárdenme pan.', 'Al que venga: llega a tiempo. Una vez.', '(silencio)'];
// el sonido de la película del cine Rex, en dos frecuencias
const CINE_139 = ['(la banda sonora, con voz de noticiero) «El sujeto cero tres uno siete se presenta por su propia voluntad. Firma. Sonríe. Nadie lo obliga».',
  '«Admisión voluntaria. El sanatorio agradece su colaboración».'];
const CINE_943 = ['(la misma película, la voz del anterior) «Mira la mano que firma. No es la tuya: otro te la sostiene».',
  '«Te trajeron dormido. La sonrisa se la pusieron después. Yo también la vi».'];
// lo que dice 66.0 frente al Kumon: las tareas del niño
const SUMAS = ['(una voz de niño, despacio) «Tres más uno, cuatro. Tres más uno… cuatro».', '«Tres diecisiete más uno… profe, ese no está en el libro».',
  '«Cero tres uno seis, cero tres uno siete… ¿Viene mi papá?»'];
// lo que lee 66.0 en el archivo del sanatorio: en qué archivador está tu ficha (y qué guarda el último)
const ARCHIVO_66 = ['(números, como en el metro) «Cero tres uno siete. Archivador tres. Cajón diecisiete».',
  '«Archivador cuatro: los que vienen. Archivador tres, cajón diecisiete: el que está».'];
const PROFESORA = ['(una mujer, cansada, de delantal) «Ya se fue. Lo vino a buscar un señor con abrigo verde a las tres y cuarto».',
  '«Dijo que era el papá. Tenía tu voz. Llegó a la hora, por una vez».'];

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

export function crearHistoria({ juego, mision, inventario, interaccion, hud, audio, conciencia, emisoras, siniestro, ciudad, alguien, pistas, telefonos, puerta, detalles, papeles, lugares }) {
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
    dibujos: posDe(cosas('depto', 'mirar los dibujos')[0]),
  };
  const archivo3 = cosas('sanatorio', 'abrir el archivador 3')[0];   // 66.0 lee el número del archivador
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
      cumple: () => f.kumon, destino: () => P.kumon, nota: () => (f.kumonTarde ? 'otro llegó a la hora' : null),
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
      interior: { depto: () => (lleva.cuadernoNino ? ['Cuaderno: «Dejar su cuaderno en la casa (317)». En la mesa del comedor (E).', P.mesa]
        : !f.cuadernoDejado ? null
        : juego.modo317 ? ['En la pared del niño hay un dibujo que antes no estaba (E).', P.dibujoNuevo]
        : ['La radio de la mesa dijo «pon la misma»: sintoniza 31.7 y mira la pared del niño.', P.dibujoNuevo]) },
    },
    reloj: {
      cumple: () => f.reloj, destino: () => P.feria,
      donde: 'La feria está al oeste de la plaza central: el puesto de las radios.',
      lugar: 'la feria, al oeste: el puesto de las radios', frase: 'Tu reloj está en la feria, en el puesto de las radios. Ya está pagado.',
      nota: () => (f.relojTomado ? 'lo saqué yo' : null),
      pistas: ['La feria. Al oeste de la plaza central, una calle con toldos.', 'El puesto de las radios, en la feria. La vendedora tiene el reloj.'],
    },
    columpios: {
      cumple: () => f.columpios, destino: () => P.columpio,
      donde: 'Los columpios del sitio eriazo, junto a la feria. Empuja (E) con la radio en 71.3, el número del dibujo.',
      lugar: 'los columpios del sitio eriazo', frase: 'Los columpios, junto a la feria. Alguien cuenta hasta tres y nunca llega.',
      pistas: ['El niño cuenta en la radio, en el número del dibujo. Hay que empujar el columpio.', 'Radio en 71.3, frente al columpio del sitio eriazo, y empujar (E) tres veces.'],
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
      donde: () => (telefonos?.depurar.cabinas[1]?.estado === 'pide' ? 'Pide oír tu sombra: pon la radio en 71.3 y vuelve a levantar el auricular.' : 'La cabina roja junto al puente, al norte. Va a sonar.'),
      lugar: 'la cabina junto al puente', frase: 'Hay una cabina junto al puente. Va a sonar para ti.',
      pistas: ['Una cabina de teléfono junto al puente del canal.\nSi me acerco, va a sonar.', 'La cabina está al norte, a este lado del canal, junto al puente. Hay que contestar.'],
      nota: 'era yo, más cansado',
      alTachar: () => cuaderno.frecuencia(66.0, 'de', 'rayada en el vidrio de la cabina del puente'),
    },
    metro: {
      cumple: () => f.metro, destino: () => P.metro,
      donde: 'La boca del metro está junto a la plaza central. Abajo, sintoniza 66.0: bajo tierra se oye limpia.',
      lugar: 'el metro, junto a la plaza central', frase: 'Baja al metro. Bajo tierra, el sesenta y seis lee tu número.',
      pistas: ['El vidrio de la cabina decía sesenta y seis. Bajo tierra debería oírse.', 'Sintoniza 66.0 en el andén del metro. Cuando pasa el tren, se pierde.'],
      nota: '0317. Carga',
    },
    cine: {
      cumple: () => f.cine, destino: () => P.cine,
      donde: 'El cine Rex, al sureste de la plaza del baño. La lista dice que no.',
      lugar: 'el cine Rex, al sureste', frase: 'En el cine Rex pasan tu película. Ya empezó. Siempre ya empezó.',
      pistas: ['La lista dice que no vaya al cine. Por eso tengo que ir.', 'El cine Rex está al sureste, cerca de la plaza del baño. La película, frente a la pantalla.'],
      reescribe: () => (f.cineVersion === 94.3 ? 'fui igual. No firmé: me trajeron' : 'fui igual. Firmé.'),
      interior: { cine: () => [f.cineMudo && !f.cine139 && !f.cine943 ? 'Cuaderno: «NO ir al cine». La película no tiene sonido: frente a la pantalla, sintoniza 13.9 o 94.3. Después, mírala (E).'
        : 'Cuaderno: «NO ir al cine». Mira la película, frente a la pantalla (E).', P.pantalla] },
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
      donde: 'Los nichos del muro oeste. El tuyo tiene flores frescas; lo que dice debajo sólo se ve con la radio en 31.7.',
      lugar: 'los nichos del muro oeste', frase: 'Tu papá está en los nichos del muro oeste. El de las flores frescas.',
      pistas: ['Los nichos. Todo el muro del oeste está lleno de tumbas.', 'En el muro oeste, el nicho con flores rojas. Con la radio en 31.7, leer la lápida.'],
      reescribe: 'Ir a verme',
    },
    casete: {
      cumple: () => f.casete, destino: () => (lleva.casete ? P.tvs : P.autoCasete),
      donde: () => (lleva.casete ? (juego.teleBloqueada ? 'La vitrina, al suroeste del baño. Hay alguien pegado al vidrio: la radio vieja de la vitrina está en 94.3. Sintoniza 94.3 cerca y quítales la señal a las pantallas.' : 'Los televisores de la vitrina, al suroeste del baño.') : 'El casete está en un auto, al oeste del baño, cerca del Depto 317.'),
      lugar: 'la vitrina de los televisores, al suroeste', frase: 'El casete está en un auto, al oeste del baño. Los televisores de la vitrina lo esperan.',
      pistas: ['Un casete. Estaba en la radio de un auto, cerca de la casa.', 'Los televisores de la vitrina, al suroeste del baño. Hay que ponerles el casete.', 'El que está pegado a la vitrina vive de las pantallas, y las pantallas, de la radio vieja en 94.3. Sintoniza 94.3 cerca: tu radio les roba la señal.'],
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

  // lo que hizo fuera de la lista: a lápiz, en «Lo que hice yo»
  function torcer(id, texto) { if (cuaderno.torcer(id, texto)) avisar(`A lápiz, en «Lo que hice yo»: ${texto}`); }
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
      cuaderno.tachar(l.id, { nota: typeof d.nota === 'function' ? d.nota() : d.nota, reescribe: typeof d.reescribe === 'function' ? d.reescribe() : d.reescribe });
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

  function actualizar(dt, emisora, pj, mira) {
    if (!cuaderno.tiene && inventario.lleva.radio) dar();
    if (cuaderno.tiene && toca('kumon') && juego.zona === 'ciudad' && juego.estado === 'jugando') f.kumonT = (f.kumonT || 0) + dt;
    if (juego.zona === 'cine' && emisora && emisora.claridad >= 0.85) { if (emisora.f === 13.9) f.cine139 = true; if (emisora.f === 94.3) f.cine943 = true; }
    if (f.hojaT > 0 && (f.hojaT -= dt) <= 0) abrirUltimaHoja();
    enElMetro(dt, emisora); actualizarTintas(pj); quieto(dt, pj, mira);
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
    if (nombre === 'telefono' && datos?.k === 1 && cuaderno.visible('telefono')) f.tel2 = true;   // el anterior, en la cabina del puente
    if (nombre === 'telefono' && datos?.k === 0 && (datos.como === 'contestada' || datos.como === 'grabada')) {   // la mujer: el pan, el niño, 94.3
      cuaderno.anotar('pan', 'me lo guardó ella');
      cuaderno.frecuencia(94.3, 'de', 'la mujer, por teléfono: «la que oías de noche»');
      if (!cuaderno.hecho('kumon')) conciencia.pensar('Dijo «el niño». No dijo cómo se llama.\nYo tampoco me lo sé.', { id: 'h:nino' });
    }
    if (nombre === 'tren') {   // metro.js: se subió al tren aunque la lista decía que no
      torcer('metro', 'Me subí al tren. Mi asiento estaba tibio.');
      setTimeout(() => conciencia.pensar('Nadie me miró. Fue lo más parecido a llegar a casa.', { id: 'h:tren', ya: true }), 7500);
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
  // lo que suena en la radio por el lugar (emisoras.js: c.especial): las sumas del niño frente al Kumon, la profesora en
  // 101.7 si llegaste tarde, y el sonido de la película del cine en 13.9 y 94.3
  function radioLugar(pj) {
    const e = {};
    if (juego.zona === 'ciudad' && P.kumon && pj) {
      const d = Math.hypot(P.kumon.x - pj.x, P.kumon.z - pj.z);
      if (d < 14) {
        e[66.0] = { senal: Math.min(1, (1 - d / 14) * 1.8), lineas: SUMAS };
        if (f.kumonTarde && !cuaderno.hecho('casa')) e[101.7] = { senal: 1, lineas: PROFESORA };
      }
    }
    if (juego.zona === 'cine' && toca('cine')) { e[13.9] = { senal: 1, lineas: CINE_139 }; e[94.3] = { senal: 1, lineas: CINE_943 }; }
    if (juego.zona === 'sanatorio' && archivo3 && pj && archivo3.activo()) {
      const p = posDe(archivo3), d = Math.hypot(p.x - pj.x, p.z - pj.z);
      if (d < 8) e[66.0] = { senal: Math.min(1, (1 - d / 8) * 2), lineas: ARCHIVO_66 };
    }
    return e;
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
    if ((f.kumonT || 0) <= A_TIEMPO) {   // la lista dice «NO LLEGAR TARDE OTRA VEZ»: llegar a la hora es lo distinto
      torcer('kumon', 'Llegué a la hora al Kumon. Por primera vez. No había nadie igual.');
      conciencia.pensar('Llegué a la hora. No había nadie esperándome.\nA él tampoco lo esperaba nadie.', { id: 'h:kumon' });
      return `${r}\nSon las tres y cuarto en punto. El escalón está tibio, como si recién se hubieran parado. Te llevas el cuaderno: «Depto 317».`;
    }
    f.kumonTarde = true;
    conciencia.pensar('Llegué dos minutos tarde.\nPor dos minutos.', { id: 'h:kumon' });
    return `${r}\nNo hay ningún niño. Te lo llevas. En la etiqueta dice: «Depto 317».\nAdentro, una radio prendida en 101.7. Alguien habla del niño.`;
  });
  if (P.mesa) interaccion.agregar({ zona: 'depto', pos: P.mesa, radio: 2.2, prioridad: 1, activo: () => toca('casa') && lleva.cuadernoNino,
    etiqueta: 'dejar el cuaderno del niño en la mesa', accion: () => {
      f.cuadernoDejado = true; lleva.cuadernoNino = false; audio.tecla?.();
      return 'Lo dejas junto al plato limpio.\nLa radio de la mesa está en 31.7. Una voz de mujer, cansada: «Pon la misma, mi amor. Mira la pared del niño».';
    } });
  // ---- la tinta de 31.7: escritos que sólo se ven con la radio en esa frecuencia (en la casa, el dibujo; en los nichos, la lápida)
  function lienzoTinta(w, h, pintar) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  const tintas = [];
  function tinta(textura, w, h, x, y, z, ry, visible, suma = true) {   // suma: brillo sobre fondo oscuro; si no, trazo opaco (sobre algo claro)
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: textura, transparent: true, depthWrite: false, fog: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending }));
    m.position.set(x, y, z); m.rotation.y = ry; m.visible = false; m.renderOrder = 4; ciudad.grupo.parent?.add(m);
    tintas.push({ m, visible }); return m;
  }
  if (P.dibujos) {
    P.dibujoNuevo = { x: P.dibujos.x, z: P.dibujos.z + 1.0 };
    tinta(lienzoTinta(128, 96, (g) => {   // papá manejando de noche, la radio del auto en 71.3 (crayón que brilla)
      g.strokeStyle = '#e8d070'; g.lineWidth = 3; g.strokeRect(18, 44, 80, 28); g.beginPath(); g.arc(36, 76, 8, 0, 7); g.arc(84, 76, 8, 0, 7); g.stroke();
      g.beginPath(); g.arc(46, 34, 8, 0, 7); g.stroke(); g.fillStyle = '#6ae070'; g.fillRect(40, 44, 14, 22);
      g.fillStyle = '#ff6a50'; g.font = 'bold 18px sans-serif'; g.fillText('71.3', 60, 62); g.font = '11px sans-serif'; g.fillStyle = '#e8d070'; g.fillText('PAPA', 8, 16);
    }), 1.4, 1.05, P.dibujos.x + 1.06, 1.5, P.dibujos.z + 1.0, -Math.PI / 2, () => juego.zona === 'depto' && juego.modo317 && f.cuadernoDejado);
    interaccion.agregar({ zona: 'depto', pos: P.dibujoNuevo, radio: 2.0, prioridad: 1, activo: () => juego.modo317 && f.cuadernoDejado && !f.casa,
      etiqueta: 'mirar el dibujo que apareció', accion: () => {
        f.casa = true;
        cuaderno.frecuencia(71.3, 'de', 'un dibujo del niño (sólo se ve en 31.7): la radio del auto de papá');
        conciencia.pensar('En el dibujo, papá tiene mi abrigo.', { id: 'h:casa' });
        return 'Con la radio en 31.7, en la pared del niño brilla un dibujo que antes no estaba: papá manejando de noche. La radio del auto dice 71.3.\nCon letra de niño: «papá pone su canal cuando vuelve».';
      } });
  }
  if (P.lapida) {
    const NX = P.lapida.x - 1.9;
    tinta(lienzoTinta(160, 48, (g) => { g.fillStyle = '#9a0d06'; g.font = 'italic bold 17px sans-serif'; g.textAlign = 'center'; g.fillText('Baño Plaza Sur · 03:17', 80, 30);
      g.strokeStyle = 'rgba(154,13,6,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(14, 38); g.lineTo(146, 36); g.stroke(); }),
      0.9, 0.27, NX + 0.665, 1.24, P.lapida.z, Math.PI / 2, () => juego.zona === 'ciudad' && juego.modo317 && Math.hypot(P.lapida.x - (juego.pj?.x ?? 999), P.lapida.z - (juego.pj?.z ?? 999)) < 14, false);
  }
  function actualizarTintas(pj) { juego.pj = pj; for (const t of tintas) t.m.visible = t.visible(); }
  // la feria: la vendedora te entrega el reloj («ya está pagado»: lo de la lista). O sacas tú el que el anterior escondió en
  // la radio que no suena (la del puesto de las cabezas, sin perilla: su hoja 6 la cuenta): eso es torcer
  enganchar(cosas('ciudad', 'mirar las radios'), (vieja) => {
    const r = vieja();
    if (f.reloj || !cuaderno.visible('reloj')) return r;
    return `${r}\nLa vendedora tapa el reloj con la mano: «Se lo entrego yo, joven. Ya está pagado».\nEn cada puesto de la feria hay una radio. Una no suena.`;
  });
  const muda = lugares?.depurar.radioMuda;
  if (muda) interaccion.agregar({ zona: 'ciudad', pos: muda, radio: 1.8, prioridad: 1,
    etiqueta: () => (!f.reloj && cuaderno.visible('reloj') ? 'abrir la radio que no suena' : 'mirar la radio que no suena'),
    accion: () => {
      if (f.reloj || !cuaderno.visible('reloj')) return 'Una radio sin perilla, entre las cabezas de muñeca. Quedó un poco más arriba de 31.7.\nNo hay estática: hay silencio. Un silencio limpio, como una pieza vacía.';
      f.reloj = true; f.relojTomado = true; cuaderno.iniciales = true; audio.tecla?.();
      torcer('reloj', 'No esperé a que me lo entregaran: saqué el reloj que el anterior escondió en la radio que no suena.');
      conciencia.pensar('Nadie me lo entregó. Lo saqué yo.\nEs la primera cosa que tengo que no estaba pagada.', { id: 'h:reloj', ya: true });
      return 'La radio no tiene perilla y no suena: ni estática. La abres por atrás. No hay pilas ni tubos.\nAdentro, envuelto en diario, un reloj igual al del mesón. Atrás, tus dos iniciales y, raspado con un clavo: «0316».\nPor un segundo marca 3:18. Después, 3:17. La vendedora, sin darse vuelta: «Ese no estaba pagado, joven».';
    } });
  enganchar(cosas('ciudad', 'hablarle a la vendedora'), (vieja) => {
    if (f.reloj || !cuaderno.visible('reloj')) return vieja();
    f.reloj = true; cuaderno.iniciales = true;
    return '«¿Viene por el reloj? Ya está pagado. Usted ya pagó. Hace años».\nTe lo pasa sin mirarte. Atrás tiene dos iniciales: las tuyas.\n«Su señora vino a preguntar por usted. Dijo que la llamara».';
  });
  // el columpio: hay que empujarlo tres veces con la radio en 71.3; el niño cuenta y, por primera vez, llega al tres
  enganchar(cosas('ciudad', 'tocar el columpio'), (vieja) => {
    if (!toca('columpios')) return vieja();
    const col = lugares?.depurar.columpios;
    if (col) col.empuje = Math.min(0.95, (col.empuje || 0) + 0.4);
    audio.chirrido?.();
    if (juego.radioApagada || Math.abs(juego.dial - 71.3) > 0.4) {
      f.empujes = 0;
      return 'Empujas el columpio. Va y viene, cruje. Llueve.\nLa radio chisporrotea: setenta y algo. Algo cuenta, muy bajo. Pon el número del dibujo y vuelve a empujar.';
    }
    f.empujes = (f.empujes || 0) + 1; audio.susurro?.(0.8);
    if (f.empujes === 1) return 'Empujas. En 71.3, una voz de niño, contenta: «uno…».';
    if (f.empujes === 2) return 'Empujas más fuerte. «…dos…». Siempre se cortaba aquí.';
    f.columpios = true;
    cuaderno.frecuencia(71.3, 'se', 'frente a la plaza del baño');
    return 'Empujas una tercera vez. «…¡tres!». Por primera vez llega al tres.\nDespués, en voz baja: «papá, te espero frente al baño, donde se ve la plaza».\nLa lista ya pasó a lo que sigue. El columpio no se detiene.';
  });

  // quedarse quieto donde la lista dice que sigas (IDEAS_ESCENAS, F): el columpio después del «tres», con 71.3; la sombra,
  // mirada de frente un buen rato aunque la lista dice «no mirarla mucho». escenaPropia: la sombra que persigue espera (main.js)
  const ry0 = m0.fija.rotation.y, n0 = new THREE.Vector3(Math.sin(ry0), 0, Math.cos(ry0)), t0 = new THREE.Vector3(Math.cos(ry0), 0, -Math.sin(ry0));
  const dirCam = new THREE.Vector3(), baseSombra = m0.fija.position.clone();
  // la sombra del muro da un paso al costado (saliendo de detrás tuyo), se queda de espaldas y vuelve: 4 s
  function moverSombra(dt) {
    if (!(f.saludoT > 0)) return;
    f.saludoT -= dt;
    const u = 4 - Math.max(0, f.saludoT), k = u < 1 ? u : u > 3 ? 4 - u : 1, e = k * k * (3 - 2 * k);
    m0.fija.position.copy(baseSombra).addScaledVector(t0, 1.4 * e * (f.saludoLado || 1));
    m0.fija.material.emissiveIntensity = 1 + 2 * e;   // mientras se mueve, se ve más
    if (f.saludoT <= 0) { m0.fija.position.copy(baseSombra); m0.fija.scale.x = 1; m0.fija.material.emissiveIntensity = 1; }
  }
  function quieto(dt, pj, mira) {
    juego.escenaPropia = false;
    moverSombra(dt);
    if (juego.zona !== 'ciudad' || juego.estado !== 'jugando' || !pj) return;
    const parado = (juego.quietoT || 0) > 0.25;
    if (f.columpios && !f.cuatro && P.columpio) {
      const cerca = Math.hypot(P.columpio.x - pj.x, P.columpio.z - pj.z) < 5 && !juego.radioApagada && Math.abs(juego.dial - 71.3) < 0.4;
      juego.escenaPropia = cerca;
      f.colT = cerca && parado ? (f.colT || 0) + dt : 0;
      const col = lugares?.depurar.columpios;
      if (f.colT > 0 && col) col.empuje = Math.max(col.empuje || 0, 0.55);   // mientras te quedas, sigue solo
      if (f.colT > 9) {
        f.cuatro = true; audio.susurro?.(1);
        hud.limpiar(); hud.decir('Te quedas. El columpio sigue solo, como si alguien lo empujara.\nEn 71.3, la voz del niño, despacio: «…cuatro». Nunca había llegado al cuatro.', 7);
        torcer('columpios', 'Me quedé en el columpio después del tres. El niño contó hasta cuatro.');
      }
    }
    if (mision.paso >= 2 && !f.saludo && m0.fija.visible) {
      const d = Math.hypot(m0.pos.x - pj.x, m0.pos.z - pj.z);
      if (!parado) f.sombraMovida = true;   // después de la escena: si no, contaría el rato del vómito
      let mirando = false;
      if (mira && d < 9) { mira.getWorldDirection(dirCam); mirando = dirCam.x * n0.x + dirCam.z * n0.z < -0.7; }
      if (f.sombraMovida && mirando) juego.escenaPropia = true;
      f.sombraT = f.sombraMovida && parado && mirando ? (f.sombraT || 0) + dt : 0;
      if (f.sombraT > 10) {
        f.saludo = true; f.saludoT = 4; m0.fija.scale.x = -1; audio.latido?.(0.9);
        f.saludoLado = (pj.x - m0.pos.x) * t0.x + (pj.z - m0.pos.z) * t0.z > 0 ? -1 : 1;   // hacia donde no la tapas
        hud.limpiar(); hud.decir('Te quedas mirándola, aunque la lista dice que no.\nTu sombra da un paso al costado y se pone de espaldas. Tú no te moviste.', 6);
        torcer('sombra', 'Miré mi sombra mucho rato, aunque la lista decía que no. Se movió antes que yo.');
      }
    }
  }

  // la boca del cerro espera a la lista (si no, se llega al sanatorio sin el número y no se entiende qué hacer)
  enganchar(cosas('ciudad', 'subir al cerro (el sanatorio)'), (vieja) => {
    if (!cuaderno.tiene || cuaderno.visible('cerro')) return vieja();
    conciencia.pensar('Todavía no. La lista dice otra cosa primero.', { id: 'h:reja' });
    return `La reja de la boca está amarrada con alambre. En el fierro, alguien rayó con una llave: «primero lo de la lista».\nTu cuaderno dice: «${cuaderno.actual()?.texto || '…'}».`;
  });
  // ------------------------------------------------------------------ los lugares del recuerdo 2
  enganchar(cosas('cine', 'mirar la película'), (vieja) => {
    if (!toca('cine')) return vieja();
    // la película no tiene sonido: se oye en la radio, en dos versiones. Sin oír ninguna, la primera vez no cuenta.
    if (!f.cine139 && !f.cine943 && !f.cineMudo) {
      f.cineMudo = true;
      return 'La película no tiene sonido. Abajo, en la pantalla, una línea blanca: «SONIDO EN FM · 13.9 · 94.3».\nUn hombre con tu abrigo firma un papel.';
    }
    if ((f.cine139 || f.cine943) && papeles && !f.cineVersion) {
      const anotar = (v) => {
        f.cineVersion = v; f.cine = true;
        alguien?.anotar('cine', v === 94.3 ? 'En el Cine Rex, dos versiones: en 13.9 firmo por mi voluntad; en 94.3 me trajeron dormido. Anoté la segunda.'
          : 'En el Cine Rex: un hombre con su abrigo firma la admisión del sanatorio. Admisión voluntaria. Nadie lo obliga.');
        if (v === 94.3) torcer('cine', 'En el cine anoté la otra versión: no firmé, me trajeron dormido.');
        conciencia.pensar('¿Estoy recordando, o me están enseñando qué recordar?', { id: 'alg:cine', ya: true });
      };
      const opciones = [];
      if (f.cine139) opciones.push({ texto: 'Anotar lo que dice 13.9: «firmé yo»', accion: () => anotar(13.9) });
      if (f.cine943) opciones.push({ texto: 'Anotar lo que dice 94.3: «me trajeron dormido»', accion: () => anotar(94.3) });
      papeles.mostrar({ frase: 'La admisión del sanatorio, en la pantalla del Rex. ¿Qué anotas en el cuaderno?', escape: 0, opciones,
        html: papelHtml('Un hombre con tu abrigo firma un papel y sonríe.\nEn el formulario: «Admisión voluntaria · Sujeto 0317».'
          + (f.cine139 && f.cine943 ? '\nEn 13.9 dicen que nadie lo obligó. En 94.3, que lo trajeron dormido.' : ''), 'cine') });
      return null;
    }
    f.cine = true;
    alguien?.anotar('cine', 'En el Cine Rex: un hombre con su abrigo firma la admisión del sanatorio. Admisión voluntaria. Nadie lo obliga.');
    conciencia.pensar('¿Estoy recordando, o me están enseñando qué recordar?', { id: 'alg:cine', ya: true });
    return 'Hoy la película es otra: la admisión del sanatorio.\nUn hombre con tu abrigo firma un papel. Sonríe. Nadie lo obliga.\nEn el formulario: «Admisión voluntaria · Sujeto 0317». Y tus dos iniciales.';
  });
  // bajo tierra hay que sintonizar 66.0 (nadie la pone por ti); el tren que pasa tapa la señal. Pistas, de menos a más.
  function enElMetro(dt, emisora) {
    if (!toca('metro') || f.metro || juego.zona !== 'metro' || juego.estado !== 'jugando') { f.metroT = 0; return; }
    f.metroT = (f.metroT || 0) + dt;
    if (emisora?.f === 66.0 && emisora.claridad >= 0.85) {
      f.metro = true;
      cuaderno.frecuencia(66.0, 'se', 'bajo tierra, en el metro'); cuaderno.frecuencia(66.0, 'dice', '0317. Destino: sanatorio');
      hud.limpiar(); hud.decir('Bajo tierra, 66.0 se oye limpia: una voz lee números de carga.\n«…cero tres cero uno… cero tres uno seis… cero tres uno siete. Destino: sanatorio».', 7);
      conciencia.pensar('Cero tres uno siete. Lo dijo como se dice el número de un bulto.', { id: 'h:metro' });
      return;
    }
    if (f.metroT > 8 && !f.metroP1) { f.metroP1 = true; conciencia.pensar('El vidrio de la cabina decía sesenta y seis.\nBajo tierra debería oírse.', { id: 'h:metro1', ya: true }); }
    if (f.metroT > 22 && !f.metroP2) { f.metroP2 = true; hud.limpiar(); hud.decir('La radio chisporrotea en los sesenta. Algo lee números, muy cerca.', 4); }
    if (f.metroT > 40 && !f.metroP3) { f.metroP3 = true; hud.limpiar(); hud.decir('Sintoniza 66.0 aquí abajo: Z / X (o LB / RB en el mando). Cuando pasa el tren, se pierde.', 6); }
  }
  function objetivoMetro() {
    if (!toca('metro') || f.metro) return null;
    return ['Cuaderno: «Bajar al metro. NO subir al tren». Sintoniza 66.0 en el andén: bajo tierra se oye limpia.', null];
  }

  // ------------------------------------------------------------------ los lugares del recuerdo 3
  // el micrófono: lo que grabas queda en una cinta que la noche siguiente suena en los nichos
  enganchar(cosas('radio', 'hablar por el micrófono'), (vieja) => {
    const r = vieja();
    if (!toca('mensaje')) return r;
    const grabar = (k) => {
      f.mensaje = true; juego.cintaGrabada = k;
      cuaderno.frecuencia(31.7, 'dice', 'la transmito yo');
      alguien?.anotar('radio', 'En la radio 31.7, una cinta «0316 → 0317»: el anterior lee la misma lista, con su voz cansada.');
      conciencia.pensar('La frecuencia muerta soy yo, hablando solo.\nY alguien lo graba.', { id: 'h:mensaje' });
      if (k === 1) torcer('mensaje', 'Le grabé al que viene: «Llega a tiempo. Una vez».');
      if (k === 2) torcer('mensaje', 'Frente al micrófono me quedé callado. Grabé el silencio.');
      hud.limpiar();
      hud.decir(`${k === 2 ? 'No dices nada. La cinta graba igual: tu respiración.' : `Dices: «${MENSAJES[k]}». La radio lo repite un segundo tarde, con tu voz.`}\nEn la consola hay otra cinta: «0316 → 0317». Es tu voz, más cansada, leyendo esta misma lista.`, 8);
    };
    if (!papeles) { grabar(0); return null; }
    papeles.mostrar({ frase: 'El micrófono de la consola. La luz de AL AIRE está prendida. La cinta corre.', escape: 0,
      html: papelHtml('Grabar el mensaje para la casa.\n(lo que grabes se queda en una cinta: alguien la va a oír)', 'micro'),
      opciones: [{ texto: `«${MENSAJES[0]}»`, accion: () => grabar(0) }, { texto: `«${MENSAJES[1]}»`, accion: () => grabar(1) },
        { texto: '(quedarte callado)', accion: () => grabar(2) }] });
    return null;
  });
  // los nichos: el tuyo se reconoce por las flores; lo escrito debajo, sólo con la tinta de 31.7
  const papa = (vieja, c) => {
    const r = vieja();
    if (!toca('papa')) return r;
    if (etiq(c) !== 'leer la lápida') return `${r}\nUno tiene flores frescas, más al sur. Ese es el que buscas.`;
    if (!juego.modo317) return `${r}\nDebajo del nombre raspado hay algo escrito y borrado. Con la radio en 31.7, quizás se lea.`;
    f.papa = true;
    cuaderno.frecuencia(31.7, 'se', 'en el baño de la plaza sur');
    alguien?.anotar('nichos', 'Los nichos: «ir a ver a papá» lleva a un nicho con su nombre raspado y flores frescas. Abajo, a lápiz: «Baño Plaza Sur · 03:17».');
    conciencia.pensar('Vine a ver a mi papá. Traje las flores que ya estaban.', { id: 'h:papa' });
    // entre las flores, una cinta: la primera noche, la del anterior; después, la que tú grabaste la noche antes
    const cinta = juego.cintaAnterior == null ? `con la voz cansada del anterior: «${CINTA_0316}»`
      : juego.cintaAnterior === 2 ? 'con tu voz de anoche. No dice nada: se te oye respirar, y la cinta se acaba.'
        : `con tu voz de anoche: «${MENSAJES[juego.cintaAnterior]}»`;
    setTimeout(() => { hud.limpiar(); hud.decir(`Entre las flores hay una cinta. Tu radio la toca sola, ${cinta}`, 8); }, 5200);
    return `${r}\nNo hay ningún papá. El nombre está raspado. Con la radio en 31.7, debajo aparece una letra a lápiz: «Baño Plaza Sur · 03:17».`;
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
  // la puerta del candado: sacar la foto (lo de la lista) o, antes, apagar las radios una por una y oír tu nombre a medias
  enganchar(interaccion.depurar.filter((c) => c.zona === 'ciudad' && P.puerta && c.pos === P.puerta), (vieja, c) => {
    if (etiq(c) !== 'abrir el candado con la llave' || !papeles) return vieja();
    const encontraste = (r) => String(r || '').split('\n').slice(-2).join('\n');   // «Encontraste: …»
    papeles.mostrar({ frase: 'El candado cede. Adentro, cientos de radios en el suelo, todas en 31.7, muy fuerte. Sobre una silla, una foto.', escape: 0,
      html: papelHtml('Sacar la foto.\n(las radios del cuarto suenan todas juntas, en 31.7)', 'candado'),
      opciones: [
        { texto: 'Sacar la foto', accion: () => { const r = vieja(); hud.limpiar(); hud.decir(r, 7); } },
        { texto: 'Apagar las radios primero, una por una', accion: () => {
          f.radiosApagadas = true;
          for (let k = 0; k < 6; k++) setTimeout(() => audio.tecla?.(), 250 + k * 420);
          const r = vieja();
          torcer('foto', 'Antes de sacar la foto apagué las radios, una por una. Alguien dijo mi nombre a medias: «R…».');
          hud.limpiar(); hud.decir(`Apagas las radios una por una. Clic. Clic. El cuarto se va quedando callado.\nCon la última, debajo de la estática, una voz de mujer dice tu nombre: «R…». Se corta.\n${encontraste(r)}`, 9);
        } },
      ] });
    return null;
  });
  enganchar(interaccion.depurar.filter((c) => c.zona === 'ciudad' && ['tocarle el hombro', 'mostrarle la foto', 'mirarla a la cara'].includes(etiq(c))), (vieja, c) => {
    if (!lleva.foto || f.mostrar || etiq(c) !== 'mostrarle la foto') return vieja();
    vieja(); f.mostrar = true;
    if (en943()) return viejaNombre();
    conciencia.pensar('Me reconoció. No sé si eso es bueno.', { id: 'h:mostrar' });
    return 'Mira la foto mucho rato, sin darse vuelta.\n«Ese eres tú. Antes de la fábrica. Tenías otra cara: la tuya».\n«Ya no te va a servir. Llévatela igual».\nDespués murmura algo más, en un número que tu radio casi encuentra: «noventa y…».';
  });
  // con la radio en 94.3 (la voz que oías de noche) se le entiende: casi dice tu nombre. Se puede volver a mostrársela
  const en943 = () => !juego.radioApagada && Math.abs(juego.dial - 94.3) < 0.4;
  function viejaNombre() {
    f.vieja943 = true; audio.latido?.(0.8);
    torcer('mostrar', 'Le mostré la foto con 94.3 puesta. Casi dijo mi nombre: «R…».');
    conciencia.pensar('Casi. Una letra. Es más de lo que me dejó la lista.', { id: 'h:mostrar943', ya: true });
    return 'Mira la foto mucho rato. Con tu radio en 94.3 por fin se le entiende: habla con la voz de la radio, la que oías de noche.\n«Ese eres tú. Antes de la fábrica. Te llamabas R…».\nLa radio chilla y se corta justo ahí. «…no se lo digas a la lista».';
  }
  for (const v of siniestro.depurar.viejas || []) interaccion.agregar({ zona: 'ciudad', pos: () => v.espalda.position, radio: 2.6, prioridad: 1,
    activo: () => f.mostrar && !f.vieja943 && !!lleva.foto && !v.girada && v.espalda.visible && en943(),
    etiqueta: 'mostrarle la foto otra vez', accion: () => viejaNombre() });
  // la capilla: el cura escucha en 13.9 y pide lo que hiciste fuera de la lista. Confesarlo es entregarlo.
  enganchar(cosas('ciudad', 'confesarte'), (vieja) => {
    const propios = cuaderno.desvios.filter((d) => !d.confesado);
    if (!toca('confesarme') || !propios.length || !papeles || f.confeso) { const r = vieja(); f.confeso = true; return toca('confesarme') ? `${r}\nAntes de que te pares, detrás de la rejilla: «Ellos escuchan en el trece nueve. Como yo».` : r; }
    const listo = (texto) => { f.confeso = true; vieja(); hud.limpiar(); hud.decir(texto, 7); };
    const opciones = propios.slice(0, 3).map((d) => ({ texto: `Confesar: «${d.texto}»`, accion: () => {
      cuaderno.confesar(d.id); avisar('Lo confesado se tacha en «Lo que hice yo»', true);
      listo('Detrás de la rejilla, la radio en 13.9: «Gracias. Queda registrado. Ya no es suyo».\nSales con el cuaderno más liviano.');
    } }));
    if (propios.length > 1) opciones.push({ texto: 'Confesarlo todo', accion: () => {
      propios.forEach((d) => cuaderno.confesar(d.id)); avisar('Lo confesado se tacha en «Lo que hice yo»', true);
      listo('Detrás de la rejilla, la radio en 13.9: «Gracias. Todo queda registrado. Puede ir en paz al portón».\nEn el cuaderno, tus líneas a lápiz quedan tachadas.');
    } });
    opciones.push({ texto: '(callar)', accion: () => {
      torcer('confesarme', 'En la capilla no confesé nada.');
      listo('No dices nada. Detrás de la rejilla, muy bajo, otra voz: «Bien. Ellos escuchan en el trece nueve. Como yo».');
    } });
    papeles.mostrar({ frase: 'El confesionario. Detrás de la rejilla, una radio en 13.9.', escape: opciones.length - 1, opciones,
      html: papelHtml('«Cuénteme lo que hizo hoy y no estaba en su lista».\nEn tu cuaderno, a lápiz:\n' + propios.map((d) => '— ' + d.texto).join('\n'), 'capilla') });
    return null;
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
    const conFoto = !!lleva.foto;
    const opciones = [{ texto: conFoto ? 'Escribirle al que viene, y dejarle la foto' : 'Escribirle al que viene', accion: () => elegirHoja('dejar') },
      { texto: 'Dejarla en blanco', accion: () => elegirHoja('blanco') }];
    papeles.mostrar({ frase: 'Abriste el cuaderno en la última hoja.', clase: 'final papel rayado agujeros', html: ultimaHojaHtml({ propio: cuaderno.desvios }), opciones, casillas: true });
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
      opciones: [{ texto: 'Guardarla en el cuaderno', accion: () => { if (cuaderno.hoja(i)) { avisar(`Pegas la hoja suelta en el cuaderno (${cuaderno.hojas}/7)`); if (cuaderno.hojas >= HOJAS.length) desbloquear318(); } } }] });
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

  // ------------------------------------------------------------------ las siete hojas del anterior, en los lugares sin función
  const autosQuemados = interaccion.depurar.find((c) => c.zona === 'ciudad' && etiq(c) === 'mirar dentro del auto'
    && Math.hypot(posDe(c).x - (sitios.cercadas?.autos?.x ?? 44), posDe(c).z - (sitios.cercadas?.autos?.z ?? -44)) < 4);
  interaccion.agregar({ zona: 'ciudad', pos: { x: 7.6, z: 4.4 }, radio: 2.4, etiqueta: 'sentarte en la banca',
    accion: () => 'Te sientas. La plaza está vacía. El reloj de la esquina sigue en 03:17.' });
  const HOJA_EN = [
    [cosas('ciudad', 'mirar la ropa colgada'), 'En el bolsillo de un abrigo verde colgado, igual al tuyo, hay una hoja doblada.'],
    [autosQuemados ? [autosQuemados] : [], 'En la guantera del auto quemado hay una hoja doblada, seca. Lo único seco en la ciudad.'],
    [cosas('ciudad', 'golpear una puerta'), 'Por debajo de una de las puertas sale una hoja doblada, como si alguien la empujara desde adentro.'],
    [cosas('ciudad', 'sentarte en la banca'), 'Entre las tablas de la banca hay una hoja doblada, mojada por un lado.'],
    [cosas('ciudad', 'mirar bajo el paraguas'), 'Amarrada al mango del paraguas, con un elástico, hay una hoja doblada.'],
    [cosas('ciudad', 'mirar las cabezas'), 'Dentro de una de las cabezas de muñeca hay una hoja enrollada.'],
    [cosas('ciudad', 'mirar hacia arriba'), 'Al pie de la obra, entre los ladrillos, hay una hoja doblada. Arriba, el del tercer piso no se mueve.'],
  ];
  HOJA_EN.forEach(([lista, texto], i) => enganchar(lista, (vieja) => {
    const r = vieja();
    if (cuaderno.depurar.hojas.has(i) || f.hojaAbierta === i) return r;
    f.hojaAbierta = i; setTimeout(() => { if (f.hojaAbierta === i) f.hojaAbierta = null; }, 4000);
    verNota(i);
    return r ? `${r}\n${texto}` : texto;
  }));
  const posHoja = (i) => posDe(HOJA_EN[i][0][0]);
  // la que sigue (la primera que falta): adónde apunta 77.3
  function hojaCercana(pj) {
    if (juego.zona !== 'ciudad' || !pj) return null;
    const i = HOJAS.findIndex((_, k) => !cuaderno.depurar.hojas.has(k));
    const p = i >= 0 && posHoja(i);
    if (!p) return null;
    return { i, d: Math.hypot(p.x - pj.x, p.z - pj.z), lugar: HOJA_LUGARES[i], pag: [3, 8, 12, 19, 23, 31, 40][i] };
  }
  // las siete juntas: 31.8, un minuto después. Queda en la libreta y marcada en el dial.
  function desbloquear318() {
    emisoras.anotar(31.8, 'hojas');
    cuaderno.frecuencia(31.8, 'de', 'las siete hojas de 0316'); cuaderno.frecuencia(31.8, 'se', 'donde preguntan: el núcleo de R9');
    cuaderno.frecuencia(31.8, 'dice', 'nada. Un minuto después');
    avisar('Juntas, las siete hojas dicen un número: 31.8. Un minuto después de 31.7');
    conciencia.pensar('Treinta y uno ocho. Un minuto después de mí.\nDonde me pregunten, ahí lo voy a contestar.', { id: 'h:318', ya: true });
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
    m0.fija.scale.x = 1; m0.fija.position.copy(baseSombra);
    if (juego.cintaGrabada != null) { juego.cintaAnterior = juego.cintaGrabada; juego.cintaGrabada = null; }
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
  return { cuaderno, objetivoInterior, actualizar, evento, pausa, pagina, pedirUltimaHoja, entregarFoto, elegirHoja, hojaCercana, objetivoMetro, desbloquear318, verNota, verFicha, abrirPagina, objetivo, numeros, permite, pistas: pistasDeAhora, siguiente, html, reiniciar, radioLugar, torcer,
    actual: () => cuaderno.actual()?.id || null, depurar: { L, f, P } };
}
