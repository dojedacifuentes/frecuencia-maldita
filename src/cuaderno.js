// El cuaderno del protagonista (docs/PLAN_CUADERNO.md, 01-12-2026). Una libreta de tapa dura, mojada, que lleva en el
// bolsillo de adentro del abrigo. Se abre con J (mando: Vista / Share), aparte del plano, y tiene:
//   · HOY: la lista de lo que tiene que hacer. Es la historia principal: cada línea lleva a un lugar. Lo hecho se marca
//     y se tacha (a veces con una nota de otra mano, en rojo, o reescrito); lo que todavía no toca, con la tinta corrida.
//   · FRECUENCIAS: cada número con sus tres preguntas: de dónde salió, dónde se oye y qué dice.
//   · LO QUE NO CUADRA: las inconsistencias (alguien.js).
//   · HOJAS SUELTAS: siete hojas arrancadas que aparecen en la basura. Las escribió el anterior, 0316.
//   · LO QUE HICE YO (desde el 02-12-2026): lo que hizo fuera de la lista, a lápiz. Es lo único suyo: la capilla le pide
//     confesarlo (lo confesado se tacha: ya no es suyo) y lo que guarda aparece en la última hoja.
//   · MI FICHA (cuando la guarda) y LA ÚLTIMA HOJA, que decide el final (resolverFinal).
// Se lee de a una página, que se pasa hacia el lado. El diseño del papel (papel.css) sigue las referencias del
// propietario (01-12-2026): papel viejo y rasgado, letra a mano, tinta roja de otra mano, casillas, círculos rojos,
// garabatos, manchas de café; la ficha del sanatorio, a máquina. Qué se tacha y cuándo lo decide historia.js.
// Este módulo no toca el DOM: devuelve HTML (los tests lo importan en Node).

// la lista, en orden. otra: letra de otra mano · hecha: ya tachada al despertar · opcional: no cierra el paso ·
// pag: empieza otra página · maquina: escrita a máquina (el protocolo)
export const LINEAS = [
  { id: 'despertar', texto: 'despertar', otra: true, hecha: true },
  { id: 'pan', texto: 'pan', otra: true, hecha: true },
  { id: 'pilas', texto: 'pilas (las de la linterna)', opcional: true },
  // recuerdo 1 · ¿quién era yo? (la casa, al sur)
  { id: 'kumon', texto: 'Buscar al niño al Kumon. 3:15. NO LLEGAR TARDE OTRA VEZ' },
  { id: 'casa', texto: 'Dejar su cuaderno en la casa (317)' },
  { id: 'reloj', texto: 'Pasar a buscar el reloj a la feria. Ya está pagado' },
  { id: 'columpios', texto: 'Llevarlo a los columpios si no llueve' },
  { id: 'sombra', texto: '71.3 · frente al baño. No mirarla mucho', otra: true },
  // recuerdo 2 · ¿qué me hicieron? (el centro y el norte)
  { id: 'telefono', texto: 'Contestar el teléfono del puente. Es para mí', pag: true },
  { id: 'metro', texto: 'Bajar al metro. NO subir al tren' },
  { id: 'cine', texto: 'NO ir al cine' },
  { id: 'cerro', texto: 'Control en el sanatorio. Pieza 12. No faltar' },
  // recuerdo 3 · ¿qué soy? (de vuelta al sur)
  { id: 'mensaje', texto: 'Grabar el mensaje para la casa (radio 31.7)', pag: true },
  { id: 'papa', texto: 'Ir a ver a papá. Llevar flores' },
  { id: 'casete', texto: 'Devolver el casete' },
  { id: 'bano', texto: '3:17 · baño' },
  // antes del portón (el norte)
  { id: 'foto', texto: 'Sacar la foto. La llave la tiene la boca' },
  { id: 'mostrar', texto: 'Mostrarle la foto a alguien que me conozca' },
  { id: 'confesarme', texto: 'Confesarme' },
  { id: 'porton', texto: 'Fábrica. Portón norte. Canal 13.9' },
  // en la fábrica: las últimas líneas no están escritas a mano, sino a máquina (el protocolo). Se pueden desobedecer.
  { id: 'bailar', texto: 'Bailar con el que tiene tu cara.', maquina: true, opcional: true },
  { id: 'entregar', texto: 'Entregar la fotografía en la bandeja. Es un molde.', maquina: true, opcional: true },
  { id: 'si', texto: 'Contestar que sí.', maquina: true, opcional: true },
];

// las hojas arrancadas del anterior, 0316 (01-12-2026): escondidas en los lugares que no tenían función. Cada una trae
// una pieza de un número; juntas, la llave final: 31.8, «un minuto después» (31.7 son las 3:17). Se rastrean con 77.3.
export const HOJAS = [
  'Colgué mi abrigo entre la ropa del pasaje, para ver si alguien lo reclamaba. Al rato había dos.\nAhí entendí que la radio da la hora: 31.7 son las 3:17.',
  'Me escondí en un auto quemado hasta que pasó. Le di cuerda al reloj del tablero y no avanzó.\nNadie ha visto las tres y dieciocho. Ni una vez.',
  'Golpeé todas las puertas de la población. Detrás de cada una, una radio en 31.7.\nNinguna un poquito más arriba. Como si más arriba estuviera prohibido.',
  'Me senté en una banca de la plaza a anotar mi nombre. Cuando volví a mirar, alguien lo había borrado con goma.\nLa hora no la pudieron borrar: un minuto después de la mía.',
  'Le pregunté la hora al del paraguas. «Tres diecisiete. Siempre». Le pregunté por el minuto siguiente y cerró el paraguas.\nEso es lo que cuidan: el minuto siguiente.',
  'En la feria despegué la perilla de una radio. Un poco más arriba de 31.7 no hay estática: hay silencio.\nUn silencio limpio, como una pieza vacía.',
  'El del tercer piso de la obra tiene esta misma lista en la mano. La copié de su hoja; él la copió de otro.\nLo único mío es el minuto que nunca llega. Junta las siete: es un número.',
];
export const HOJA_LUGARES = ['entre la ropa colgada del pasaje', 'en un auto quemado, al noreste', 'en la población circular, al este',
  'en una banca de la plaza central', 'bajo el paraguas que camina solo', 'en la feria, entre las cabezas de muñeca', 'al pie de la obra gruesa, al oeste'];
const PAGINAS = [3, 8, 12, 19, 23, 31, 40];

// el final, según lo que contestó en el núcleo de R9 y lo que hizo con la última hoja:
//   «sí» por 13.9 → RECONSTRUCCIÓN · callar y dejarla en blanco → RECONSTRUCCIÓN (el que viene empieza de cero)
//   callar y escribirle al que viene → RECONOCIMIENTO
//   sintonizar 31.8 en el núcleo (las siete hojas) → RECHAZO DEL PROTOCOLO («Quiero que pase un minuto»)
//   (arrancar la lista: la llave anterior; se conserva por si una partida vieja la trae)
// Si no hubo pregunta ni hoja (una partida vieja), decide lo de antes (porDefecto).
export function resolverFinal(eleccion, hoja, porDefecto) {
  if (eleccion === 'continuar') return 'RECONSTRUCCIÓN';
  if (eleccion === 'minuto') return 'RECHAZO DEL PROTOCOLO';
  if (eleccion === 'callar' && hoja === 'arrancar') return 'RECHAZO DEL PROTOCOLO';
  if (eleccion === 'callar' && hoja === 'dejar') return 'RECONOCIMIENTO';
  if (eleccion === 'callar' && hoja === 'blanco') return 'RECONSTRUCCIÓN';
  return porDefecto;
}

// ------------------------------------------------------------------ utilidades (siempre igual para la misma semilla)
const hash = (t) => [...String(t)].reduce((a, c) => (Math.imul(a, 31) + c.charCodeAt(0)) >>> 0, 7);
function azar(semilla) { let s = hash(semilla) || 1; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// lo que el agua no deja leer: las letras se vuelven ▒ (y papel.css corre la tinta)
export function tapar(texto, semilla = 'x') {
  const r = azar(semilla);
  return [...texto].map((c) => (/[a-záéíóúñü0-9]/i.test(c) && r() < 0.78 ? '▒' : c)).join('');
}
// el borde del papel: rasgado a la izquierda (donde estaba el espiral), casi recto en lo demás; oreja: la esquina doblada
export function rasgado(semilla, { izq = 1.8, otros = 0.5, arriba = 0, oreja = 0 } = {}) {
  const r = azar(semilla), p = [];
  for (let i = 0; i <= 28; i++) { const x = (i / 28) * 100; if (oreja && x > 100 - oreja) break; p.push([x, r() * (arriba || otros)]); }
  if (oreja) { p.push([100 - oreja, r() * otros]); p.push([100, oreja * 1.05]); }
  for (let i = 1; i <= 12; i++) p.push([100 - r() * otros, Math.max(oreja * 1.05, (i / 12) * 100)]);
  for (let i = 1; i <= 28; i++) p.push([100 - (i / 28) * 100, 100 - r() * otros * 1.4]);
  for (let i = 1; i < 44; i++) p.push([r() * izq, 100 - (i / 44) * 100]);
  return `polygon(${p.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(',')})`;
}

// ------------------------------------------------------------------ garabatos (lápiz: currentColor)
const SUBRAYA = '<svg class="subraya" viewBox="0 0 200 14" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9 C 40 4, 70 12, 110 7 S 170 5, 197 8"/><path d="M14 12 C 60 8, 120 13, 186 10"/></svg>';
const ESTRELLA = '<svg class="garabato estrella" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6 L62 40 L97 41 L69 62 L80 95 L50 75 L21 95 L31 62 L4 41 L39 40 Z"/><path d="M48 9 L60 42 L94 43 L67 61 L78 92 L51 73 L23 92 L33 61 L7 43 L41 42 Z"/></svg>';
// el sigilo: la plaza del ojo con sus calles, como lo dibujaría alguien que lo vio muchas veces
const SIGILO = (() => {
  let rayos = '', cuadros = '';
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * Math.PI * 2, b = a + 0.22, P = (r, t) => `${(50 + Math.cos(t) * r).toFixed(1)} ${(50 + Math.sin(t) * r).toFixed(1)}`;
    rayos += `<path d="M${P(17, a)} L${P(27, a)} L${P(38, b)}${k % 2 ? ` L${P(45, b - 0.12)}` : ''}"/>`;
    if (k % 3 !== 1) cuadros += `<rect x="${(50 + Math.cos(b + 0.25) * 40 - 2.5).toFixed(1)}" y="${(50 + Math.sin(b + 0.25) * 40 - 2.5).toFixed(1)}" width="5" height="5"/>`;
  }
  return `<svg class="garabato sigilo" viewBox="0 0 100 100" aria-hidden="true"><g fill="none"><circle cx="50" cy="50" r="15"/><circle cx="50" cy="50" r="11"/>`
    + `<path d="M50 41 L52.5 47.5 L59 47.5 L54 51.5 L56 58 L50 54 L44 58 L46 51.5 L41 47.5 L47.5 47.5 Z"/>${rayos}</g><g class="relleno">${cuadros}</g></svg>`;
})();
// la escalera del sanatorio (el emblema de la ficha)
const EMBLEMA = '<svg class="f-emblema" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="23"/><path d="M13 43 H20 V37 H27 V31 H34 V25 H41 V19 H47"/></svg>';
function palotes(n) {
  const palos = (k) => '<i class="pal"></i>'.repeat(k);
  let h = '';
  for (let k = 0; k < Math.floor(n / 5); k++) h += `<span class="palo5">${palos(4)}</span>`;
  return `<span class="palotes" aria-label="${n}">${h}${palos(n % 5)}</span>`;
}
function cafe(semilla, extra = '') {
  const r = azar('cafe' + semilla);
  return `<i class="cafe${extra}" style="left:${(55 + r() * 30).toFixed(0)}%;top:${(52 + r() * 34).toFixed(0)}%;transform:rotate(${(r() * 360).toFixed(0)}deg)"></i>`;
}
// los números de frecuencia y las horas, encerrados en rojo
const encerrar = (t) => t.replace(/\b\d{2}[.:]\d{1,2}\b/g, (m) => `<span class="circulo">${m}</span>`);

// ------------------------------------------------------------------ la ficha del sanatorio (a máquina)
export function fichaHtml(vueltas = 0, { mini = false } = {}) {
  const v = vueltas;
  return `<div class="ficha${mini ? ' mini' : ''}" style="clip-path:${rasgado('ficha' + (mini ? 'm' : ''), { izq: 0.7, otros: 0.9 })}">`
    + `<div class="f-cab">${EMBLEMA}<div class="f-inst"><b>SANATORIO</b><b>DE LA PENDIENTE</b><span>DEPARTAMENTO CLÍNICO</span><span>FICHA DE OBSERVACIÓN</span></div>`
    + '<div class="f-num">Nº <u>0317/CL</u></div></div>'
    + '<div class="f-tabla"><span>Paciente: <u>0317</u> «el del abrigo verde»</span><span>Sexo: M</span>'
    + '<span>Habitación: pieza 12, piso 2</span><span>Edad: —</span>'
    + `<span>Control continuo: canal 13.9</span><span>Ingresos: ${v + 1}</span></div>`
    + '<span class="circulo-grande">31.7</span>'
    + '<p class="f-campo">Diagnóstico provisional:</p><p class="f-linea"><s>Episodios de desorientación.</s> — Disociación.</p>'
    + '<p class="f-campo">Observaciones:</p><p class="f-linea"><span class="sub-rojo">Recuerda a su madre. No corregir.</span></p>'
    + '<p class="f-linea">Insiste en que es la primera vez. Tendencia a la repetición de trayectos.</p>'
    + `<p class="f-linea">Muertes registradas: ${v}.${v === 0 ? ' <span class="lapiz">todavía</span>' : ''}</p>`
    + '<p class="f-campo">Intervención:</p>'
    + '<p class="f-linea"><span class="casilla"></span> Aislamiento breve (24 h)</p>'
    + '<p class="f-linea"><span class="casilla marcada roja"></span> Ajuste de estimulación (canal 13.9)</p>'
    + '<p class="f-linea"><span class="casilla"></span> Seguimiento psicológico</p>'
    + '<span class="sello">CONTROL<br>CONTINUO</span>'
    + '<span class="nota-roja">si eres yo: cuando se apague la luz,<br>corre al oeste</span>'
    + '</div>';
}
// una hoja suelta, recién sacada de la basura: papel cuadriculado, arrancado del espiral
export function notaHtml(i) {
  return `<div class="nota-caja"><div class="papel cuadriculado nota" style="clip-path:${rasgado('nota' + i, { arriba: 3.2, izq: 0.8, otros: 0.8 })}">`
    + `<span class="nota-pag">pág. ${PAGINAS[i]}</span><span class="nota-palotes">${palotes(i + 2)}</span>`
    + `<p class="nota-texto">${encerrar(esc(HOJAS[i])).replace(/\n/g, '<br>')}</p><span class="firma">— 0316</span>`
    + `<p class="otra nota-sigue">${i < HOJAS.length - 1 ? `la siguiente la dejé ${HOJA_LUGARES[i + 1]}` : 'con las siete, el número'}</p>${cafe('n' + i)}</div></div>`;
}
// un papel cualquiera con la misma hoja cuadriculada (el micrófono, el cine, la cinta, el confesionario)
export function papelHtml(texto, semilla = 'papel', firma = '') {
  return `<div class="nota-caja"><div class="papel cuadriculado nota" style="clip-path:${rasgado(semilla, { arriba: 2.6, izq: 0.8, otros: 0.8 })}">`
    + `<p class="nota-texto">${encerrar(esc(texto)).replace(/\n/g, '<br>')}</p>${firma ? `<span class="firma">${esc(firma)}</span>` : ''}${cafe(semilla)}</div></div>`;
}
// la última hoja, en el núcleo de R9 (las casillas para responder las pone papeles.js debajo)
export function ultimaHojaHtml({ falta = '', propio = [] } = {}) {
  const yo = propio.length ? '<div class="hoja-yo"><p class="lapiz">Lo que hice yo:</p><ul>'
    + propio.map((d) => `<li class="lapiz${d.confesado ? ' tachada' : ''}">${esc(d.texto)}${d.confesado ? ' <span class="otra">— confesado</span>' : ''}</li>`).join('') + '</ul></div>' : '';
  return `<div class="hoja-final">${ESTRELLA}<span class="margen-arriba">94.3<br>94.3<br>94.3</span>`
    + `<h3>LA ÚLTIMA HOJA ${SUBRAYA}</h3>`
    + '<p>Abrí el cuaderno al final otra vez.<br>Está en blanco. El lápiz casi no tiene punta. <span class="borrado corto"></span></p>'
    + '<span class="margen-nota otra">¿es otro<br>yo?<br>↘</span><span class="exclama otra">!!!</span>'
    + '<div class="recuadro">Contesta cuando llame. Pon la <span class="circulo">94.3</span>.<br>No le digas lo que recuerdas.</div>'
    + (falta ? `<p class="otra falta">${esc(falta)}</p>` : '') + yo
    + `<span class="borrado largo"></span>${SIGILO}${cafe('ultima')}<i class="huella"></i></div>`;
}

// ------------------------------------------------------------------ el cuaderno
export function crearCuaderno() {
  const inicial = () => LINEAS.filter((l) => l.hecha).map((l) => l.id);
  const tachadas = new Set(inicial());
  const notas = new Map(), reescritas = new Map(), propias = new Map(), frec = new Map(), hojas = new Set();
  const desvios = new Map();   // id → { texto, confesado }: lo que hizo fuera de la lista (en el orden en que pasó)
  const e = { tiene: false, iniciales: false, ficha: null };
  const linea = (id) => LINEAS.find((l) => l.id === id);

  // se lee todo hasta la primera línea obligatoria sin tachar (incluida); lo de más abajo, con la tinta corrida
  function visibles() {
    const v = new Set();
    for (const l of LINEAS) { v.add(l.id); if (!l.opcional && !tachadas.has(l.id)) break; }
    return v;
  }
  function actual() { return LINEAS.find((l) => !l.opcional && !tachadas.has(l.id)) || null; }
  function tachar(id, { nota, reescribe } = {}) {
    if (tachadas.has(id) || !linea(id)) return false;
    tachadas.add(id);
    if (nota) notas.set(id, nota);
    if (reescribe) reescritas.set(id, reescribe);
    return true;
  }
  // una de las tres preguntas de una frecuencia: de (de dónde salió), se (dónde se oye), dice (qué dice)
  function frecuencia(f, campo, texto, pisar = true) {
    f = +(+f).toFixed(1);
    const r = frec.get(f) || {};
    if (pisar || !r[campo]) r[campo] = texto;
    frec.set(f, r);
  }
  function hoja(i) { if (hojas.has(i) || i < 0 || i >= HOJAS.length) return false; hojas.add(i); return true; }

  // otra vuelta después de un final: otro sujeto, la misma lista. Las hojas sueltas siguen pegadas.
  function reiniciar(motivo) {
    if (motivo !== 'final') return;
    tachadas.clear(); inicial().forEach((id) => tachadas.add(id));
    notas.clear(); reescritas.clear(); propias.clear(); frec.clear(); desvios.clear(); e.iniciales = false; e.ficha = null;
  }

  // las páginas, de a una: se pasan hacia el lado (historia.js, pagina). Cada una cabe sin desplazarse.
  function paginas({ conocidas = [], inconsistencias = [], perdidas = [], halladas = 0, legado = false, ultima = null, vueltas = 1 } = {}) {
    const v = visibles(), ahora = actual(), out = [];
    // la página que se abre con J: la de lo que toca; con la lista terminada, la de las líneas a máquina
    const foco = ahora || LINEAS.find((l) => l.maquina && v.has(l.id) && !tachadas.has(l.id));
    const pagina = (id, titulo, cuerpo, extra = {}) => out.push({ id, titulo, html: cuerpo, ...extra });
    pagina('tapa', 'tapa', `<div class="cu-tapa">${ESTRELLA}<p class="cu-de">Este cuaderno es de:</p>`
      + `<p class="cu-nombre"><span class="borrado"></span>${e.iniciales ? ' <span class="iniciales">R. M.</span>' : ''}</p>`
      + '<p class="cu-dev">Si lo encuentra, devolver a: <span class="borrado corto"></span> <span class="circulo">317</span></p>'
      + `<p class="cu-vuelta otra">¿vuelta ${vueltas}? <small>(o ${vueltas + 1}?)</small></p><p class="cu-palotes">${palotes(vueltas)}</p>`
      + (legado ? '<p class="otra cu-legado">Contesta cuando llame. Pon la <span class="circulo">94.3</span>.</p>' : '')
      + `${SIGILO}</div>`, { oreja: 7 });
    // la lista, en una o más páginas
    const tramos = [[]];
    for (const l of LINEAS) { if (l.pag && tramos.at(-1).length) tramos.push([]); tramos.at(-1).push(l); }
    tramos.forEach((tramo, k) => {
      const filas = tramo.map((l) => {
        if (!v.has(l.id)) return `<li class="mojada${l.maquina ? ' maquina' : ''}"><span class="casilla"></span><span class="cu-txt">${esc(tapar(l.texto, l.id))}</span></li>`;
        const hecha = tachadas.has(l.id);
        const cls = [hecha ? 'tachada' : l === ahora ? 'ahora' : '', l.otra ? 'otra' : '', l.maquina ? 'maquina' : ''].filter(Boolean).join(' ');
        const re = reescritas.get(l.id), no = notas.get(l.id), pr = propias.get(l.id);
        return `<li class="${cls}">${l === ahora ? '<span class="flecha-roja">→</span>' : ''}<span class="casilla${hecha ? ' marcada' : ''}"></span>`
          + `<span class="cu-txt">${esc(l.texto)}</span>` + (re ? ` <span class="otra cu-re">${esc(re)}</span>` : '') + (no ? ` <span class="otra cu-nota">— ${esc(no)}</span>` : '')
          + (pr ? ` <span class="cu-propia">— ${esc(pr)}</span>` : '') + '</li>';
      }).join('');
      const conOtra = tramo.some((l) => notas.has(l.id) || reescritas.has(l.id));
      pagina('hoy' + k, k ? 'hoy (sigue)' : 'hoy',
        `<h4>${k ? 'Hoy <small>(sigue)</small>' : 'Hoy'} ${SUBRAYA}</h4><span class="cu-recuerdos">recuerdos ${halladas}/3</span>`
        + '<span class="margen-arriba lapiz">3:17<br>3:17<br>3:17</span>'
        + (k === 1 && conOtra ? '<span class="margen-nota otra">¿es otro<br>yo?<br>↓</span>' : '')
        + `<ul class="cu-lista">${filas}</ul>${k === 0 ? ESTRELLA : ''}`,
        { ahora: !!foco && tramo.includes(foco), oreja: k === 2 ? 6 : 0 });
    });
    const yo = [...desvios.values()];
    pagina('yo', 'lo que hice yo', `<h4>Lo que hice yo ${SUBRAYA}</h4>`
      + (yo.length ? `<ul class="cu-lista cu-yo">${yo.map((d) => `<li class="${d.confesado ? 'tachada' : ''}"><span class="cu-propia">${esc(d.texto)}</span>`
        + `${d.confesado ? ' <span class="otra cu-nota">— confesado</span>' : ''}</li>`).join('')}</ul>`
        : '<p class="cu-vacio">Nada todavía. Todo lo que hice estaba en la lista.</p>')
      + '<p class="otra cu-al-pie">lo único mío: lo que hice distinto</p>');
    const fs = [...new Set([...conocidas.map((f) => +(+f).toFixed(1)), ...frec.keys()])].sort((a, b) => a - b);
    const frecs = fs.length ? fs.map((f) => {
      const r = frec.get(f) || {}, completa = r.de && r.se && r.dice;
      return `<div class="cu-frec"><b class="num${completa ? ' caja' : r.se ? ' subrayado' : ''}">${f.toFixed(1)}</b>`
        + `<span class="f-se">${r.se ? esc(r.se) : '<span class="otra">¿dónde?</span>'}</span>`
        + `<small>salió de: ${esc(r.de || '¿?')}${r.dice ? ` · <i>«${esc(r.dice)}»</i>` : ''}</small></div>`;
    }).join('') : '<p class="cu-vacio">Ninguna todavía. Los números están escritos en la ciudad.</p>';
    pagina('frecuencias', 'frecuencias', `<h4>Frecuencias: ${SUBRAYA}</h4>${frecs}`
      + (perdidas.length ? `<p class="cu-al-pie otra">Llamadas perdidas: ${esc(perdidas.join(', '))}</p>` : '')
      + '<p class="cu-al-pie">C (o LB + RB): apagar o encender la radio</p>' + cafe('frec'));
    const inc = inconsistencias.length ? inconsistencias.slice(-5).reverse().map((t) => `<p><span class="otra">!</span> ${esc(t)}</p>`).join('') : '<p class="cu-vacio">Todavía nada que no cuadre. Todavía.</p>';
    pagina('nocuadra', 'lo que no cuadra', `<h4>Lo que no cuadra ${SUBRAYA}</h4><span class="exclama otra">!!!</span><div class="cu-inc">${inc}</div>`);
    const lasHojas = [...hojas].sort((a, b) => a - b);
    const suelta = (i, k) => `<div class="suelta-caja" style="transform:rotate(${k % 2 ? -1.2 : 0.9}deg)"><i class="cinta"></i>`
      + `<div class="papel cuadriculado suelta" style="clip-path:${rasgado('s' + i, { arriba: 2.4, izq: 0.6, otros: 0.7 })}">`
      + `<span class="nota-pag">pág. ${PAGINAS[i]}</span>${encerrar(esc(HOJAS[i])).replace(/\n/g, '<br>')}<span class="firma">— 0316</span></div></div>`;
    // lo que dejó escrito 0316 en el cuaderno: dónde está la que sigue (y que en 77.3 se le oye)
    const falta = HOJAS.findIndex((_, i) => !hojas.has(i));
    const pista = `<p class="otra cu-pista-hoja">${!hojas.size ? `Las arranqué yo. Están donde nadie mira. Pon 77.3 y sigue mi voz: se oye más fuerte cerca de cada una. La primera, ${HOJA_LUGARES[0]}.`
      : falta >= 0 ? `La siguiente, ${HOJA_LUGARES[falta]}. En 77.3 se me oye.` : 'Están todas. Juntas dicen un número.'} — 0316</p>`;
    if (!lasHojas.length) pagina('sueltas0', 'hojas sueltas', `<h4>Hojas sueltas <small>0/${HOJAS.length}</small> ${SUBRAYA}</h4>${pista}`);
    for (let k = 0; k < lasHojas.length; k += 2)
      pagina('sueltas' + k, 'hojas sueltas', `<h4>Hojas sueltas <small>${hojas.size}/${HOJAS.length}</small> ${SUBRAYA}</h4>${k === 0 ? pista : ''}${lasHojas.slice(k, k + 2).map(suelta).join('')}`);
    if (e.ficha != null) pagina('ficha', 'mi ficha', `<h4>Mi ficha ${SUBRAYA}</h4><div class="ficha-pegada"><i class="cinta"></i>${fichaHtml(e.ficha, { mini: true })}</div>`);
    pagina('ultima', 'la última hoja', `<h4>La última hoja ${SUBRAYA}</h4>` + (ultima === 'dejar'
      ? '<div class="recuadro escrito">Contesta cuando llame. Pon la <span class="circulo">94.3</span>.</div>'
      : ultima === 'arrancar' ? '<p class="cu-vacio">La lista ya no está. Quedan los bordes rotos.</p>'
        : ultima === 'blanco' ? '<p class="cu-vacio">En blanco. A propósito.</p>' : '<p class="cu-vacio">En blanco.</p>') + SIGILO);
    return out;
  }
  function html(ctx) {
    const ps = paginas(ctx);
    return '<div class="cuaderno" id="cuaderno"><div class="cu-libro">'
      + ps.map((p, i) => `<div class="cu-pagina papel rayado agujeros${p.oreja ? ' oreja' : ''}" data-i="${i}" data-titulo="${p.titulo}"${p.ahora ? ' data-ahora' : ''}`
        + ` style="clip-path:${rasgado('p' + p.id, { oreja: p.oreja || 0 })}" hidden>${p.html}</div>`).join('')
      + '</div><div class="cu-tira papel"><button type="button" class="cu-flecha" data-paso="-1" aria-label="Página anterior">‹ atrás</button>'
      + '<span class="cu-num"></span><button type="button" class="cu-flecha" data-paso="1" aria-label="Página siguiente">adelante ›</button></div></div>';
  }

  return {
    get tiene() { return e.tiene; }, dar() { const nuevo = !e.tiene; e.tiene = true; return nuevo; },
    set iniciales(v) { e.iniciales = !!v; }, get iniciales() { return e.iniciales; },
    guardarFicha(vueltas) { e.ficha = vueltas; }, get ficha() { return e.ficha; },
    // una nota suya (lápiz) junto a una línea, sin tacharla: lo que hizo en vez de obedecer
    anotar(id, texto) { if (linea(id)) propias.set(id, texto); },
    // lo que hizo fuera de la lista (una vez por id) · confesarlo en la capilla (se tacha: ya no es suyo)
    torcer(id, texto) { if (desvios.has(id)) return false; desvios.set(id, { id, texto, confesado: false }); return true; },
    confesar(id) { const d = desvios.get(id); if (!d || d.confesado) return false; d.confesado = true; return true; },
    get desvios() { return [...desvios.values()]; },
    visibles, visible: (id) => visibles().has(id), hecho: (id) => tachadas.has(id), actual, tachar, frecuencia, hoja,
    get hojas() { return hojas.size; }, reiniciar, html, paginas, linea,
    depurar: { tachadas, notas, reescritas, propias, frec, hojas, desvios },
  };
}
