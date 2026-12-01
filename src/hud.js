// Interfaz mínima (fase 6): el escenario primero. Reloj 03:17 y dial sólo cuando importan; el objetivo es una frase
// breve que se apaga sola (el texto completo queda en el diario de la pausa); los subtítulos son chicos, abajo al
// centro, de a dos líneas como máximo, y respetan los ajustes (tamaño, fondo, activos).
import { ajustes, alCambiar } from './ajustes.js';

// el objetivo en pantalla: con el lugar (dónde ir), sin paréntesis ni instrucciones de teclas («pulsa E»)
export function breve(t) {
  if (!t) return '';
  let s = t.replace(/\s*\((?:E|Tab|Q|Shift|F|Z|X|\d\/3|[^)]*(?:pulsa|flecha|minimapa|tecla|luz roja)[^)]*)\)/gi, '').replace(/[:,]?\s*(?:acércate[^.]*?)?\s*(?:y\s+)?pulsa\s+\S+\.?/gi, '.').replace(/\s+([.,;:])/g, '$1').replace(/\.\.+/g, '.').trim();
  if (s.length > 170) { const corte = s.lastIndexOf('. ', 170); s = corte > 40 ? s.slice(0, corte + 1) : s.slice(0, 168) + '…'; }
  return s;
}

export function crearHud(audio) {
  const $ = (id) => document.getElementById(id);
  const hud = $('hud'), reloj = $('reloj'), dial = $('dial'), dialValor = $('dial-valor'), texto = $('texto');
  const barras = $('barras'), g = barras.getContext('2d'), manchas = $('manchas');
  const objCaja = $('objetivo'), objTexto = $('obj-texto'), senal = $('senal'), senalBarras = senal.querySelector('.senal-barras');
  const marcas = $('dial-marcas');
  let objActual = null, objVisible = 0, dialQuieto = 0, ultimaFrec = null, ultimasHalladas = -1, manchasT = 0;
  let cola = [], actual = null;
  const diario = [];   // objetivos, del más nuevo al más viejo (texto completo)
  let mantener = null;   // () => true mientras una voz grabada siga diciendo el subtítulo (main.js)

  alCambiar((a) => {
    hud.style.setProperty('--sub-tam', a.subTam);
    hud.classList.toggle('sub-fondo', !!a.subFondo);
    hud.classList.toggle('sin-subtitulos', !a.subtitulos);
  });

  // parte el texto en bloques de dos líneas, cada uno con su tiempo
  function decir(t, segundos = 4.5) {
    const lineas = String(t).split('\n').filter((l) => l.trim());
    const bloques = [];
    for (let i = 0; i < lineas.length; i += 2) bloques.push(lineas.slice(i, i + 2).join('\n'));
    const total = Math.max(1, lineas.join('').length);
    for (const b of bloques) cola.push({ t: b, segundos: Math.max(2.2, segundos * (b.length / total)) });
  }

  function actualizar(dt, tiempo, frecuencia, muerta, halladas, tieneRadio) {
    // el dial y las barras: visibles mientras se mueve el dial o suena algo; si no, se apagan
    if (ultimaFrec !== null && Math.abs(frecuencia - ultimaFrec) > 0.01) dialQuieto = 0; else dialQuieto += dt;
    ultimaFrec = frecuencia;
    const radioViva = tieneRadio && (dialQuieto < 3.5 || muerta || !document.getElementById('emisora').hidden);
    dial.hidden = barras.hidden = !tieneRadio;
    dial.classList.toggle('tenue', !radioViva); barras.classList.toggle('tenue', !radioViva);
    reloj.textContent = tiempo % 1 < 0.6 ? '03:17' : '03 17';
    dialValor.textContent = frecuencia < 0 ? 'APAGADA' : muerta ? '317 Hz' : `FM ${frecuencia.toFixed(1).padStart(4, '0')}`;
    dial.classList.toggle('muerta', muerta);
    dial.style.setProperty('--p', `${Math.max(0, Math.min(100, (frecuencia / 108) * 100))}%`);
    // los recuerdos: sólo se ven un momento cuando cambian
    if (halladas !== ultimasHalladas) { ultimasHalladas = halladas; manchas.textContent = `recuerdos ${halladas}/3`; manchasT = halladas ? 5 : 0; }
    manchasT -= dt; manchas.classList.toggle('apagado', manchasT <= 0);   // siempre a la vista; brilla al cambiar
    // el objetivo se apaga solo
    objVisible -= dt; objCaja.classList.toggle('oculto', objVisible <= 0);
    if (radioViva) {
      const d = audio.espectro();
      g.clearRect(0, 0, barras.width, barras.height);
      g.fillStyle = muerta ? 'rgba(179,35,28,.9)' : 'rgba(236,232,220,.8)';
      for (let k = 0; k < 24; k++) {
        const v = d[2 + k * 2] / 255;
        const h = 3 + v * (barras.height - 4);
        g.fillRect(k * 8, barras.height - h, 5, h);
      }
    }
    // subtítulos: escritos a máquina, sin teclear en cada letra
    if (!actual && cola.length) { actual = { ...cola.shift(), n: 0, vida: 0 }; audio.tecla(); }
    if (actual) {
      actual.vida += dt;
      const n = Math.min(actual.t.length, Math.floor(actual.vida * 30));
      if (n > actual.n) {
        actual.n = n;
        texto.innerHTML = actual.t.slice(0, n).split('\n').map((l) => `<span>${l}</span>`).join('\n');
      }
      if (actual.vida > actual.t.length / 30 + actual.segundos && !(cola.length === 0 && mantener?.())) { actual = null; texto.innerHTML = ''; }
    }
  }

  // marcas en el dial donde hay algo que oír
  function marcasDial(fs) { marcas.innerHTML = fs.map((f) => `<i style="left:${(f / 108) * 100}%"></i>`).join(''); }
  // el objetivo: frase breve; al cambiar se muestra unos segundos y se anota en el diario
  function objetivo(t) {
    if (t === objActual) return;
    objActual = t; objTexto.textContent = breve(t);
    if (t && diario[0] !== t) { const i = diario.indexOf(t); if (i >= 0) diario.splice(i, 1); diario.unshift(t); diario.length = Math.min(diario.length, 10); }
    objVisible = t ? 12 : 0;
    objCaja.classList.remove('nuevo'); void objCaja.offsetWidth; objCaja.classList.add('nuevo');
  }
  function recordarObjetivo(seg = 5) { if (objActual) objVisible = seg; }
  function diarioHtml() {
    if (!diario.length) return '';
    return '<div class="diario"><b class="aj-titulo">DIARIO</b>' +
      diario.map((t, i) => `<div class="${i ? 'viejo' : 'ahora'}">${i ? '' : '▸ '}${t.replace(/\s*\([^)]*\)/g, '')}</div>`).join('') + '</div>';
  }
  // la señal de la mancha más cercana (0..1), o null para esconderla
  function senalNivel(p) {
    senal.hidden = p == null;
    if (p != null) { const n = Math.round(p * 5); senalBarras.textContent = '▮'.repeat(n) + '▯'.repeat(5 - n); }
  }
  function mostrar(v) { hud.hidden = !v; }
  function limpiar() { cola = []; actual = null; texto.innerHTML = ''; }
  return { mantenerMientras: (f) => { mantener = f; }, decir, actualizar, mostrar, limpiar, objetivo, recordarObjetivo, diarioHtml, senalNivel, marcasDial,
    get hablando() { return !!actual || cola.length > 0; } };
}
