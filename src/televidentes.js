// La vitrina tiene público (pedido del propietario, 01-12-2026: «habitantes dependientes de televisores»).
// Un hombre con tu abrigo está pegado al vidrio, con las manos sobre las pantallas, mirándose en vivo (la vitrina
// muestra lo que hay delante: también a él). No se mueve, y tapa la ranura donde va el casete.
//   · La pista ya estaba en el juego: «En la vitrina hay una radio vieja sintonizada en 94.3». Las pantallas comen de
//     esa señal: si sintonizas 94.3 cerca, tu radio se la roba y las pantallas se llenan de nieve.
//   · Sin su programa, el hombre entra en pánico (golpea el vidrio, se agarra la cabeza), mira a todos lados y se va
//     a arrodillar frente a un televisor chico sobre un cajón, a unos pasos. Ese también te muestra a ti.
//   · Si vuelves a robar la señal, las dos pantallas se apagan y él se tapa la cabeza; pero ya no vuelve al vidrio.
// Todo reutilizado: la misma malla del protagonista (crearCuerpo3d), el mismo filtro de cámara de vigilancia
// (matCCTV, con un parámetro nuevo: «corte») y sonidos que ya existían. Un cajón y un televisor de cajas.
import * as THREE from 'three';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';

export const FREC_VITRINA = 94.3;
const angulo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function crearTelevidente({ escena, tvs, matCCTV, colisiones, material }) {
  // la fachada: normal hacia la calle y tangente a lo largo del muro
  const rot = tvs[0].rotation.y, n = { x: Math.sin(rot), z: Math.cos(rot) }, tg = { x: Math.cos(rot), z: -Math.sin(rot) };
  const centro = tvs.reduce((a, m) => ({ x: a.x + m.position.x / tvs.length, z: a.z + m.position.z / tvs.length }), { x: 0, z: 0 });
  const VIDRIO = { x: centro.x + n.x * 0.5, z: centro.z + n.z * 0.5 };
  const CAJON = { x: centro.x + n.x * 1.7 + tg.x * 3.2, z: centro.z + n.z * 1.7 + tg.z * 3.2 };
  const ARRODILLA = { x: CAJON.x - tg.x * 0.75, z: CAJON.z - tg.z * 0.75 };   // al lado del cajón, mirándolo

  // el cajón con el televisor chico (su pantalla usa la misma imagen en vivo que la vitrina)
  const cajon = new THREE.Group(); cajon.position.set(CAJON.x, 0, CAJON.z); cajon.rotation.y = rot + Math.PI / 2; escena.add(cajon);
  { const madera = material('t_puerta');
    const c = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.55, 0.6), madera); c.position.y = 0.275; cajon.add(c);
    const tele = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.4, 0.42), new THREE.MeshLambertMaterial({ color: 0x2a2826 })); tele.position.y = 0.75; cajon.add(tele);
    const pant = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.3), matCCTV); pant.position.set(0, 0.76, -0.215); pant.rotation.y = Math.PI; cajon.add(pant); }
  colisiones.push({ x0: CAJON.x - 0.45, x1: CAJON.x + 0.45, z0: CAJON.z - 0.45, z1: CAJON.z + 0.45 });

  const s = { estado: 'vidrio', t: 0, corte: 0, vio: false, grito: false, raiz: new THREE.Group(), c: null, fase: 0 };
  escena.add(s.raiz);
  function armar() {
    if (s.c || !cuerpoListo()) return;
    s.c = crearCuerpo3d(); s.c.brasa.visible = false; s.raiz.add(s.c.malla);
    ponerEnVidrio();
  }
  function ponerEnVidrio() { s.raiz.position.set(VIDRIO.x, 0, VIDRIO.z); s.raiz.rotation.y = rot + Math.PI; s.estado = 'vidrio'; s.t = 0; }

  // poses (los huesos a mano; posar() reinicia el cuerpo y luego se ajusta)
  function pegado(t) {   // la frente casi en el vidrio, las manos abiertas sobre las pantallas
    s.c.posar('quieto', 0, t); const H = s.c.huesos;
    H.columna.rotation.x = 0.18; H.cuello.rotation.x = 0.15; H.cabeza.rotation.y = Math.sin(t * 11) * 0.02;
    H.hombroI.rotation.x = H.hombroD.rotation.x = -1.75; H.hombroI.rotation.z = 0.25; H.hombroD.rotation.z = -0.25;
    H.codoI.rotation.x = H.codoD.rotation.x = -0.35;
  }
  function panico(t) {   // se agarra la cabeza y la sacude
    s.c.posar('quieto', 0, t); const H = s.c.huesos;
    H.hombroI.rotation.x = H.hombroD.rotation.x = -2.5; H.codoI.rotation.x = H.codoD.rotation.x = -2.0;
    H.hombroI.rotation.z = 0.35; H.hombroD.rotation.z = -0.35;
    H.columna.rotation.x = 0.35; H.cabeza.rotation.y = Math.sin(t * 17) * 0.5;
  }
  function deRodillas(t, tapado) {   // de rodillas frente al televisor chico
    s.c.posar('quieto', 0, t); const H = s.c.huesos;
    H.cadera.position.y -= 0.42; H.rodillaI.rotation.x = H.rodillaD.rotation.x = 1.55; H.musloI.rotation.x = H.musloD.rotation.x = -0.1;
    if (tapado) { H.hombroI.rotation.x = H.hombroD.rotation.x = -2.5; H.codoI.rotation.x = H.codoD.rotation.x = -2.0; H.columna.rotation.x = 0.6; }
    else { H.columna.rotation.x = 0.45; H.cuello.rotation.x = 0.35; H.hombroI.rotation.x = H.hombroD.rotation.x = -0.9; H.codoI.rotation.x = H.codoD.rotation.x = -0.6; }
  }

  // ctx: { dial, radioApagada, hud, audio }
  function actualizar(dt, t, jugador, ctx) {
    armar();
    const pj = jugador.pos, d = Math.hypot(pj.x - centro.x, pj.z - centro.z);
    const roba = !ctx.radioApagada && Math.abs(ctx.dial - FREC_VITRINA) < 0.35 && d < 14;
    s.corte += ((roba ? 1 : 0) - s.corte) * Math.min(1, dt * 3);
    matCCTV.uniforms.corte.value = s.corte;
    if (!s.c) return;
    if (d > 45) return;   // lejos no hace falta moverlo
    s.t += dt;
    if (!s.vio && s.estado === 'vidrio' && d < 7) {
      s.vio = true; ctx.hud.limpiar();
      ctx.hud.decir('Alguien con tu abrigo, pegado a la vitrina.\nSe mira en las pantallas sin parpadear.', 3.5);
    }
    if (s.estado === 'vidrio') {
      pegado(t);
      if (s.corte > 0.6) {
        s.estado = 'panico'; s.t = 0; ctx.audio.chirrido();
        if (!s.grito) { s.grito = true; ctx.hud.limpiar(); ctx.hud.decir('Golpea el vidrio: «¡Me estaba viendo! ¿Quién me apagó?»', 3.2); }
      }
    } else if (s.estado === 'panico') {
      panico(t);
      if (Math.floor(s.t * 3) !== Math.floor((s.t - dt) * 3) && s.t < 1.4) ctx.audio.golpes(new THREE.Vector3(VIDRIO.x, 1.4, VIDRIO.z), d);
      if (s.t > 1.9) { s.estado = 'camina'; s.t = 0; }
    } else if (s.estado === 'camina') {
      const dx = ARRODILLA.x - s.raiz.position.x, dz = ARRODILLA.z - s.raiz.position.z, dd = Math.hypot(dx, dz);
      const meta = Math.atan2(dx, dz);
      s.raiz.rotation.y += angulo(meta - s.raiz.rotation.y) * Math.min(1, dt * 6);
      s.fase += dt * 9; s.c.posar('camina', s.fase, t);
      s.c.huesos.cabeza.rotation.y = Math.sin(t * 6) * 0.4;   // mira a todos lados mientras va
      const paso = Math.min(dd, dt * 1.5);
      if (dd > 0.05) { s.raiz.position.x += dx / dd * paso; s.raiz.position.z += dz / dd * paso; }
      else { s.estado = 'cajon'; s.t = 0; }
    } else {   // 'cajon': de rodillas, mirando el televisor chico; si le roban la señal otra vez, se tapa
      s.raiz.rotation.y += angulo(Math.atan2(CAJON.x - s.raiz.position.x, CAJON.z - s.raiz.position.z) - s.raiz.rotation.y) * Math.min(1, dt * 4);
      deRodillas(t, s.corte > 0.6);
    }
  }
  // tapa la ranura del casete mientras siga pegado al vidrio
  const bloquea = () => s.estado === 'vidrio';
  // frente a la vitrina, mientras él siga ahí, es una escena de mirar (la sombra espera: main.js)
  const enEscena = (pj) => s.estado !== 'cajon' && Math.hypot(pj.x - centro.x, pj.z - centro.z) < 14;
  function reiniciar() { s.vio = false; s.grito = false; s.corte = 0; matCCTV.uniforms.corte.value = 0; ponerEnVidrio(); }
  return { actualizar, bloquea, escena: enEscena, reiniciar, depurar: { s, VIDRIO, CAJON, centro, cajon } };
}
