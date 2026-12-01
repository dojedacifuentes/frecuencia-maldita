// Enseñar jugando (fase 6): ya no hay una caja con siete pasos. Una indicación mínima aparece abajo sólo cuando hace
// falta y se va en cuanto el jugador lo hace: caminar (si no se mueve), mirar, la linterna (cuando está oscuro afuera),
// la radio (cuando la tiene y no la ha tocado), el plano y el cuaderno (al salir del baño). Los botones que se dibujan
// son los del último dispositivo usado (teclado o mando). Enter / Menú lo apaga todo.
import { glifo, alCambiarDispositivo } from './mando.js';

const PISTAS = [
  { id: 'caminar', cuando: (s) => s.t > 2.5, listo: (s) => s.camino > 1.5, txt: () => `<kbd>${glifo('caminar')}</kbd> caminar` },
  { id: 'mirar', cuando: (s) => s.camino > 1.5 && s.t > 6, listo: (s) => s.giro > 0.8 || s.t > 16, txt: () => `<kbd>${glifo('mirar')}</kbd> mirar` },
  { id: 'radio', cuando: (s) => s.camino > 1.5 && s.tieneRadio && s.t > 9, listo: (s) => s.dial > 4, txt: () => `<kbd>${glifo('radio')}</kbd> radio` },
  { id: 'linterna', cuando: (s) => s.afuera && s.tAfuera > 4, listo: (s) => s.linterna, txt: () => `<kbd>${glifo('linterna')}</kbd> linterna` },
  { id: 'plano', cuando: (s) => s.afuera && s.tAfuera > 14, listo: (s) => s.plano || s.tAfuera > 34, txt: () => `<kbd>${glifo('plano')}</kbd> plano · <kbd>${glifo('diario')}</kbd> cuaderno` },
  { id: 'correr', cuando: (s) => s.afuera && s.tAfuera > 40, listo: (s) => s.corrio || s.tAfuera > 52, txt: () => `<kbd>${glifo('correr')}</kbd> correr` },
];

export function crearTutorial(audio) {
  let caja = document.getElementById('pista');
  if (!caja) { caja = document.createElement('div'); caja.id = 'pista'; caja.className = 'fuera'; document.getElementById('hud')?.append(caja); }
  // la caja vieja de siete pasos ya no se usa
  const vieja = document.getElementById('tutorial'); if (vieja) vieja.hidden = true;
  let activo = false, s = null, antes = null, actual = null;
  const hechas = new Set();

  function pintar() { caja.innerHTML = actual ? actual.txt() : ''; caja.classList.toggle('fuera', !actual); }
  alCambiarDispositivo(() => pintar());

  function empezar() {
    activo = true; hechas.clear(); antes = null; actual = null;
    s = { camino: 0, giro: 0, linterna: false, dial: 0, plano: false, accion: false, afuera: false, t: 0, tAfuera: 0, tieneRadio: false, corrio: false };
    pintar();
  }
  function terminar() { activo = false; actual = null; pintar(); }
  function accion() { if (activo && s) s.accion = true; }
  function planoCerrado() { if (activo && s) s.plano = true; }

  // d: { pos, yaw, linterna, dial, afuera, tieneRadio, corriendo }
  function actualizar(dt, d) {
    if (!activo) return;
    if (antes) {
      s.camino += Math.hypot(d.pos.x - antes.x, d.pos.z - antes.z);
      s.giro += Math.abs(d.yaw - antes.yaw);
      s.dial += Math.abs(d.dial - antes.dial);
    }
    antes = { x: d.pos.x, z: d.pos.z, yaw: d.yaw, dial: d.dial };
    s.t += dt;
    if (d.linterna) s.linterna = true;
    if (d.corriendo) s.corrio = true;
    s.tieneRadio = !!d.tieneRadio;
    s.afuera = d.afuera; if (d.afuera) s.tAfuera += dt;
    // la pista actual se va cuando está hecha; la siguiente aparece cuando corresponde
    if (actual && actual.listo(s)) { hechas.add(actual.id); actual = null; pintar(); }
    if (!actual) {
      const p = PISTAS.find((x) => !hechas.has(x.id) && x.cuando(s));
      if (p) { if (p.listo(s)) hechas.add(p.id); else { actual = p; pintar(); } }
      if (hechas.size === PISTAS.length) terminar();
    }
  }

  return { empezar, terminar, actualizar, accion, planoCerrado, get activo() { return activo; } };
}
