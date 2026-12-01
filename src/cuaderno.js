// El cuaderno del protagonista (docs/PLAN_CUADERNO.md, 01-12-2026). Una libreta de tapa dura, mojada, que lleva en el
// bolsillo de adentro del abrigo. Se abre con J (mando: Vista / Share) y tiene:
//   · HOY: la lista de lo que tiene que hacer. Es la historia principal: cada línea lleva a un lugar. Lo hecho se tacha
//     (a veces con una nota de otra mano, o reescrito); lo que todavía no toca sale manchado de agua (▒).
//   · FRECUENCIAS: cada número con sus tres preguntas: de dónde salió, dónde se oye y qué dice.
//   · LO QUE NO CUADRA: las inconsistencias (alguien.js).
//   · HOJAS SUELTAS: siete hojas arrancadas que aparecen en la basura. Las escribió el anterior, 0316.
// Se lee de a una página, que se pasa hacia el lado (pedido del propietario, 01-12-2026: «no debe deslizarse hacia
// abajo, sino pasar de página hacia el lado»): tapa, HOY (en dos), frecuencias, lo que no cuadra, hojas sueltas (de a
// tres) y la última hoja. Qué se tacha y cuándo lo decide historia.js. Este módulo no toca el DOM: los tests lo
// importan en Node.

// la lista, en orden. otra: letra de otra mano · hecha: ya tachada al despertar · opcional: no cierra el paso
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
];

// las hojas arrancadas (en la basura, en este orden). Las escribió 0316 con la misma letra.
export const HOJAS = [
  'Otra vez desperté en el baño de la plaza.\nMi reloj marcaba 03:17. El de la pared también.',
  'La radio estaba en la repisa del baño.\nNo es mía. Alguien le grabó un 31.7 en la tapa.',
  'Tres recuerdos: mi sombra, el sanatorio, este baño.\nCada uno se acuerda de algo que yo olvidé.',
  'Las viejas no miran la pared.\nEscuchan algo que hay detrás.',
  'La vi bajar del muro con un hombro torcido.\nSiguió caminando hasta que le apunté la linterna.',
  'Hoy vi a un hombre igual a mí entrando a la fábrica.\nIba bailando. Llevaba esta misma lista en la mano.',
  'La copié de la hoja de otro. Él la copió de otro.\nLa lista no la escribí yo. Nunca la escribí yo.',
];
const PAGINAS = [3, 8, 12, 19, 23, 31, 40];

// el final, según lo que contestó en el núcleo de R9 y lo que escribió en la última hoja:
//   «sí» por 13.9 → RECONSTRUCCIÓN · callar y dejarle el cuaderno al siguiente → RECONOCIMIENTO
//   callar y arrancar la lista (sólo con las siete hojas sueltas) → RECHAZO DEL PROTOCOLO
// Si no hubo pregunta ni hoja (una partida vieja), decide lo de antes (porDefecto).
export function resolverFinal(eleccion, hoja, porDefecto) {
  if (eleccion === 'continuar') return 'RECONSTRUCCIÓN';
  if (eleccion === 'callar' && hoja === 'arrancar') return 'RECHAZO DEL PROTOCOLO';
  if (eleccion === 'callar' && hoja === 'dejar') return 'RECONOCIMIENTO';
  return porDefecto;
}

// lo que el agua no deja leer: las letras se vuelven ▒ (siempre las mismas para cada línea)
export function tapar(texto, semilla = 'x') {
  let s = [...semilla].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const azar = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  return [...texto].map((c) => (/[a-záéíóúñü0-9]/i.test(c) && azar() < 0.78 ? '▒' : c)).join('');
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

export function crearCuaderno() {
  const inicial = () => LINEAS.filter((l) => l.hecha).map((l) => l.id);
  const tachadas = new Set(inicial());
  const notas = new Map(), reescritas = new Map(), frec = new Map(), hojas = new Set();
  const e = { tiene: false, iniciales: false };
  const linea = (id) => LINEAS.find((l) => l.id === id);

  // se lee todo hasta la primera línea obligatoria sin tachar (incluida); lo de más abajo, mojado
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
    notas.clear(); reescritas.clear(); frec.clear(); e.iniciales = false;
  }

  // las páginas del cuaderno, de a una: se pasan hacia el lado (historia.js, pagina). Cada una cabe sin desplazarse:
  // la lista se parte donde una línea dice pag (el recuerdo 2) y las hojas sueltas van de a tres.
  function paginas({ conocidas = [], inconsistencias = [], perdidas = [], halladas = 0, legado = false, ultima = null } = {}) {
    const v = visibles(), ahora = actual(), out = [];
    const pagina = (id, titulo, cuerpo, extra = {}) => out.push({ id, titulo, html: cuerpo, ...extra });
    pagina('tapa', 'tapa', `<div class="cu-tapa"><p>Este cuaderno es de:</p><p class="cu-nombre"><span class="cu-borrado">▒▒▒▒▒▒▒▒</span>${e.iniciales ? ' <span class="cu-iniciales">R. M.</span>' : ''}</p>`
      + `<p>Si lo encuentra, devolver a: <span class="cu-borrado">▒▒▒▒</span> 317</p>${legado ? '<p class="otra cu-legado">Contesta cuando llame. Pon la 94.3.</p>' : ''}</div>`);
    // la lista, en una o más páginas
    const tramos = [[]];
    for (const l of LINEAS) { if (l.pag && tramos.at(-1).length) tramos.push([]); tramos.at(-1).push(l); }
    let n = 1;
    tramos.forEach((tramo, k) => {
      const filas = tramo.map((l) => {
        const num = n++;
        if (!v.has(l.id)) return `<li class="mojada" value="${num}">${esc(tapar(l.texto, l.id))}</li>`;
        const cls = [tachadas.has(l.id) ? 'tachada' : l === ahora ? 'ahora' : '', l.otra ? 'otra' : ''].filter(Boolean).join(' ');
        const re = reescritas.get(l.id), no = notas.get(l.id);
        return `<li class="${cls}" value="${num}"><span class="cu-txt">${esc(l.texto)}</span>`
          + (re ? ` <span class="otra cu-re">${esc(re)}</span>` : '') + (no ? ` <span class="otra cu-nota">— ${esc(no)}</span>` : '') + '</li>';
      }).join('');
      pagina('hoy' + k, k ? 'hoy (sigue)' : 'hoy', `<h4>${k ? 'HOY <small>(sigue)</small>' : 'HOY'} <small>· recuerdos ${halladas}/3</small></h4><ol class="cu-lista">${filas}</ol>`,
        { ahora: !!ahora && tramo.includes(ahora) });
    });
    const fs = [...new Set([...conocidas.map((f) => +(+f).toFixed(1)), ...frec.keys()])].sort((a, b) => a - b);
    const frecs = fs.length ? fs.map((f) => {
      const r = frec.get(f) || {};
      return `<div class="cu-frec"><b>${f.toFixed(1)}</b><span>salió de: ${esc(r.de || '¿?')}</span><span>se oye: ${esc(r.se || '¿?')}</span><span>dice: ${esc(r.dice ? `«${r.dice}»` : '¿?')}</span></div>`;
    }).join('') : '<p class="cu-vacio">Ninguna todavía. Los números están escritos en la ciudad.</p>';
    pagina('frecuencias', 'frecuencias', `<h4>FRECUENCIAS</h4>${frecs}`
      + (perdidas.length ? `<p class="cu-al-pie">Llamadas perdidas: ${esc(perdidas.join(', '))}</p>` : '')
      + '<p class="cu-al-pie">C (o LB + RB): apagar o encender la radio</p>');
    const inc = inconsistencias.length ? inconsistencias.slice(-5).reverse().map((t) => `<p>${esc(t)}</p>`).join('') : '<p class="cu-vacio">Todavía nada que no cuadre. Todavía.</p>';
    pagina('nocuadra', 'lo que no cuadra', `<h4>LO QUE NO CUADRA</h4><div class="cu-inc">${inc}</div>`);
    const lasHojas = [...hojas].sort((a, b) => a - b);
    const suelta = (i) => `<div class="cu-suelta"><span class="cu-pag">pág. ${PAGINAS[i]}</span>${esc(HOJAS[i]).replace(/\n/g, '<br>')}<span class="cu-firma">— 0316</span></div>`;
    if (!lasHojas.length) pagina('sueltas0', 'hojas sueltas', `<h4>HOJAS SUELTAS <small>0/${HOJAS.length}</small></h4><p class="cu-vacio">Faltan hojas. Alguien las arrancó.</p>`);
    for (let k = 0; k < lasHojas.length; k += 3)
      pagina('sueltas' + k, 'hojas sueltas', `<h4>HOJAS SUELTAS <small>${hojas.size}/${HOJAS.length}</small></h4>${lasHojas.slice(k, k + 3).map(suelta).join('')}`);
    pagina('ultima', 'la última hoja', '<h4>LA ÚLTIMA HOJA</h4>' + (ultima === 'dejar' ? '<p class="cu-ultima">Contesta cuando llame. Pon la 94.3.</p>'
      : ultima === 'arrancar' ? '<p class="cu-vacio">La lista ya no está. Quedan los bordes rotos.</p>' : '<p class="cu-vacio">En blanco.</p>'));
    return out;
  }
  function html(ctx) {
    const ps = paginas(ctx);
    return '<div class="cuaderno" id="cuaderno"><div class="cu-libro">'
      + ps.map((p, i) => `<div class="cu-pagina" data-i="${i}" data-titulo="${p.titulo}"${p.ahora ? ' data-ahora' : ''} hidden>${p.html}</div>`).join('')
      + '</div><div class="cu-controles"><button type="button" class="cu-flecha" data-paso="-1" aria-label="Página anterior">‹</button>'
      + '<span class="cu-num"></span><button type="button" class="cu-flecha" data-paso="1" aria-label="Página siguiente">›</button></div></div>';
  }

  return {
    get tiene() { return e.tiene; }, dar() { const nuevo = !e.tiene; e.tiene = true; return nuevo; },
    set iniciales(v) { e.iniciales = !!v; }, get iniciales() { return e.iniciales; },
    visibles, visible: (id) => visibles().has(id), hecho: (id) => tachadas.has(id), actual, tachar, frecuencia, hoja,
    get hojas() { return hojas.size; }, reiniciar, html, paginas, linea,
    depurar: { tachadas, notas, reescritas, frec, hojas },
  };
}
