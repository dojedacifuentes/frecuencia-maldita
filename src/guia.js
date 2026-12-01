// Orientación sin tutoriales (pedido del propietario, 29-11: «está muy poca info, debe ser más intuitivo»).
// Si el jugador pasa un rato sin avanzar, el juego le recuerda dónde ir, de menos a más:
//   · a los 35 s sin cambiar de objetivo (o al quedarse quieto 6 s), el objetivo vuelve a aparecer arriba;
//   · a los 75 s, el protagonista piensa una pista concreta (dónde está el próximo recuerdo y cómo se llega);
//   · a los 150 s, la pista se repite con más detalle. Cada pista, una vez por objetivo.
// Nada de esto ocurre en persecuciones ni durante escenas.
// el recuerdo que falta, dicho de dos maneras: el lugar (para un mapa) y una frase (para una voz del juego)
export function siguienteRecuerdo(halladas) {
  return [
    ['el muro frente a la plaza del baño', 'Tu sombra te espera en el muro frente a la plaza del baño. Arriba dice 71.3.'],
    ['el sanatorio del cerro', 'Sube al sanatorio del cerro, por la boca del muro este. Pieza 12.'],
    ['el baño donde despertaste', 'Vuelve al baño donde despertaste. Al muro de los urinarios.'],
    ['el portón R9, al norte', 'El portón R9 ya te espera. Al norte, pasando el puente.'],
  ][Math.min(3, halladas)];
}

export function crearGuia({ juego, mision, hud, conciencia, jugador, cine, historia }) {
  let clave = null, t = 0, quieto = 0, dadas = new Set(), recordado = 0;

  // dónde está el próximo recuerdo, dicho como lo pensaría él: [primera pista, pista detallada]
  function pistas() {
    if (juego.zona === 'sanatorio' && mision.paso === 2 && historia && !historia.permite('ficha')) return ['Sin mi número no voy a encontrar la ficha. Tengo que bajar a la ciudad.', 'La puerta del oeste da al patio. Abajo, el cuaderno dice qué va primero.'];
    if (juego.zona === 'sanatorio' && mision.paso === 2) return ['Mi ficha. En el archivo de la planta baja: la segunda puerta del lado norte.', 'La ficha decía pieza 12, segundo piso. Las escaleras están al fondo.'];
    if (juego.zona === 'cerro' && mision.paso === 2) return ['El sanatorio está arriba. Hay que subir los peldaños, o el ascensor.', 'Ciento treinta y siete peldaños, al norte. O el ascensor de la izquierda.'];
    const h = historia?.pistas(); if (h) return h;   // lo que sigue en la lista del cuaderno (historia.js)
    if (juego.halladas >= 3 && !juego.porton) return null;   // frente al portón, las pistas las da main.js (13.9)
    if (juego.porton) return ['La música viene del norte. El portón de la fábrica está abierto.', 'El portón R9: al norte, cruzando el canal por el puente.'];
    if (mision.paso === 1 && mision.fase === 'ir') return ['Hay una columna de luz roja frente a la plaza del baño.\nAlgo me espera en ese muro.', 'La luz roja está muy cerca del baño. La flecha roja del plano chico apunta hacia ella.'];
    if (mision.paso === 1) return ['Mi sombra está en el muro. Arriba hay un número escrito con sangre.\nLa radio.', 'El número del muro es una frecuencia: 71.3. Hay que mover el dial hasta ahí, cerca del muro.'];
    if (mision.paso === 2) return ['Mi sombra señaló el cerro. El sanatorio está allá arriba, al este.', 'Al final de la calle central, en el muro del este, hay una boca. Por ahí se sube al cerro.'];
    if (mision.paso === 3) return ['Tengo que volver al baño donde desperté. Al muro de los urinarios.', 'El baño está en la plaza del sur, con la luz roja. Hay que acercarse al fondo, a los urinarios.'];
    return null;
  }

  function actualizar(dt, peligro = 0) {
    if (juego.estado !== 'jugando' || cine?.activa) return;
    const ahora = `${juego.zona}|${mision.paso}|${mision.fase}|${juego.porton}|${historia?.actual()}`;
    if (ahora !== clave) { clave = ahora; t = 0; recordado = 0; dadas = new Set(); return; }
    t += dt;
    quieto = jugador.estado.velocidad > 0.2 ? 0 : quieto + dt;
    if (peligro > 0.3) return;
    // el objetivo vuelve a la vista
    if ((t > 35 && t - recordado > 35) || (quieto > 6 && t - recordado > 20)) { recordado = t; hud.recordarObjetivo(8); }
    // las pistas del protagonista
    const p = pistas(); if (!p) return;
    if (t > 75 && !dadas.has(0)) { dadas.add(0); conciencia.pensar(p[0], { id: 'guia:' + clave + ':0', ya: true, seg: 6 }); }
    if (t > 150 && !dadas.has(1)) { dadas.add(1); conciencia.pensar(p[1], { id: 'guia:' + clave + ':1', ya: true, seg: 6 }); hud.recordarObjetivo(10); }
  }
  return { actualizar };
}
