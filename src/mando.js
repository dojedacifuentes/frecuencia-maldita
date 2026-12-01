// Capa de acciones: teclado, ratón y mando (Gamepad API, mapeo estándar: Xbox, PlayStation y genéricos) llegan al
// juego como las mismas acciones. El mando se traduce a las teclas que el juego ya entiende (un solo camino para todo),
// y además navega los menús (portada, pausa con ajustes, pantalla final) sin tocar teclado ni ratón.
//   palanca izq. / cruceta  caminar        palanca der.  mirar (sensibilidad y zona muerta en Ajustes)
//   A / ✕   examinar · aceptar            B / ○  centrar cámara · cerrar / volver
//   X / □   linterna                       Y / △  plano y pausa
//   LB RB / L1 R1  dial de la radio (en la pausa, pasan la hoja del cuaderno) · LT RT / L2 R2 o L3  correr
//   Vista / Share  cuaderno                Menú / Options  saltar escena o tutorial · entrar
//   R3  pantalla completa
// El último dispositivo usado decide qué botones se dibujan en las indicaciones (dispositivo(), glifo()).
import { ajustes } from './ajustes.js';

const BOTONES = { 0: 'KeyE', 2: 'KeyF', 3: 'Tab', 1: 'KeyR', 4: 'KeyZ', 5: 'KeyX', 9: 'Enter', 8: 'KeyJ', 11: 'KeyP' };

// glifos por acción y dispositivo
const GLIFOS = {
  examinar: { teclado: 'E', xbox: 'A', ps: '✕' },
  linterna: { teclado: 'F', xbox: 'X', ps: '□' },
  plano: { teclado: 'Tab', xbox: 'Y', ps: '△' },
  diario: { teclado: 'J', xbox: 'Vista', ps: 'Share' },
  radio: { teclado: 'Z X', xbox: 'LB RB', ps: 'L1 R1' },
  correr: { teclado: 'Shift', xbox: 'RT', ps: 'R2' },
  caminar: { teclado: 'WASD', xbox: 'palanca', ps: 'palanca' },
  mirar: { teclado: 'ratón', xbox: 'palanca der.', ps: 'palanca der.' },
  saltar: { teclado: 'Enter', xbox: 'Menú', ps: 'Options' },
  volver: { teclado: 'Esc', xbox: 'B', ps: '○' },
  aceptar: { teclado: 'Enter', xbox: 'A', ps: '✕' },
};
let disp = 'teclado';
const oyentes = new Set();
export function dispositivo() { return disp; }
export function glifo(accion) { const g = GLIFOS[accion]; return g ? g[disp] ?? g.xbox : accion; }
export function alCambiarDispositivo(f) { oyentes.add(f); }
function usar(d) {
  if (d === disp) return;
  disp = d; document.body.dataset.disp = d;
  oyentes.forEach((f) => f(d));
}
// el teclado y el ratón reales devuelven las indicaciones al teclado (los eventos sintéticos del mando no cuentan)
addEventListener('keydown', (e) => { if (e.isTrusted) usar('teclado'); }, true);
addEventListener('mousedown', (e) => { if (e.isTrusted) usar('teclado'); }, true);

// lo que se puede recorrer con la cruceta en un menú visible
const MENUS = ['#portada', '#plano', '#libreta', '.panel-final'];
function menuVisible() {
  for (const s of MENUS) for (const el of document.querySelectorAll(s)) if (!el.hidden && el.offsetParent !== null) return el;   // varios .panel-final (llamada, epílogo)
  return null;
}
const ENFOCABLES = 'button, input, [data-enfocable]';

export function crearMando({ entrada, plano, alConectar }) {
  const apretadas = new Set();   // teclas que el mando tiene «apretadas» ahora
  const antes = new Map();       // estado anterior de cada botón (para detectar pulsaciones, no repeticiones)
  let conectado = false, tipo = 'xbox', repetirT = 0, actuador = null, menuAnterior = null;

  const tecla = (code, abajo) => {
    if (abajo === apretadas.has(code)) return;
    if (abajo) apretadas.add(code); else apretadas.delete(code);
    dispatchEvent(new KeyboardEvent(abajo ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  };
  const pasarHoja = (d) => { const c = d < 0 ? 'PageUp' : 'PageDown'; tecla(c, true); tecla(c, false); };
  const zona = () => ajustes.zonaMuerta ?? 0.18;
  const suave = (v) => { const z = zona(); return Math.abs(v) < z ? 0 : Math.sign(v) * (Math.abs(v) - z) / (1 - z); };

  function avisar() {
    let el = document.getElementById('aviso-mando');
    if (!el) { el = document.createElement('div'); el.id = 'aviso-mando'; document.getElementById('marco')?.append(el); }
    el.textContent = tipo === 'ps' ? 'Mando conectado' : 'Mando conectado';
    el.classList.remove('fuera'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('fuera'), 2500);
  }

  // menú: mover el foco entre botones y controles, A acepta, izquierda/derecha cambian un deslizador
  function navegar(menu, dir) {
    const lista = [...menu.querySelectorAll(ENFOCABLES)].filter((e) => !e.disabled && e.offsetParent !== null);
    if (!lista.length) return;
    let i = lista.indexOf(document.activeElement);
    if (dir.y) { i = i < 0 ? 0 : (i + dir.y + lista.length) % lista.length; lista[i].focus(); lista[i].scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); lista[i].closest('.plano-lado')?.scrollTo?.({ left: 0 }); return; }
    const el = document.activeElement;
    if (dir.x && el?.type === 'range') { el.value = String(Math.min(+el.max, Math.max(+el.min, +el.value + dir.x * (+el.step || 0.1)))); el.dispatchEvent(new Event('input', { bubbles: true })); }
    else if (dir.x && menu.id === 'libreta') pasarHoja(dir.x);   // la cruceta, hacia el lado: otra página del cuaderno
  }
  function aceptar(menu) {
    let el = document.activeElement;
    if (!menu.contains(el)) { el = menu.querySelector('#empezar, .panel-final button') || menu.querySelector(ENFOCABLES); el?.focus(); if (el?.id !== 'empezar' && !el?.closest('.panel-final')) return; }
    if (el?.type === 'checkbox') { el.checked = !el.checked; el.dispatchEvent(new Event('input', { bubbles: true })); }
    else el?.click();
  }

  function actualizar(dt) {
    const m = [...(navigator.getGamepads?.() || [])].find((g) => g && g.connected);
    if (!m) {
      if (conectado) { conectado = false; for (const c of [...apretadas]) tecla(c, false); }
      return;
    }
    if (!conectado) {
      conectado = true;
      tipo = /xbox|xinput|045e/i.test(m.id) ? 'xbox' : /054c|playstation|dualsense|dualshock|wireless controller/i.test(m.id) ? 'ps' : 'xbox';
      actuador = m.vibrationActuator || null;
      avisar(); alConectar?.(m.id);
    }
    const b = (i) => !!m.buttons[i]?.pressed || (m.buttons[i]?.value ?? 0) > 0.4;
    const pulso = (i) => { const a = b(i), p = antes.get(i); antes.set(i, a); return a && !p; };
    const algo = m.buttons.some((x, i) => i !== 16 && x?.pressed) || m.axes.some((v) => Math.abs(v) > 0.5);
    if (algo) usar(tipo);

    const x = suave(m.axes[0] ?? 0), y = suave(m.axes[1] ?? 0);
    const menu = menuVisible();
    // al aparecer un menú (la llamada, un papel), lo que ya estaba apretado no cuenta: hay que soltar y volver a apretar
    if (menu !== menuAnterior) { menuAnterior = menu; if (menu) for (const i of [0, 1, 9]) antes.set(i, b(i)); }
    // en un menú (portada, pausa, final): la cruceta y la palanca recorren, A acepta, B o Y cierran la pausa
    if (menu) {
      for (const c of [...apretadas]) if (c.startsWith('Arrow') || c.startsWith('Shift')) tecla(c, false);
      repetirT -= dt;
      const dy = (b(13) || y > 0.5) ? 1 : (b(12) || y < -0.5) ? -1 : 0;
      const dx = (b(15) || x > 0.5) ? 1 : (b(14) || x < -0.5) ? -1 : 0;
      if ((dy || dx) && repetirT <= 0) { navegar(menu, { y: dy, x: dy ? 0 : dx }); repetirT = 0.22; }
      if (!dy && !dx) repetirT = 0;
      const a = pulso(0), menuB = pulso(9);
      if (menu.id === 'portada' && (a || menuB)) { document.getElementById('empezar')?.click(); apretadas.add('portada'); return; }
      if (a) aceptar(menu);
      if (menu.id === 'plano' || menu.id === 'libreta') {
        if (pulso(1)) tecla('Escape', true), tecla('Escape', false);
        tecla('Tab', b(3)); tecla('KeyJ', b(8));
      }
      if (menu.id === 'libreta') { if (pulso(4)) pasarHoja(-1); if (pulso(5)) pasarHoja(1); }   // LB / RB: pasar la hoja del cuaderno
      pulso(1); pulso(3); pulso(8);
      return;
    }
    if (apretadas.has('portada')) { if (!b(0) && !b(9)) apretadas.delete('portada'); else return; }   // hasta soltar el botón con que se entró

    // botones → teclas
    for (const [i, code] of Object.entries(BOTONES)) tecla(code, b(+i));
    tecla('ShiftLeft', b(6) || b(7) || b(10));
    tecla('KeyC', b(4) && b(5));   // LB + RB a la vez: apagar o encender la radio

    // caminar: palanca izquierda o cruceta, en ocho direcciones
    tecla('ArrowUp', y < -0.35 || b(12));
    tecla('ArrowDown', y > 0.35 || b(13));
    tecla('ArrowLeft', x < -0.35 || b(14));
    tecla('ArrowRight', x > 0.35 || b(15));

    // mirar: palanca derecha, como el ratón (más rápido cuanto más se empuja)
    const s = ajustes.sensibilidad ?? 1;
    const rx = suave(m.axes[2] ?? 0), ry = suave(m.axes[3] ?? 0);
    if (rx || ry) { entrada.ratonX += rx * Math.abs(rx) * dt * 950 * s; entrada.ratonY += ry * Math.abs(ry) * dt * 620 * s * (ajustes.invertirY ? -1 : 1); }
  }

  // vibración sutil (si el mando la tiene y el jugador no la apagó)
  function vibrar(fuerza = 0.4, ms = 180) {
    if (!conectado || !actuador || ajustes.vibracion === false) return;
    try { actuador.playEffect?.('dual-rumble', { duration: ms, strongMagnitude: fuerza, weakMagnitude: fuerza * 0.6 }); } catch { /* sin vibración */ }
  }

  return { actualizar, vibrar, get conectado() { return conectado; } };
}
