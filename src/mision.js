// La segunda misión, rehecha el 28-nov (el propietario la encontró aburrida: «buscar tres manchas iguales»). Ahora son
// tres recuerdos en orden, cada uno en un lugar y con una forma distinta de pasarlo:
//   1 · TU SOMBRA EN EL MURO  frente a la plaza del baño, tu sombra está pegada al muro y te copia. Arriba, escrito con
//       sangre: 71.3. Hay que sintonizar la radio en esa frecuencia: la sombra se queda quieta, señala el cerro, el muro
//       sangra y tu propia voz dice dónde ir. Vomitas.
//   2 · EL SANATORIO          tu ficha (planta baja) dice «pieza 12, piso 2». En la pieza 12 duermes tú; al verte, las
//       paredes sangran. Al salir al pasillo se apagan las luces y viene la que gatea: hay que huir. Afuera, vomitas.
//   3 · EL BAÑO               vuelve a donde despertaste y orina en el muro. La mancha toma tu forma y sangra: «la ciudad
//       era la mancha del baño». Se abre el portón R9 (lo que sigue es como antes: la fiesta y los pasillos).
// Si te atrapan, despiertas en el baño pero no pierdes lo que ya recordaste.
import { voz } from './voces.js';
import { cine } from './cine.js';
import * as THREE from 'three';
import { lienzoTexto } from './ciudad.js';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';
import { SO } from './sanatorio.js';

export const DIAL_SOMBRA = 71.3;

export function crearMision({ escena, ciudad, siniestro, sangre, vomito, dano, audio, hud, juego, estadoJuego, jugador, sustos }) {
  const fr = siniestro.frecuencias;
  const m0 = fr[0];   // el muro de la sombra (frente a la plaza del baño)
  const ry0 = m0.fija.rotation.y, n0 = new THREE.Vector3(Math.sin(ry0), 0, Math.cos(ry0)), t0 = new THREE.Vector3(Math.cos(ry0), 0, -Math.sin(ry0));
  const bano = ciudad.sitios.bano;
  const m = { paso: 1, fase: 'ir', t: 0, vomitarEn: 0, lamina: null, avisoDial: false, pulso: 0, anticipo: new Set() };
  // lo que la historia del cuaderno deja pasar (historia.js): la sombra no habla, la columna no apunta y la mancha del
  // baño no despierta mientras falte lo anterior en la lista
  let permite = () => true;
  // un pulso de anomalía (violeta) de unos segundos
  const pulsar = (seg) => { m.pulso = Math.max(m.pulso, seg); };
  // la radio anticipa lo que va a pasar, con tu voz, unos segundos antes (una vez por vuelta)
  function anticipar(id, texto) {
    if (m.anticipo.has(id)) return;
    m.anticipo.add(id); hud.limpiar(); hud.decir(`La radio se enciende sola, con tu voz:\n${texto}`, 4.5); voz('anticipo:' + id, { forzar: true });
    audio.voz(0.8); setTimeout(() => audio.voz(0), 3000); audio.susurro?.(1); pulsar(4);
  }

  // ---------- lo que se ve
  // la frecuencia, escrita con sangre sobre el muro (01-12-2026: más grande y más roja). Antes de pasar por la casa está
  // corrida por la lluvia: sólo se lee el 7. Cuando la lista llega a la sombra, se lee entera.
  const texLegible = lienzoTexto(String(DIAL_SOMBRA), 256, 128, '#b8160b', 92);
  const texCorrida = (() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#b8160b'; g.font = 'bold 92px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(DIAL_SOMBRA), 128, 64);
    g.globalCompositeOperation = 'destination-out';   // la lluvia se llevó todo menos el siete
    g.globalAlpha = 0.86; g.fillRect(76, 0, 180, 128);   // borrado casi entero a partir del primer dígito
    for (let k = 0; k < 20; k++) { g.globalAlpha = 0.5 + Math.random() * 0.5; g.fillRect(70 + Math.random() * 180, Math.random() * 60, 5 + Math.random() * 14, 30 + Math.random() * 90); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.55; g.fillStyle = '#7a0c06';
    for (let k = 0; k < 10; k++) g.fillRect(88 + Math.random() * 150, 58 + Math.random() * 24, 3, 26 + Math.random() * 40);   // chorreado
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  })();
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.7), new THREE.MeshBasicMaterial({ map: texCorrida, transparent: true, depthWrite: false }));
  cartel.position.copy(m0.pos).addScaledVector(n0, 0.06); cartel.position.y = 2.85; cartel.rotation.y = ry0; cartel.renderOrder = 3;
  escena.add(cartel);
  // el muro sangra cuando la sombra habla; el del baño, al final
  const sangreMuro = sangre.agregar('sombra', m0.pos.x + n0.x * 0.09, 1.95, m0.pos.z + n0.z * 0.09, ry0, 5.2, 3.7);
  const sangreBano = sangre.agregar('bano', bano.centro.x, 1.55, bano.muroSur - 0.12, Math.PI, 5.6, 2.9);
  // la pieza 12 del sanatorio (piso 2, la celda del norte del centro): tres paredes
  const Y2 = 8;
  const sangrePieza = [
    sangre.agregar('pieza12a', SO.x + 0, Y2 + 1.75, SO.z - 11.86, 0, 7.4, 3.3),
    sangre.agregar('pieza12b', SO.x - 3.86, Y2 + 1.75, SO.z - 7, Math.PI / 2, 9.4, 3.3),
    sangre.agregar('pieza12c', SO.x + 3.86, Y2 + 1.75, SO.z - 7, -Math.PI / 2, 9.4, 3.3),
  ];
  // el número sobre la puerta de la pieza 12 (piso 2, al medio del pasillo, lado norte)
  const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.5),
    new THREE.MeshBasicMaterial({ map: lienzoTexto('12', 128, 92, '#1a1410', 70), color: 0xd8d0b8 }));
  placa.position.set(SO.x, Y2 + 2.55, SO.z - 1.84); escena.add(placa);
  // columna de luz roja hacia donde toca ir (la boca del cerro, el baño)
  const columna = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.19, 46, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xff2a14, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  columna.visible = false; escena.add(columna);

  // tu sombra: el cuerpo del protagonista, negro y aplastado contra el muro; copia tus movimientos
  let sombra = null;
  const marco = new THREE.Group();   // girado como el muro y aplastado en su normal
  marco.rotation.y = ry0; marco.scale.set(1.3, 1.3, 0.025); marco.visible = false;
  escena.add(marco);
  const matSombra = new THREE.MeshBasicMaterial({ color: 0x030303, transparent: true, opacity: 0, depthWrite: false });
  function prepararSombra() {
    if (sombra || !cuerpoListo()) return;
    sombra = crearCuerpo3d();
    sombra.malla.material = matSombra; sombra.brasa.visible = false; sombra.malla.renderOrder = 3;
    marco.add(sombra.malla);
  }
  const angulo = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  let along = 0;

  // ---------- reinicio (al despertar: si fue por una captura, lo recordado se queda)
  function ocultarOtras() {
    for (const k of [1, 2]) { const f = fr[k]; f.hallada = true; f.propia = true; f.oculta = true; f.fija.visible = false; f.viva.visible = false; }
    m0.propia = true; m0.dial = DIAL_SOMBRA;
  }
  function reiniciar(motivo) {
    const antes = m.paso;
    sangreMuro.apagar(); sangreBano.apagar(); sangrePieza.forEach((s) => s.apagar());
    m.t = 0; m.vomitarEn = 0; m.lamina = null; m.hallazgoEn = 0; m.pulso = 0; m.anticipo.clear();
    if (motivo === 'captura' && antes > 1) {
      // lo ya recordado se queda: si te atraparon en el sanatorio después de la pieza 12, despiertas en el último paso
      m.paso = antes === 2 && m.pieza12 ? 3 : antes;
    } else { m.paso = 1; m.pieza12 = false; }
    m.fase = m.paso === 1 ? 'ir' : m.paso === 3 ? 'volver' : m.paso >= 4 ? 'listo' : 'subir';   // con los tres recuerdos, sigue listo
    ocultarOtras();
    m0.hallada = m.paso > 1; m0.fija.visible = m.paso > 1;
    if (m.paso > 1) { sangreMuro.activar(sangre.t - 120); }   // ya sangró
    juego.halladas = Math.min(3, m.paso - 1);
    if (sombra) { marco.visible = m.paso > 1; matSombra.opacity = m.paso > 1 ? 0.85 : 0; }
  }

  // ---------- qué hacer ahora (sólo en la ciudad; en el cerro y el sanatorio mandan ellos)
  function objetivo(pj, enBano) {
    if (juego.porton) return null;
    if (m.paso === 1) {
      const d = Math.hypot(pj.x - m0.pos.x, pj.z - m0.pos.z);
      if (m.fase === 'revela') return ['Escucha. No te muevas.', null];
      if (d > 11) return ['Ve a la columna de luz roja, frente a la plaza del baño: hay algo en el muro.', m0.pos];
      const dial = juego.dial.toFixed(1);
      return [`Es tu sombra, pegada al muro: te copia. Arriba dice ${DIAL_SOMBRA}. Sintoniza la radio en ${DIAL_SOMBRA} con Z / X o la rueda del ratón (ahora: ${dial}).`, null];   // de cerca, sin columna: que se vea el número
    }
    if (m.paso === 2) return ['Tu sombra señaló el cerro. Sube al Sanatorio de la Pendiente: sal por la boca del muro este, al final de la calle central (la luz roja).', ciudad.sitios.bocaCerro];
    if (m.paso === 3) {
      if (m.fase === 'revela') return ['No te muevas. Mira la mancha.', null];
      if (enBano) return ['Orina en el muro de los urinarios: acércate al fondo y pulsa E.', { x: bano.centro.x, z: bano.muroSur - 0.6 }];
      return ['Vuelve al baño donde despertaste (la luz roja, en la plaza del sur). Ahí está el último recuerdo.', bano.puerta];
    }
    return null;
  }
  // las frecuencias que también «enganchan» el dial
  const extras = () => (m.paso === 1 && permite('sombra') ? [DIAL_SOMBRA] : []);

  // ---------- eventos que llegan del sanatorio y del baño
  function evento(nombre) {
    if (nombre === 'pieza12' && m.paso === 2 && !m.pieza12) {
      m.pieza12 = true;
      sangrePieza.forEach((s) => s.activar(sangre.t));
      estadoJuego.susto(1); sustos.temblar(0.9); audio.golpe(1.1); audio.crujido();
      dano.subir();
      m.hallazgoEn = 0.9;
      cine.empuje('pieza12', 3.4, 1.5, 0.12);   // te acercas a tu cara dormida
      return true;
    }
    if (nombre === 'salio' && m.paso === 2 && m.pieza12) { m.paso = 3; m.fase = 'volver'; m.vomitarEn = 1.1; return true; }
    return false;
  }
  // orinar: si es en el baño y toca el último recuerdo, esa mancha es la que despierta
  function orino(lamina) {
    if (m.paso !== 3 || m.fase !== 'volver' || !permite('bano')) return false;
    const p = jugador.estado.pos;
    if (Math.abs(p.x - bano.centro.x) > bano.W / 2 || Math.abs(p.z - bano.centro.z) > bano.D / 2) return false;
    m.fase = 'revela'; m.t = 0; m.lamina = lamina;
    return true;
  }

  // ---------- cada cuadro
  const ojo = new THREE.Vector3();
  function actualizar(dt, t, camara, tieneRadio) {
    prepararSombra();
    const pj = jugador.estado.pos;
    // el 71.3 con sangre: corrido hasta que la lista llega a la sombra; después, legible
    const legible = m.paso > 1 || permite('sombra'), tex = legible ? texLegible : texCorrida;
    if (cartel.material.map !== tex) { cartel.material.map = tex; cartel.material.needsUpdate = true; }
    // la columna de luz
    const destino = juego.zona === 'ciudad' && !juego.porton && permite('columna') ? (m.paso === 2 ? ciudad.sitios.bocaCerro : m.paso === 3 && m.fase === 'volver' ? bano.centro : null) : null;
    columna.visible = !!destino;
    if (destino) { columna.position.set(destino.x, 23, destino.z); columna.material.opacity = 0.22 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 4) * 0.25; }

    if (m.pulso > 0) m.pulso -= dt;
    // la radio que anticipa: frente a la puerta de la pieza 12, y al volver al baño
    if (juego.zona === 'sanatorio' && m.paso === 2 && !m.pieza12 && pj.y > 7.5 && Math.hypot(pj.x - SO.x, pj.z - (SO.z - 2)) < 6.5)
      anticipar('pieza12', '«Vas a abrir la puerta del 12.\nAdentro vas a abrir los ojos».');
    if (juego.zona === 'ciudad' && m.paso === 3 && m.fase === 'volver' && permite('bano') && Math.hypot(pj.x - bano.puerta.x, pj.z - bano.puerta.z) < 15)
      anticipar('bano', '«Vas a volver al mismo muro.\nSiempre vuelves al mismo muro».');
    if (m.hallazgoEn > 0) { m.hallazgoEn -= dt; if (m.hallazgoEn <= 0) estadoJuego.hallazgo('Eres tú, en la pieza 12: abres los ojos al mismo tiempo.\nLas paredes empiezan a sangrar. Afuera, en el pasillo, algo se levanta.'); }
    // vomitar al salir del sanatorio (un segundo después de llegar al patio)
    if (m.vomitarEn > 0 && juego.zona === 'cerro' && juego.estado === 'jugando') {
      m.vomitarEn -= dt;
      if (m.vomitarEn <= 0) { vomito.empezar(jugador); dano.subir(); hud.limpiar(); hud.decir('Afuera. El aire frío.\nSe te dobla el cuerpo antes de que lo decidas.', 3.2); }
    }

    if (juego.zona !== 'ciudad') return;
    // ---- paso 1: la sombra
    if (m.paso === 1) {
      const d = Math.hypot(pj.x - m0.pos.x, pj.z - m0.pos.z);
      const cerca = d < 12;
      if (!sombra) m0.fija.visible = true;   // sin el modelo 3D queda la mancha de siempre
      matSombra.opacity += ((cerca || m.fase === 'revela' ? 0.86 : 0) - matSombra.opacity) * Math.min(1, dt * 2);
      marco.visible = matSombra.opacity > 0.02;
      if (m.fase === 'ir' && d < 11) {
        if (permite('sombra')) {
          m.fase = 'sombra'; hud.limpiar(); audio.susurro(1.2);
          hud.decir(m.vioSombra ? `Ahora sí se lee, escrito con algo oscuro: ${DIAL_SOMBRA}.\nEs el número del dibujo del niño. Tu sombra te mira desde el muro: espera la radio.`
            : `Arriba, escrito con algo oscuro: ${DIAL_SOMBRA}.\nNo es pintura. Huele a fierro. Tu sombra espera la radio.`, 5);
        } else if (!m.vioSombra) {
          // antes de la casa: la sombra te copia, el número está corrido y ella señala hacia donde dice la lista
          m.vioSombra = true; m.senalaT = 0; hud.limpiar(); audio.susurro(0.8);
          hud.decir('Mi sombra está pegada al muro. Me copia, un poco tarde.\nArriba hay un número escrito con algo oscuro, corrido por la lluvia. Sólo se lee el siete.', 5);
          if (tieneRadio) hud.decir('La radio chisporrotea entre setenta y setenta y dos.\nNo alcanza a agarrar nada. Le falta algo.', 4.5);
          hud.decir('Mi sombra levanta el brazo y señala hacia el oeste.\nHacia donde dice la lista.', 4.5);
        }
      }
      if (m.fase !== 'revela') {
        // antes de la casa, una vez: deja de copiarte y señala el oeste (la casa, el Kumon), unos segundos
        if (m.senalaT != null && m.senalaT < 14 && m.fase === 'ir') m.senalaT += dt;
        const senala = m.fase === 'ir' && m.senalaT != null && m.senalaT < 14
          ? THREE.MathUtils.smoothstep(m.senalaT, 1.5, 2.6) * (1 - THREE.MathUtils.smoothstep(m.senalaT, 12.5, 14)) : 0;
        // te copia: misma pose, tu posición proyectada en el muro (con un poco de retraso)
        const H = jugador.figura?.huesos, S = sombra?.huesos;
        if (H && S) for (const k in S) { S[k].quaternion.copy(H[k].quaternion); S[k].position.copy(H[k].position); }
        if (S && senala > 0) {
          for (const k of ['musloI', 'musloD', 'rodillaI', 'rodillaD', 'hombroI', 'codoI']) S[k].rotation.set(0, 0, 0);
          S.hombroD.rotation.set(-1.55 * senala, 0, 0); S.codoD.rotation.set(0, 0, 0); S.cabeza.rotation.set(0, 0.9 * senala, 0);
        }
        const objetivoA = THREE.MathUtils.clamp((pj.x - m0.pos.x) * t0.x + (pj.z - m0.pos.z) * t0.z + 1.9, -4.4, 4.4);   // corrida: un farol de lado
        along += (objetivoA - along) * Math.min(1, dt * 3);
        if (sombra) sombra.malla.rotation.y = senala > 0.3 ? angulo(-Math.PI / 2 - ry0) : angulo(jugador.estado.rumbo - ry0);
        marco.position.copy(m0.pos).addScaledVector(t0, along).addScaledVector(n0, 0.04); marco.position.y = 0.12;
        // ¿sintonizada?
        if (m.fase === 'sombra' && tieneRadio && Math.abs(juego.dial - DIAL_SOMBRA) < 0.25 && d < 12 && juego.estado === 'jugando') {
          m.fase = 'revela'; m.t = 0; juego.dial = DIAL_SOMBRA;
          audio.pulsos3(); estadoJuego.susto(0.6); hud.limpiar(); hud.decir('La sombra deja de copiarte.', 2.5);
          cine.empuje('sombra', 3.2, 0.7, 0.02);   // una pausa, de cara al muro, antes de la revelación
        }
      } else {
        m.t += dt;
        // se queda de perfil y levanta el brazo: señala el este (el cerro)
        const giro = THREE.MathUtils.smoothstep(m.t, 0.8, 1.8);
        if (sombra) sombra.malla.rotation.y = angulo(Math.PI / 2 - ry0) * giro + sombra.malla.rotation.y * (1 - giro);
        if (sombra?.huesos && m.t > 0.8) {
          const S = sombra.huesos, e = THREE.MathUtils.smoothstep(m.t, 1.0, 2.2);
          S.hombroD.rotation.set(-1.55 * e, 0, 0); S.codoD.rotation.set(0, 0, 0); S.cabeza.rotation.set(0, -0.9 * e, 0);
          for (const k of ['musloI', 'musloD', 'rodillaI', 'rodillaD', 'hombroI', 'codoI']) S[k].rotation.set(0, 0, 0);
        }
        if (m.t > 1.2 && !sangreMuro.activa) { sangreMuro.activar(sangre.t); audio.crujido(); sustos.temblar(0.4); }
        if (m.t > 1.6 && m.t - dt <= 1.6) { hud.limpiar(); hud.decir(`La radio, en ${DIAL_SOMBRA}, habla con tu voz:\n«Pieza 12. Sanatorio de la Pendiente. Ahí te dejaste».`, 5); audio.voz(0.8); voz('radio:71.3:pieza12', { forzar: true }); }
        if (m.t > 4.4 && m.t - dt <= 4.4) audio.voz(0);
        if (m.t > 5.0 && m.t - dt <= 5.0) { vomito.empezar(jugador); dano.subir(); }
        if (m.t > 8.6) {
          m.paso = 2; m.fase = 'subir';
          m0.hallada = true; m0.fija.visible = true;
          estadoJuego.hallazgo('Tu sombra se quedó en el muro, señalando el este: el cerro. Pieza 12.\nPero el cuaderno pide otra cosa antes: un teléfono, junto al puente.');
        }
      }
    }
    // ---- paso 3: la mancha del baño
    if (m.paso === 3 && m.fase === 'revela') {
      m.t += dt;
      const l = m.lamina;
      if (l && m.t > 1.0 && !l.forma) { l.edad = 99; }   // toma tu forma ya (main.js la cambia a la silueta)
      if (m.t > 1.2 && !sangreBano.activa) { sangreBano.activar(sangre.t); audio.crujido(); }
      bano.luz.intensity = m.t < 5 ? (Math.random() < 0.3 ? 0.4 : 5) : 5;
      if (l) { const s = 1 + Math.sin(m.t * 3) * 0.04 * Math.min(1, m.t / 2); l.plano.scale.set(s, s, 1); }   // respira
      if (m.t > 2.4 && m.t - dt <= 2.4) { hud.limpiar(); hud.decir('La mancha respira. Tiene tu forma.\nLa radio, sola, en 31.7: «La ciudad era la mancha del baño».', 5); voz('mancha:31.7', { forzar: true }); cine.empuje('mancha', 3.8, 0.9, 0.05); estadoJuego.susto(0.7); sustos.temblar(0.5); }
      if (m.t > 7.4) {
        m.paso = 4; m.fase = 'listo';
        estadoJuego.hallazgo('Recordaste las tres veces.');
      }
    }
  }

  ocultarOtras();
  return { conectar: (o) => { permite = o.permite || permite; }, get anomalia() { return (m.pulso > 0 ? 0.3 : 0) + (m.fase === 'revela' ? 0.33 : 0); }, reiniciar, objetivo, evento, orino, actualizar, extras, get paso() { return m.paso; }, get fase() { return m.fase; }, depurar: m, cartel };
}
