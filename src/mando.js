// Mando de Xbox (o cualquiera con el «mapeo estándar» del navegador), por USB o Bluetooth (28-nov). No hay que instalar
// nada: Chrome y Edge lo reconocen al apretar cualquier botón. Los botones se traducen a las mismas teclas del teclado
// (así todo lo que ya funciona con teclas funciona igual) y la palanca derecha mueve la cámara como el ratón.
//   palanca izquierda / cruceta  caminar          palanca derecha  mirar
//   A  examinar (E)              X  linterna (F)  Y  plano (Tab)    B  centrar la cámara (R) · cerrar el plano (Esc)
//   LB / RB  mover el dial (Z / X)                LT / RT o apretar la palanca izquierda  correr (Shift)
//   Menú  entrar · saltar el tutorial (Enter)     Vista  silencio (M)
const BOTONES = {
  0: 'KeyE', 2: 'KeyF', 3: 'Tab', 1: 'KeyR', 4: 'KeyZ', 5: 'KeyX', 9: 'Enter', 8: 'KeyM',
  12: 'ArrowUp', 13: 'ArrowDown', 14: 'ArrowLeft', 15: 'ArrowRight',
};
const ZONA_MUERTA = 0.18;

export function crearMando({ entrada, plano, alConectar }) {
  const apretadas = new Set();   // teclas que el mando tiene «apretadas» ahora
  let conectado = false;

  const tecla = (code, abajo) => {
    if (abajo === apretadas.has(code)) return;
    if (abajo) apretadas.add(code); else apretadas.delete(code);
    dispatchEvent(new KeyboardEvent(abajo ? 'keydown' : 'keyup', { code, key: code, bubbles: true }));
  };
  const suave = (v) => (Math.abs(v) < ZONA_MUERTA ? 0 : Math.sign(v) * (Math.abs(v) - ZONA_MUERTA) / (1 - ZONA_MUERTA));

  // un aviso chico arriba a la derecha cuando se conecta
  function avisar() {
    let el = document.getElementById('aviso-mando');
    if (!el) { el = document.createElement('div'); el.id = 'aviso-mando'; document.getElementById('marco')?.append(el); }
    el.textContent = 'Mando conectado · A examinar · X linterna · Y plano · LB/RB radio · gatillos correr';
    el.classList.remove('fuera'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.add('fuera'), 5000);
  }

  function actualizar(dt) {
    const m = [...(navigator.getGamepads?.() || [])].find((g) => g && g.connected);
    if (!m) {
      if (conectado) { conectado = false; for (const c of [...apretadas]) tecla(c, false); }
      return;
    }
    if (!conectado) { conectado = true; avisar(); alConectar?.(m.id); }
    const b = (i) => !!m.buttons[i]?.pressed || (m.buttons[i]?.value ?? 0) > 0.4;

    // en la portada, A o Menú entran al juego
    const entrar = document.getElementById('empezar');
    if (entrar && entrar.offsetParent !== null && (b(0) || b(9))) { if (!apretadas.has('portada')) { apretadas.add('portada'); entrar.click(); } return; }
    if (!b(0) && !b(9)) apretadas.delete('portada');
    if (apretadas.has('portada')) return;   // hasta soltar el botón con que se entró (que no examine al tiro)

    // botones → teclas (B cierra el plano si está abierto)
    for (const [i, code] of Object.entries(BOTONES)) {
      if (+i === 1 && plano?.abierto) { tecla('Escape', b(1)); continue; }
      if (+i >= 12 && +i <= 15) continue;   // la cruceta se suma a la palanca, más abajo
      tecla(code, b(+i));
    }
    tecla('ShiftLeft', b(6) || b(7) || b(10));

    // caminar: palanca izquierda o cruceta, en ocho direcciones
    const x = suave(m.axes[0] ?? 0), y = suave(m.axes[1] ?? 0);
    tecla('ArrowUp', y < -0.35 || b(12));
    tecla('ArrowDown', y > 0.35 || b(13));
    tecla('ArrowLeft', x < -0.35 || b(14));
    tecla('ArrowRight', x > 0.35 || b(15));

    // mirar: palanca derecha, como el ratón (más rápido cuanto más se empuja)
    const rx = suave(m.axes[2] ?? 0), ry = suave(m.axes[3] ?? 0);
    if (rx || ry) { entrada.ratonX += rx * Math.abs(rx) * dt * 950; entrada.ratonY += ry * Math.abs(ry) * dt * 620; }
  }

  return { actualizar, get conectado() { return conectado; } };
}
