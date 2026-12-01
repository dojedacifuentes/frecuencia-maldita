// Papeles que se leen con el juego detenido (referencias del propietario, 01-12-2026): una hoja suelta de la basura,
// la ficha del sanatorio y la última hoja del cuaderno. El papel va al centro, con una frase arriba («Estás leyendo
// tu ficha del sanatorio») y lo que se puede hacer con él: en una tira de papel abajo, o como casillas dentro de la
// hoja. Se elige con 1 / 2 / 3, Enter o E (la primera), con el ratón o con el mando (es un .panel-final: la cruceta
// recorre y A acepta). Si llega otro papel mientras hay uno abierto, espera su turno.
export function crearPapeles({ juego, audio }) {
  const capa = document.createElement('div'); capa.id = 'papel'; capa.className = 'panel-final'; capa.hidden = true;
  document.getElementById('marco')?.append(capa);
  const cola = [];
  let actual = null, desde = 0;

  // { frase, html, clase, opciones: [{ texto, accion }], casillas: true (dentro de la hoja), escape: índice o null }
  function mostrar(p) {
    if (actual) { cola.push(p); return; }
    actual = p; desde = performance.now(); juego.enPapel = true;
    const botones = p.opciones.map((o, i) => (p.casillas
      ? `<button type="button" class="opcion-casilla" data-i="${i}"><span class="casilla"></span>${o.texto}</button>`
      : `<button type="button" data-i="${i}">${o.texto}</button>`));
    capa.innerHTML = `<p class="papel-frase">${p.frase}</p>`
      + `<div class="papel-hoja ${p.clase || ''}">${p.html}${p.casillas ? `<div class="casillas">${botones.join('')}</div>` : ''}</div>`
      + (p.casillas ? '' : `<div class="papel-tira papel">${botones.join('<span class="sep">/</span>')}</div>`);
    capa.hidden = false; document.body.classList.add('leyendo');
    if (document.pointerLockElement) document.exitPointerLock?.();
    (audio.papel || audio.tecla)?.();
    setTimeout(() => capa.querySelector('button')?.focus(), 30);
  }
  function elegir(i) {
    const o = actual?.opciones[i];
    if (!o) return;
    actual = null; capa.hidden = true; juego.enPapel = false; document.activeElement?.blur?.();
    if (!document.getElementById('libreta') || document.getElementById('libreta').hidden) document.body.classList.remove('leyendo');
    (audio.papel || audio.tecla)?.();
    o.accion?.();
    if (cola.length) setTimeout(() => mostrar(cola.shift()), 250);
  }
  capa.addEventListener('click', (e) => { const i = e.target.closest?.('button')?.dataset.i; if (i != null) elegir(+i); });
  addEventListener('keydown', (e) => {
    if (!actual || e.repeat || performance.now() - desde < 300) return;   // la tecla que abrió el papel no lo cierra
    const d = { Digit1: 0, Digit2: 1, Digit3: 2 }[e.code];
    const botones = [...capa.querySelectorAll('button')], j = botones.indexOf(document.activeElement);
    if (['ArrowUp', 'KeyW', 'ArrowLeft', 'KeyA'].includes(e.code)) { e.preventDefault(); botones[(j - 1 + botones.length) % botones.length]?.focus(); return; }
    if (['ArrowDown', 'KeyS', 'ArrowRight', 'KeyD'].includes(e.code)) { e.preventDefault(); botones[(j + 1) % botones.length]?.focus(); return; }
    if (d != null) elegir(d);
    else if (e.code === 'Enter' || e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); const f = document.activeElement?.closest?.('#papel button'); elegir(f ? +f.dataset.i : 0); }
    else if (e.code === 'Escape' && actual.escape != null) elegir(actual.escape);
  });

  return { mostrar, elegir, get abierto() { return !!actual; } };
}
