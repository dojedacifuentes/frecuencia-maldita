// Pantalla completa (28-nov): un botón en la esquina (en la portada y jugando) y la tecla P. Usa la API del navegador
// sobre todo el marco (la imagen y los textos); si el navegador no la tiene (iPhone), el botón no aparece: ahí la página
// ya ocupa toda la pantalla.
export function crearPantallaCompleta(marco = document.getElementById('marco')) {
  const puede = !!(marco.requestFullscreen || marco.webkitRequestFullscreen);
  const boton = document.createElement('button');
  boton.id = 'pantalla';
  boton.type = 'button';
  boton.hidden = !puede;
  marco.append(boton);

  const activa = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function pintar() {
    const en = activa();
    boton.textContent = en ? '⤡ salir' : '⤢ pantalla completa';
    boton.title = en ? 'Salir de la pantalla completa (P o Esc)' : 'Pantalla completa (P)';
    boton.setAttribute('aria-pressed', String(en));
  }
  async function alternar() {
    try {
      if (activa()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else await (marco.requestFullscreen || marco.webkitRequestFullscreen).call(marco, { navigationUI: 'hide' });
    } catch { /* el navegador lo negó: sigue en ventana */ }
    boton.blur();   // que Enter o Espacio no lo vuelvan a apretar
  }
  boton.addEventListener('click', (e) => { e.stopPropagation(); alternar(); });
  addEventListener('keydown', (e) => { if (e.code === 'KeyP' && !e.repeat && puede) alternar(); });
  document.addEventListener('fullscreenchange', pintar);
  document.addEventListener('webkitfullscreenchange', pintar);
  pintar();
  return { alternar, activa };
}
