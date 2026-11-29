// La conciencia del protagonista (historia, fases 1 y 2; ver docs/STORY_BIBLE.md y docs/MISSION_FLOW.md).
//   · Capítulos: se deducen del estado que ya existe (misión, zona, portón, final). Al cambiar, un rótulo y su pregunta.
//   · Pensamientos: frases cortas en cursiva clara (distintas de la radio y de los avisos). Llegan con los hechos de la
//     historia, al llegar a un lugar, al quedarse quieto, al sintonizar una emisora o desde el cuerpo. Nunca en una
//     persecución, nunca seguidos, nunca repetidos (se recuerdan entre muertes).
//   · El cuerpo: un estado de 0 a 5 que sigue a la historia (y a las muertes): textura y cojera (dano.js), tos, jadeo,
//     respiración y el vómito con sangre (una sola vez, tras huir de la pieza 12).
// No cambia misiones ni condiciones: sólo mira el estado y reacciona.
import * as THREE from 'three';
import { cine } from './cine.js';
import { HITOS } from './llolleo-topologia.js';
import { SO } from './sanatorio.js';
import { CO } from './cerro.js';

export const CAPITULOS = [
  ['El hombre desaparecido', '¿Qué me ocurrió?'],
  ['Tu sombra', '¿Por qué mi sombra sabe algo que yo no recuerdo?'],
  ['Una ciudad que te recuerda', '¿Quién era yo antes de despertar?'],
  ['Pieza 12', '¿Cuál de nosotros es el verdadero?'],
  ['La ciudad era una mancha', '¿Estoy dentro de la ciudad, o la ciudad está dentro de mí?'],
  ['Protocolo de nacimiento', '¿Para qué me fabricaron?'],
  ['03:18', '¿Puedo dejar de repetir lo que hicieron los anteriores?'],
];

// pensamientos al quedarse quieto, por etapa de la conciencia (1 desconcierto … 5 conciencia de ser hecho)
const QUIETO = {
  1: ['¿Dónde estoy?', 'Tengo la ropa húmeda.', 'No recuerdo haber entrado aquí.', '¿Por qué nadie ha venido a buscarme?',
    'Debo haber perdido el conocimiento.', 'Tengo frío.', 'Conozco esta calle. Creo.'],
  2: ['He estado aquí antes.', 'Sé lo que hay al final de esta calle.', '¿Cómo puedo recordarlo si nunca vine?',
    'Alguien me esperaba.', 'Esa ventana debería estar en otro piso.', 'Tengo hambre, pero pensar en comida me da náuseas.',
    'Me duele la mandíbula.', 'Creo que tenía un perro.'],
  3: ['La radio no me está guiando. Está comprobando algo.', '¿Por qué esa voz sabe lo que voy a hacer?',
    'La calle no cambió. Cambié yo de lugar.', '¿Y si la sombra no me sigue? Quizá soy yo quien la sigue.',
    'No sé cuál de las dos voces quiero creer.', 'Quisiera sentarme un momento.'],
  4: ['Ese hombre tenía mi cara.', 'No parecía sorprendido de verme.', '¿Cuál de los dos despertó primero?',
    'Mi cuerpo recuerda cosas que yo no.', '¿Cuántas veces he tenido este pensamiento?', 'Quizá recordar sea una forma de obedecer.',
    'Si él dormía, ¿quién estaba soñando?', 'Me gustaría volver a casa. Aunque no exista.'],
  5: ['No recuerdo haber nacido. Recuerdo despertar.', '¿Y si nunca hubo un antes?', '¿Quién decidió que esta era mi cara?',
    'Quizá esta ciudad no está vacía. Todavía no termina de existir.', '¿Soy un hombre que recuerda, o un recuerdo que cree ser un hombre?',
    'Si me hicieron para repetir una decisión, ¿puedo tomar otra?'],
};

// al despertar después de morir (por número de vuelta; luego al azar)
const DESPERTAR = ['Otra vez.', 'No recuerdo cerrar los ojos.', 'Esta vez había alguien junto a la puerta.', 'No he vuelto al principio.\nEl principio ha vuelto a mí.',
  'El baño huele peor que la última vez.', 'Sé dónde está la radio antes de verla.'];

// el cuerpo: al subir de estado
const CUERPO = {
  1: 'No estoy enfermo. Es este lugar.',
  2: 'Mi cuerpo sabe algo que yo todavía no sé.',
  3: 'No debería estar pasándome esto.',
  4: 'Quizá no me estoy muriendo. Quizá están dejando de fabricarme.',
  5: 'No sé cuánto de mí queda.',
};

export function crearConciencia({ ciudad, jugador, juego, mision, audio, hud, vomito, dano, sanatorio, escenas, director, voces }) {
  const caja = document.getElementById('pensamiento');
  const rotulo = document.getElementById('capitulo');
  const vistos = new Set();          // pensamientos ya mostrados (entre muertes también)
  const cola = [];
  let espera = 6, mostrando = 0, ultimo = '', quieto = 0, capituloVisto = -1, corriendoT = 0, tosT = 40, alientoT = 70;
  let estadoCuerpo = 0, vomitoSangre = false, jadeoT = 0;
  juego.muertes = juego.muertes ?? 0;

  // --------------------------------------------------- capítulos
  function capitulo() {
    if (juego.estado === 'final' || juego.estado === 'epilogo') return 6;
    if (juego.porton || juego.zona === 'fiesta' || juego.zona === 'pasillos' || juego.zona === 'r9') return 5;
    if (mision.paso >= 3) return 4;
    if (mision.paso === 2) return juego.zona === 'cerro' || juego.zona === 'sanatorio' ? 3 : 2;
    return mision.fase === 'sombra' || mision.fase === 'revela' ? 1 : 0;
  }
  // etapa de la conciencia: va con el capítulo, pero la desconfianza puede llegar antes (radio que anticipa, la ficha)
  function etapa(cap) {
    if (cap >= 5) return 5;
    if (cap === 4 || mision.depurar.pieza12) return 4;
    if (cap === 3 || sanatorio.depurar.s.ficha || mision.depurar.anticipo?.size) return 3;
    if (cap === 2) return 2;
    return 1;
  }

  // --------------------------------------------------- mostrar
  function pensar(texto, { id = texto, ya = false, seg } = {}) {
    if (vistos.has(id)) return false;
    vistos.add(id);
    // los de la historia van primero y se muestran pronto; los de ambiente esperan y caducan
    if (ya) cola.unshift({ texto, seg, ya: true, edad: 0 }); else cola.push({ texto, seg, edad: 0 });
    return true;
  }
  function mostrar(texto, seg) {
    ultimo = texto;
    caja.textContent = texto;
    caja.classList.remove('fuera'); caja.classList.add('dentro');
    voces?.decir(texto);   // si hay grabación, la dice el protagonista
    mostrando = seg ?? Math.min(7, 2.8 + texto.length / 18);
  }
  function mostrarCapitulo(c) {
    const [t, p] = CAPITULOS[c];
    rotulo.innerHTML = `<span class="cap-n">${c === 6 ? '' : `CAPÍTULO ${c}`}</span><span class="cap-t">${t}</span><span class="cap-p">${p}</span>`;
    rotulo.classList.remove('fuera'); rotulo.classList.add('dentro');
    clearTimeout(rotulo._t); rotulo._t = setTimeout(() => { rotulo.classList.remove('dentro'); rotulo.classList.add('fuera'); }, 5200);
  }

  // --------------------------------------------------- lugares (la primera vez que se llega)
  const LUGARES = [
    { id: 'bano', x: 0, z: 46, r: 4, t: (e) => e >= 4 ? 'El baño. Siempre vuelvo aquí.\nO aquí siempre empieza alguien.' : null },
    { id: 'plaza', x: 0, z: 0, r: 9, t: (e) => e <= 2 ? 'El charco de la plaza no refleja el cielo.' : 'Esta plaza tiene la forma de un ojo.\nNunca lo había notado. Siempre lo había notado.' },
    { id: 'tumba', x: -57, z: 21.5, r: 5, t: () => '«Nació 03:17. Murió 03:17».\nNo recuerdo haber muerto. Tampoco recuerdo haber nacido.' },
    { id: 'juegos', x: 22, z: 44, r: 9, t: () => 'Un columpio quieto en el aire.\nComo un recuerdo que alguien dejó a medias.' },
    { id: 'cine', x: 22, z: 30, r: 6, t: () => '«Hoy: 03:17». Siempre dan la misma película.' },
    { id: 'estrella', x: HITOS[0].x, z: HITOS[0].z, r: 16, t: (e) => e >= 2 ? 'La plaza de la estrella.\nAquí alguien me dijo que no tardara.' : 'Una plaza con forma de estrella. Me gusta. No sé por qué.' },
    { id: 'kumon', x: -22, z: 52, r: 6, t: () => 'Cuadernos de matemáticas en la vitrina.\nRecuerdo una letra de niño que no es la mía.' },
    { id: 'estacion', x: -110, z: -19, r: 14, t: () => 'La estación ya no existe. Pero sé a qué hora pasaba el último tren.' },
    { id: 'sauce', x: -94, z: -33, r: 12, t: () => 'El estero huele a sal y a algo dulce.\nAlguien me traía aquí.' },
    { id: 'humedal', x: -124, z: 78, r: 16, t: () => 'El agua de las lagunas no refleja el cielo.\nRefleja un techo. Una lámpara.' },
    { id: 'cristo', x: -66, z: 87, r: 10, t: () => 'Desde aquí se ve todo. Desde aquí se ve que todo es poco.' },
    { id: 'geranios', x: -70, z: -15, r: 12, t: () => 'Los Geranios. Un edificio tapiado.\nTodas las calles de aquí bajan hacia el cerro.' },
  ];
  const visitados = new Set();
  function lugares(pj, e) {
    if (juego.zona !== 'ciudad') return;
    for (const l of LUGARES) {
      if (visitados.has(l.id) || Math.hypot(pj.x - l.x, pj.z - l.z) > l.r) continue;
      visitados.add(l.id);
      const t = l.t(e); if (t) pensar(t, { id: 'lugar:' + l.id });
    }
  }
  // lugares del sanatorio y del cerro (relativos a SO / CO)
  function lugaresAparte(pj) {
    const rx = pj.x - SO.x, rz = pj.z - SO.z, y = pj.y - 0.15;
    if (juego.zona === 'sanatorio') {
      if (y < 1 && Math.hypot(rx - 0, rz + 4.2) < 3) pensar('Cientos de abrigos verdes con número.\nEl mío también tiene uno.', { id: 'san:abrigos' });
      if (y > 3 && y < 5 && Math.hypot(rx - 8, rz + 7) < 5) pensar('Todos levantan la cuchara al mismo tiempo.\nYo también la habría levantado.', { id: 'san:comedor' });
      if (y > 3 && y < 5 && Math.hypot(rx + 12, rz - 5.3) < 3) pensar('La maqueta tiene mi ciudad.\nLa ciudad no tiene maqueta. ¿O sí?', { id: 'san:maqueta' });
      if (y < -2) pensar('Las tuberías van hacia el norte. Hacia R9.\nAlguien cuenta peldaños con mi voz.', { id: 'san:sub' });
      if (y > 11) pensar('Desde la azotea, la ciudad parece una sola pieza.\nUna pieza que alguien está armando.', { id: 'san:azotea' });
    }
    if (juego.zona === 'cerro') {
      const cz = pj.z - CO.z;
      if (cz < 20 && cz > -36 && y > 2) pensar('Ciento treinta y siete peldaños.\nLos conté. Ya los había contado.', { id: 'cerro:peldanos' });
    }
  }

  // --------------------------------------------------- hechos de la historia (se detectan solos)
  const antes = { fase: null, paso: 1, pieza12: false, ficha: false, cintas: false, caza: 'dormida', zona: null, porton: false, anticipo: 0, foto: false, regreso: false };
  function hechos(e) {
    const s = sanatorio.depurar.s, m = mision.depurar;
    if (m.fase === 'sombra' && antes.fase !== 'sombra') pensar('Es mi sombra. Se mueve un poco tarde.', { ya: true });
    if (m.fase === 'revela' && mision.paso === 1 && antes.fase !== 'revela') pensar('Esa voz es la mía.\nYo no he dicho eso.', { ya: true, id: 'h:voz71' });
    if (mision.paso === 2 && antes.paso === 1) pensar('Me vomité encima. Y ni siquiera tengo miedo todavía.\nEs como si el cuerpo supiera antes.', { ya: true });
    if (s.ficha && !antes.ficha) pensar('Ingresos: más de uno. Muertes: escritas a lápiz.\nLa letra se parece a la mía.', { ya: true });
    if (s.cintas && !antes.cintas) pensar('Es mi voz en las cintas.\nNo recuerdo haber hablado. Recuerdo haber escuchado.', { ya: true });
    if (m.pieza12 && !antes.pieza12) pensar('Ese hombre tenía mi cara.\nAbrió los ojos al mismo tiempo que yo.', { ya: true });
    if (s.caza === 'dormida' && antes.caza !== 'dormida' && juego.estado === 'jugando') pensar('Me late todo. Hasta los dientes.', { id: 'h:huida' });
    if (mision.paso === 3 && antes.paso === 2) pensar('Tengo que volver al baño.\nNo sé si para terminar o para empezar.', { ya: true });
    if (juego.porton && !antes.porton) pensar('La ciudad era la mancha del baño.\nEntonces yo también soy algo que se secó en un muro.', { ya: true });
    if (juego.zona === 'fiesta' && antes.zona !== 'fiesta') pensar('Están celebrando algo.\nCreo que celebran que estoy terminado.', { ya: true });
    if (juego.zona === 'pasillos' && antes.zona !== 'pasillos') pensar('No mires atrás. Ya sabes lo que hay atrás.', { ya: true });
    if ((m.anticipo?.size || 0) > antes.anticipo) pensar('¿Por qué esa voz sabe lo que voy a hacer?', { ya: true, id: 'h:anticipo' });
    if (escenas?.depurar.fotoVista && !antes.foto) pensar('Esa foto es de hace un minuto.\nYo estaba ahí y no vi a nadie sacarla.', { id: 'h:foto' });
    if (escenas?.depurar.regreso && !antes.regreso) pensar('La calle no se movió. Me movieron a mí.', { ya: true });
    Object.assign(antes, { fase: m.fase, paso: mision.paso, pieza12: !!m.pieza12, ficha: !!s.ficha, cintas: !!s.cintas, caza: s.caza, zona: juego.zona, porton: juego.porton,
      anticipo: m.anticipo?.size || 0, foto: !!escenas?.depurar.fotoVista, regreso: !!escenas?.depurar.regreso });
  }

  // --------------------------------------------------- emisoras (la primera vez que se oyen)
  const EMISORAS = [
    [13.9, 'Esa voz habla de mí como de un paciente. O de una pieza.'],
    [94.3, 'Esa voz me conoce. Me trata como a alguien que ya se equivocó una vez.'],
    [101.7, 'Hablan de un hombre con mi abrigo. Lo buscan desde ayer.\n¿Ayer cuándo?'],
    [77.3, 'Repite lo que pienso. Un poco antes de que lo piense.'],
    [66.0, 'Números. Como si alguien contara las cuadras que me faltan.'],
  ];
  function emisoras() {
    for (const [f, t] of EMISORAS) if (Math.abs(juego.dial - f) < 0.3) pensar(t, { id: 'radio:' + f });
    if (vistos.has('radio:13.9') && vistos.has('radio:94.3')) pensar('No sé cuál de las dos voces quiero creer.', { id: 'radio:dos' });
  }

  // --------------------------------------------------- el cuerpo
  function narrativo() {
    if (juego.zona === 'fiesta' || juego.zona === 'pasillos' || juego.zona === 'r9') return 5;
    if (juego.porton) return 4;
    if (mision.depurar.pieza12 || mision.paso >= 3) return 3;
    if (mision.paso === 2 && (juego.zona === 'cerro' || juego.zona === 'sanatorio')) return 2;
    if (mision.paso >= 2) return Math.max(1, estadoCuerpo >= 2 ? 2 : 1);   // no baja al volver a la ciudad
    return 0;
  }
  function cuerpo(dt, peligro) {
    const n = Math.min(5, Math.max(narrativo(), estadoCuerpo) + (juego.muertes >= 2 ? 1 : 0));
    if (n > estadoCuerpo) { estadoCuerpo = n; if (CUERPO[n]) pensar(CUERPO[n], { id: 'cuerpo:' + n }); }
    dano.poner(Math.min(4, estadoCuerpo));
    const e = jugador.estado, libre = !e.accion && juego.estado === 'jugando' && peligro < 0.35 && !vomito.activo;
    // tos (desde el estado 1)
    tosT -= dt;
    if (estadoCuerpo >= 1 && tosT <= 0 && libre && !e.corriendo) {
      tosT = 50 + Math.random() * 60 - estadoCuerpo * 6;
      e.accion = { tipo: 'tose', t: 0, dur: 1.0 }; audio.tos?.(estadoCuerpo);
    }
    // jadeo después de correr (desde el estado 2); pausa para respirar (desde el 4)
    if (e.corriendo) corriendoT += dt; else if (corriendoT > 0) {
      if (corriendoT > 4 && estadoCuerpo >= 2 && libre && jadeoT <= 0) { jadeoT = 20; e.accion = { tipo: 'jadea', t: 0, dur: 1.8 }; audio.jadeo?.(estadoCuerpo); }
      corriendoT = 0;
    }
    alientoT -= dt; jadeoT -= dt;
    if (estadoCuerpo >= 4 && alientoT <= 0 && libre && e.velocidad > 0) { alientoT = 60 + Math.random() * 40; e.accion = { tipo: 'jadea', t: 0, dur: 2.2 }; audio.jadeo?.(estadoCuerpo); }
    audio.respirar?.(Math.min(1, 0.15 * estadoCuerpo + (e.corriendo ? 0.35 : 0)));
  }
  // el vómito con sangre: una sola vez, cuando la misión pide el vómito del patio (tras huir de la pieza 12)
  const empezarOriginal = vomito.empezar;
  vomito.empezar = (j, op = {}) => {
    const sangre = op.sangre ?? (!vomitoSangre && mision.depurar.pieza12 && juego.zona === 'cerro');
    if (sangre) vomitoSangre = true;
    const ok = empezarOriginal(j, { ...op, sangre });
    if (ok && sangre) cine.orbita('vomito-sangre', 4.6, 1.7, 0.7, 80);   // de frente y bajo, sin música
    if (ok) pensar(sangre ? 'Es sangre. No me duele nada.\nComo si no fuera mía.' : 'Después de vomitar el mundo queda más quieto. Un rato.', { id: sangre ? 'vomito:sangre' : 'vomito:1' });
    return ok;
  };

  // --------------------------------------------------- cada cuadro
  function actualizar(dt, t, peligro = 0) {
    const pj = jugador.estado.pos;
    const cap = capitulo();
    if (juego.estado === 'jugando' && cap !== capituloVisto && peligro < 0.45 && !cine.activa) { capituloVisto = cap; mostrarCapitulo(cap); espera = Math.max(espera, 5.5); }
    const e = etapa(cap);
    if (juego.estado === 'jugando') { hechos(e); lugares(pj, e); lugaresAparte(pj); emisoras(); }
    cuerpo(dt, peligro);
    // quieto
    quieto = jugador.estado.velocidad > 0 ? 0 : quieto + dt;
    if (quieto > 5 && juego.estado === 'jugando' && !cola.length && espera <= 0) {
      const lista = QUIETO[e].filter((x) => !vistos.has(x));
      if (lista.length) pensar(lista[Math.floor(Math.random() * lista.length)]);
      quieto = -8;
    }
    // mostrar: nunca en peligro ni en persecución; los de ambiente esperan su turno
    const caza = juego.zona === 'sanatorio' && sanatorio.depurar.s.caza !== 'dormida';
    if (mostrando > 0 && voces?.hablando('pensamiento')) mostrando = Math.max(mostrando, 0.8);   // el subtítulo dura lo que la voz
    if (mostrando > 0) { mostrando -= dt; if (mostrando <= 0) { caja.classList.remove('dentro'); caja.classList.add('fuera'); } }
    espera -= dt;
    for (const p of cola) p.edad += dt;
    for (let i = cola.length - 1; i >= 0; i--) if (!cola[i].ya && (cola[i].edad > 40 || cola.length > 4)) cola.splice(i, 1);
    const listo = cola.length && (cola[0].ya ? espera <= 8.5 : espera <= 0);
    if (listo && mostrando <= 0 && peligro < 0.45 && !caza && juego.estado === 'jugando' && !hud.hablando) {   // nunca encima de un subtítulo
      const p = cola.shift(); mostrar(p.texto, p.seg); espera = 14;
    }
  }

  // al despertar: lo visto se recuerda; si fue por una muerte, un pensamiento de vuelta
  function despertar(motivo) {
    cola.length = 0; mostrando = 0; caja.classList.remove('dentro'); caja.classList.add('fuera');
    capituloVisto = -1; quieto = 0;
    if (motivo === 'captura') {
      juego.muertes++;
      const t = DESPERTAR[(juego.muertes - 1) % DESPERTAR.length];
      cola.push({ texto: t }); espera = 4;
    } else if (motivo === 'final') {
      juego.muertes = 0; estadoCuerpo = 0; vomitoSangre = false; visitados.clear();
      cola.push({ texto: juego.mensaje ? 'Esa voz en la radio, la de 94.3…\nse parece a la mía.' : 'No recuerdo cerrar los ojos.\nHay una mancha nueva en el muro. Tiene mi forma.', ya: true }); espera = 5;
    }
    if (motivo !== 'captura') estadoCuerpo = 0;
    for (const k of Object.keys(antes)) if (typeof antes[k] === 'boolean') antes[k] = false;
    antes.paso = mision.paso; antes.fase = mision.fase;
  }

  return { actualizar, despertar, capitulo, pensar, get ultimo() { return ultimo; }, get estadoCuerpo() { return estadoCuerpo; }, depurar: { vistos, cola } };
}
