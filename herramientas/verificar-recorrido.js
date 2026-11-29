// Prueba en el navegador con herramientas/capturas.mjs eval. Reposiciona entre hitos.
export function verificarRecorrido(J) {
  const pasos = [], pj = J.jugador.estado, juego = J.juego;
  function exigir(ok, nombre) {
    if (!ok) throw Error(pasos.join(' > ') + ' / ' + nombre + ' ' + JSON.stringify([juego.estado,juego.zona,juego.dial,J.mision.fase,pj.pos,J.inventario.lleva.radio]));
    pasos.push(nombre);
  }
  function colocar(x,z,y=0) { pj.pos.set(x,y+.15,z); pj.vy=0; }
  function usar(etiqueta,y=0) {
    const c=J.interaccion.depurar.find(c=>c.zona===juego.zona && (typeof c.etiqueta==='function'?c.etiqueta():c.etiqueta)===etiqueta);
    if (!c) exigir(false,etiqueta);
    const p=typeof c.pos==='function'?c.pos():c.pos;
    colocar(p.x,p.z,y); J.avanzar(.04);
    J.interaccion.actualizar(pj,juego.zona,true);
    exigir(document.querySelector('#accion').textContent.includes(etiqueta) && J.interaccion.usar(),etiqueta);
  }
  exigir(juego.estado==='jugando','inicio');
  usar('recoger la radio');
  const sombra=J.siniestro.frecuencias[0];
  colocar(sombra.pos.x+Math.sin(sombra.fija.rotation.y)*2,sombra.pos.z+Math.cos(sombra.fija.rotation.y)*2);
  juego.dial=71.3; for(let i=0;i<96 && J.mision.paso===1;i++) J.avanzar(.1); exigir(J.mision.paso===2,'sombra 71.3');
  usar('subir al cerro (el sanatorio)'); J.avanzar(1.4);
  usar('subir en el ascensor'); J.avanzar(17);
  exigir(pj.pos.y>10,'viaje en funicular');
  usar('entrar al sanatorio',J.cerro.llegadas.cerro.patio.y); J.avanzar(1.4);
  usar('buscar tu ficha'); usar('mirar al que duerme',8); J.avanzar(2);
  usar('salir al patio'); J.avanzar(1.4);
  exigir(J.mision.paso===3,'pieza 12 y salida');
  usar('volver a la ciudad'); J.avanzar(1.4);
  const b=J.ciudad.sitios.bano;
  colocar(b.centro.x,b.muroSur-.8); pj.rumbo=0;
  exigir(J.orinar(),'mancha del baño'); J.avanzar(8);
  exigir(juego.porton && juego.halladas===3,'R9 desbloqueado');
  const porton=J.ciudad.sitios.porton.position; colocar(porton.x,porton.z+2);
  J.avanzar(1.5); exigir(juego.zona==='fiesta','fiesta');
  const f=J.fiesta.zona; colocar(f.entrada.x,f.zNorte-6); J.avanzar(.1);
  exigir(J.fiesta.depurar.garganta.activa,'persecución');
  colocar(f.entrada.x,f.zFin+.9); J.avanzar(.1); exigir(juego.estado==='final',juego.desenlace);
  return pasos;
}
