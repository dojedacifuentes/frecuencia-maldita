// El sanatorio, más turbulento (pedido del propietario, 01-12-2026). Todo con lo que ya hay: las mismas cuatro luces que
// siguen al piso cambian de intensidad, la linterna se vuelve necesaria y las «personas» son copias del protagonista
// (crearCuerpo3d, la misma malla de los Testigos, del que duerme y de R9) en poses imposibles. Sin luces nuevas, sin
// texturas nuevas, sin archivos nuevos: cajas sin textura, huesos que se doblan y sonidos que ya estaban.
//   · Turbulencia: cada 25–45 s un episodio corto, en un orden que no se repite seguido: parpadeo con chisporroteo,
//     temblor (golpes arriba) o corte de luz de 5–8 s. El corte siempre avisa (parpadeo fuerte y el golpe de un relé)
//     y siempre vuelve (otro relé), para que no parezca un error. El primero dice qué hacer. Nunca durante la
//     persecución de la que gatea.
//   · El dormitorio del piso 1: tres camas pegadas al techo, que también apuntan al rincón. Dos pacientes acostados
//     arriba, boca abajo. Con la linterna encima, uno se descuelga despacio y queda colgando de los pies, con la cara a
//     la altura de la tuya, y gira para seguirte; el otro te sigue con la cabeza desde la cama. En cada corte cambian:
//     uno se muda de cama y el otro queda colgando o vuelve a acostarse.
//   · Dos cuerpos incompletos que reaccionan a la luz (tres conductas: congelarse, acercarse a oscuras, taparse):
//       la sábana (planta baja, pasillo): con luz no se mueve; a oscuras avanza un tramo arrastrando la silla; si la
//       alumbras mucho gira la cabeza, y chirría cuando le quitas la luz.
//       el sin cara (piso 2, pasillo): le falta un brazo y la cara es lisa; con luz se tapa con el brazo que tiene y
//       se da vuelta; a oscuras te mira y da un paso. En los cortes desaparece y vuelve más cerca.
//     Si llegas a tocarlos, ya no están (vuelven en el próximo corte): nunca bloquean el paso.
//   · El de la tele (planta baja, sala de espera): de rodillas, con las manos en la pantalla. En un corte se desespera:
//     se levanta, golpea la tele y te mira. Cuando vuelve la luz, se vuelve a arrodillar.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';
import { cine } from './cine.js';

const azar = (a, b) => a + Math.random() * (b - a);
const suave = (u) => u * u * (3 - 2 * u);
const ORDEN = ['parpadeo', 'corte', 'temblor', 'corte', 'parpadeo', 'corte'];   // se repite; nunca dos cortes seguidos
const RINCON = { x: -4.8, z: -11.4 };   // el rincón vacío del dormitorio (sanatorio.js)
// las camas del techo: sanatorio.js las arma en su lote (la misma madera y las mismas sábanas que las del piso, sin
// costo de dibujo); aquí sólo se cuelgan los pacientes
export const CAMAS_TECHO = [[-16.5, -9], [-13.1, -6.2], [-9.7, -9.2]].map(([x, z]) => ({ x, z, rot: Math.atan2(RINCON.x - x, RINCON.z - z) + Math.PI }));

export function crearTerrorSanatorio({ grupo, PISO, tele }) {
  const e = { proximo: 12, n: 0, tipo: null, t: 0, dur: 0, luz: 1, negro: false, latT: 0, aviso: false, vioTecho: false, vioTele: false, cortes: 0 };
  // materiales sin textura: fierro de hospital, colchón y sábana (con un poco de luz propia, para que se lean a oscuras)
  const sabana = new THREE.MeshLambertMaterial({ color: 0xd8d4c8, emissive: 0x24221e });
  const fierro = new THREE.MeshLambertMaterial({ color: 0x5a5e5a });
  const caja = (padre, geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); padre.add(m); return m; };
  const angulo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

  // ------------------------------------------------------------------ las camas del techo (piso 1, dormitorio)
  const TECHO = PISO[1] + 3.78;
  const camasTecho = CAMAS_TECHO.map(({ x, z, rot }) => {   // un punto de anclaje por cama (la cama la dibuja el lote)
    const g = new THREE.Group(); g.position.set(x, TECHO, z); g.rotation.y = rot; grupo.add(g);
    return g;
  });
  // dos pacientes (se arman cuando el modelo está listo): acostados boca abajo, mirando el piso; una sábana hasta la cintura
  const pacientes = [];
  function armarPacientes() {
    if (pacientes.length || !cuerpoListo()) return;
    for (const [k, modo] of [[0, 'se descuelga'], [1, 'mira']]) {
      const c = crearCuerpo3d(); c.brasa.visible = false;
      // pivote (en la cama) → colgar (en los pies: gira hacia abajo) → giro (sobre el largo del cuerpo) → el cuerpo
      const pivote = new THREE.Group(), colgar = new THREE.Group(), giro = new THREE.Group();
      pivote.add(colgar); colgar.add(giro); giro.add(c.malla); colgar.position.set(0, 0, -0.88);
      c.malla.rotation.x = Math.PI / 2;   // de pie → acostado boca abajo, con la cabeza hacia +z (la cabecera)
      caja(pivote, new THREE.BoxGeometry(0.66, 0.1, 1.05), sabana, 0, -0.17, -0.38);   // la sábana se queda en la cama
      const pa = { c, pivote, colgar, giro, modo, cama: k, doblez: 0, luzT: 0, quejo: false };
      pacientes.push(pa); ponerEnCama(pa, k);
    }
  }
  function ponerEnCama(pa, k) { pa.cama = k; camasTecho[k].add(pa.pivote); pa.pivote.position.set(0, -0.8, -0.05); }

  // ------------------------------------------------------------------ la sábana (planta baja, pasillo)
  const sab = { g: new THREE.Group(), cabeza: new THREE.Group(), x0: -11, pasos: 0, oscT: 0, luzT: 0, fuera: false };
  {
    const g = sab.g; g.position.set(sab.x0, PISO[0], 1.55); g.rotation.y = Math.PI; grupo.add(g);   // contra el muro sur, mirando al pasillo
    // todo en tres mallas (la silla, la sábana, la cabeza que gira): pocas llamadas de dibujo
    const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion();
    const pieza = (geo, x, y, z, sx = 1, sy = 1, sz = 1) => geo.applyMatrix4(m4.compose(new THREE.Vector3(x, y, z), q0, new THREE.Vector3(sx, sy, sz)));
    const silla = [[-0.22, -0.2], [0.22, -0.2], [-0.22, 0.2], [0.22, 0.2]].map(([dx, dz]) => pieza(new THREE.BoxGeometry(0.04, 0.45, 0.04), dx, 0.22, dz));
    silla.push(pieza(new THREE.BoxGeometry(0.5, 0.05, 0.5), 0, 0.46, 0));
    g.add(new THREE.Mesh(mergeGeometries(silla), fierro));
    g.add(new THREE.Mesh(mergeGeometries([
      pieza(new THREE.BoxGeometry(0.56, 0.85, 0.5), 0, 0.9, 0.02),
      pieza(new THREE.SphereGeometry(0.2, 7, 5), 0.22, 1.2, 0.06, 1, 0.7, 1.3),   // un hombro de más
      pieza(new THREE.BoxGeometry(0.6, 0.5, 0.04), 0, 0.42, 0.27),               // la tela que cae hasta el piso
    ]), sabana));
    g.add(sab.cabeza); sab.cabeza.position.set(-0.05, 1.42, 0);
    caja(sab.cabeza, new THREE.SphereGeometry(0.16, 7, 5), sabana, 0, 0, 0).scale.set(1, 1.15, 0.9);
  }
  // ------------------------------------------------------------------ el sin cara (piso 2) y el de la tele (sala de espera)
  const sinCara = { c: null, x0: 6, pasos: 0, oscT: 0, tapa: 0, fuera: false, vuelve: false };
  const tv = { c: null, estado: 'rodillas', t: 0, golpes: 0 };
  function armarPersonas() {
    if (sinCara.c || !cuerpoListo()) return;
    const a = crearCuerpo3d(); a.brasa.visible = false;
    a.malla.material = a.malla.material.clone(); a.malla.material.color.setHex(0x8e8a80);   // desteñido
    a.huesos.hombroI.scale.setScalar(0.001);   // le falta el brazo izquierdo
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.22), new THREE.MeshLambertMaterial({ color: 0x9a948a }));
    placa.position.set(0, 0.09, 0.105); a.huesos.cabeza.add(placa);   // la cara, lisa
    a.malla.position.set(sinCara.x0, PISO[2], -1.5); grupo.add(a.malla); sinCara.c = a;
    const b = crearCuerpo3d(); b.brasa.visible = false;
    b.malla.position.set(8, PISO[0], -10.7); b.malla.rotation.y = Math.PI; grupo.add(b.malla); tv.c = b;
    tv.caderaY = b.huesos.cadera.position.y;
  }

  // ------------------------------------------------------------------ ¿la linterna lo alumbra?
  const dir = new THREE.Vector3(), v = new THREE.Vector3(), w = new THREE.Vector3(), w2 = new THREE.Vector3();
  function linternaSobre(pos, jugador, camara, alcance = 13, cono = 0.955) {
    if (!jugador.linternaOn) return false;
    camara.getWorldDirection(dir);
    v.copy(pos).sub(camara.position); const d = v.length();
    return d < alcance && v.dot(dir) / d > cono;
  }

  // ------------------------------------------------------------------ la turbulencia: parpadeo, temblor o corte
  function episodio(dt, t, audio, ctx, jugador, caza) {
    if (caza) { if (e.tipo) terminar(); return; }
    if (!e.tipo) {
      e.proximo -= dt; e.luz += (1 - e.luz) * Math.min(1, dt * 3);
      if (e.proximo > 0) return;
      e.tipo = ORDEN[e.n++ % ORDEN.length]; e.t = 0;
      e.dur = e.tipo === 'parpadeo' ? 2.8 : e.tipo === 'temblor' ? 1.8 : 1.3 + azar(5, 8) + 0.9;
      e.vuelveEn = e.dur - 0.9;
      audio.crujido();
      if (e.tipo === 'temblor') { ctx.sustos?.temblar(0.3); audio.golpes(new THREE.Vector3(jugador.pos.x, jugador.pos.y + 4, jugador.pos.z), 3); }
      return;
    }
    e.t += dt;
    if (e.tipo === 'parpadeo') { e.luz = Math.sin(t * 47) > 0.1 || Math.random() < 0.25 ? 0.95 : 0.12; if (Math.random() < dt * 4) audio.tecla(); }
    else if (e.tipo === 'temblor') e.luz = 0.65 + 0.35 * Math.sin(t * 31);
    else if (e.t < 1.3) { e.luz = Math.random() < 0.5 ? 1 : 0.05; if (Math.random() < dt * 7) audio.tecla(); }   // el aviso
    else if (e.t < e.vuelveEn) {   // el negro
      if (!e.negro) {
        e.negro = true; e.cortes++; e.latT = 0.6; audio.golpe(0.7);
        if (!e.aviso) {
          e.aviso = true; ctx.hud.limpiar();
          ctx.hud.decir(jugador.linternaOn ? 'Se cortó la luz. No apagues la linterna.\nVuelve en unos segundos.' : 'Se cortó la luz.\nEnciende la linterna: F (X en el mando). Vuelve en unos segundos.', 4.5);
        }
      }
      e.luz = 0;
      e.latT -= dt; if (e.latT <= 0) { e.latT = 1.2; audio.latido(0.6); }
    } else {   // vuelve parpadeando
      if (e.negro) { e.negro = false; audio.golpe(0.35); alVolverLaLuz(); }
      e.luz = Math.random() < 0.6 ? 1 : 0.2;
    }
    if (e.t >= e.dur) terminar();
  }
  function terminar() {
    if (e.negro) alVolverLaLuz();
    e.tipo = null; e.negro = false; e.luz = 1; e.proximo = azar(25, 45);
  }
  // después de un corte, las cosas ya no están como estaban
  function alVolverLaLuz() {
    if (pacientes.length === 2) {
      const libre = [0, 1, 2].find((i) => !pacientes.some((p) => p.cama === i));
      ponerEnCama(pacientes[1], libre);
      pacientes[0].doblez = pacientes[0].doblez > 0.5 ? 0 : 1; pacientes[0].luzT = 0; pacientes[0].giro.rotation.z = Math.random() * 6.3;
    }
    if (sab.fuera) { sab.fuera = false; sab.g.position.x = sab.x0; sab.pasos = 0; }
    if (sinCara.c) { sinCara.fuera = false; sinCara.vuelve = true; }
  }

  // ------------------------------------------------------------------ la cinemática del techo (8 s, sólo cámara)
  // 1) la cámara sube detrás de ti y mira las tres camas del techo; 2) avanza bajo ellas hacia la del paciente; él se
  // descuelga con un parpadeo; 3) baja hasta quedar frente a su cara, que cuelga a la altura de la tuya y te mira.
  function cineTecho(jugador, camara, ctx) {
    const pa = pacientes[0];
    const c0 = camara.position.clone(), dir = new THREE.Vector3(); camara.getWorldDirection(dir);
    const m0 = c0.clone().addScaledVector(dir, 6);
    const pj = jugador.pos.clone(), piso = pj.y - 0.15, r = jugador.rumbo || 0;
    const camas = camasTecho.map((g) => g.getWorldPosition(new THREE.Vector3()));
    const centroCamas = camas.reduce((a, q) => a.add(q), new THREE.Vector3()).multiplyScalar(1 / camas.length); centroCamas.y -= 0.7;
    const cama0 = pa.pivote.getWorldPosition(new THREE.Vector3());
    // de lado y por encima del hombro, para que la cabeza del protagonista no tape el techo
    const k1 = new THREE.Vector3(pj.x - Math.cos(r) * 0.8 - Math.sin(r) * 0.3, piso + 2.35, pj.z + Math.sin(r) * 0.8 - Math.cos(r) * 0.3);
    const k2 = new THREE.Vector3(pj.x + (cama0.x - pj.x) * 0.45, piso + 2.15, pj.z + (cama0.z - pj.z) * 0.45);
    const P = new THREE.Vector3(), M = new THREE.Vector3(), cabeza = new THREE.Vector3(), fin = new THREE.Vector3();
    pa.forzar = 3.0;
    ctx.hud.limpiar();
    ctx.hud.decir('Las camas del techo también apuntan al rincón.\nArriba duermen boca abajo. Uno no duerme.\nLos del techo reaccionan a la linterna.', 9);
    cine.libre('techo', 8, (u, cam) => {
      pa.c.huesos.cabeza.getWorldPosition(cabeza);
      const hx = pj.x - cabeza.x, hz = pj.z - cabeza.z, hd = Math.max(0.01, Math.hypot(hx, hz));
      fin.set(cabeza.x + hx / hd * 1.3, cabeza.y + 0.05, cabeza.z + hz / hd * 1.3);
      if (u < 0.3) { const q = suave(u / 0.3); P.lerpVectors(c0, k1, q); M.lerpVectors(m0, centroCamas, q); }
      else if (u < 0.62) { const q = suave((u - 0.3) / 0.32); P.lerpVectors(k1, k2, q); M.lerpVectors(centroCamas, cama0, q); }
      else { const q = suave(Math.min(1, (u - 0.62) / 0.26)); P.lerpVectors(k2, fin, q); M.lerpVectors(cama0, cabeza, q); }   // y se queda un momento cara a cara
      cam.position.copy(P); cam.lookAt(M);
    });
  }

  // ------------------------------------------------------------------ cada cuadro
  function actualizar(dt, t, jugador, camara, audio, ctx, k, p, caza) {
    armarPacientes(); armarPersonas();
    episodio(dt, t, audio, ctx, jugador, caza);
    const pj = jugador.pos;
    let peligro = 0;
    // sólo se dibuja lo del piso donde estás (los cuerpos son la malla completa del protagonista: ~13 mil triángulos)
    for (const pa of pacientes) pa.pivote.visible = k === 1;
    sab.g.visible = !sab.fuera && k === 0;
    if (tv.c) tv.c.malla.visible = k === 0;

    // el dormitorio del techo: la primera vez, una cinemática (se salta con Enter)
    if (k === 1 && p.x < -5 && p.z < -3 && !e.vioTecho && pacientes.length === 2 && !caza && !e.tipo && !cine.activa) {
      e.vioTecho = true; audio.susurro(0.8);
      cineTecho(jugador, camara, ctx);
    }
    for (const pa of pacientes) {
      pa.pivote.getWorldPosition(w);
      const H = pa.c.huesos;
      if (pa.forzar > 0) {   // la cinemática lo hace descolgarse a su hora, con un parpadeo
        pa.forzar -= dt;
        if (pa.forzar <= 0) { pa.luzT = 5; if (!e.tipo) { e.proximo = 0; e.n = ORDEN.indexOf('parpadeo'); } }
      }
      if (pa.modo === 'se descuelga') {
        const alumbra = k === 1 && linternaSobre(w, jugador, camara, 14, 0.94);
        pa.luzT = alumbra ? pa.luzT + dt : Math.max(0, pa.luzT - dt * 0.3);
        if (pa.luzT > 1.2 && pa.doblez < 0.5 && !pa.quejo) { pa.quejo = true; audio.crujido(); audio.susurro(1); }
        const meta = pa.luzT > 1.2 ? 1 : pa.doblez > 0.5 ? 1 : 0;
        pa.doblez += (meta - pa.doblez) * Math.min(1, dt * 0.9);
        if (pa.doblez < 0.05) pa.quejo = false;
        // cae desde los pies hasta quedar vertical, con un vaivén; los brazos cuelgan bajo la cabeza
        pa.colgar.rotation.x = Math.PI / 2 * pa.doblez + Math.sin(t * 1.3) * 0.04 * pa.doblez;
        H.hombroI.rotation.x = H.hombroD.rotation.x = -2.6 * pa.doblez; H.codoI.rotation.x = H.codoD.rotation.x = -0.2 * pa.doblez;
        H.cuello.rotation.x = -0.3 * pa.doblez;
        // colgado, gira sobre sí mismo hasta mirarte (la cara es +z del cuerpo)
        if (pa.doblez > 0.6 && k === 1) {
          v.set(0, 0, 1).transformDirection(pa.c.malla.matrixWorld);
          pa.c.malla.getWorldPosition(w2);
          const err = angulo(Math.atan2(pj.x - w2.x, pj.z - w2.z) - Math.atan2(v.x, v.z));
          pa.giro.rotation.z -= err * Math.min(1, dt * 0.9);
        }
        continue;
      }
      // la cabeza te sigue (aproximado, a un lado o al otro)
      if (k === 1) {
        const lado = THREE.MathUtils.clamp(angulo(Math.atan2(pj.x - w.x, pj.z - w.z) - pa.pivote.parent.rotation.y) * 0.6, -0.9, 0.9);
        H.cabeza.rotation.y += (lado - H.cabeza.rotation.y) * Math.min(1, dt * 1.5);
      }
    }

    // la sábana: con luz, quieta; a oscuras avanza un tramo; alumbrada mucho rato, gira la cabeza
    if (!sab.fuera) {
      sab.g.getWorldPosition(w); w.y += 1.1;
      const d = Math.hypot(pj.x - w.x, pj.z - w.z), mismo = k === 0;
      const luz = mismo && ((e.luz > 0.6 && d < 8) || linternaSobre(w, jugador, camara));
      if (luz) { sab.luzT += dt; sab.oscT = 0; }
      else if (mismo) {
        if (sab.luzT > 0.8) { audio.chirrido(); sab.cabeza.rotation.z = azar(-0.5, 0.5); }
        sab.luzT = 0; sab.oscT += dt;
        if (sab.oscT > 2.2 && sab.pasos < 4 && d > 3.2) {
          sab.oscT = 0; sab.pasos++;
          sab.g.position.x = THREE.MathUtils.clamp(sab.g.position.x + Math.sign(p.x - sab.g.position.x) * 1.2, -18, 10);
          audio.arrastre(new THREE.Vector3(w.x, 0.5, w.z), d);
        }
      }
      const mira = sab.luzT > 3 ? angulo(Math.atan2(pj.x - w.x, pj.z - w.z) - sab.g.rotation.y) : 0;
      sab.cabeza.rotation.y += (THREE.MathUtils.clamp(mira, -1.2, 1.2) - sab.cabeza.rotation.y) * Math.min(1, dt * 0.8);
      if (mismo && d < 2.5) peligro = Math.max(peligro, 0.3);
      if (mismo && d < 1.1) { sab.fuera = true; audio.chirrido(); }   // al tocarla, ya no está
    }

    // el sin cara: con luz se tapa y se da vuelta; a oscuras te mira y se acerca
    if (sinCara.c) {
      const c = sinCara.c, H = c.huesos, mismo = k === 2;
      c.malla.getWorldPosition(w); w.y += 1.5;
      let d = Math.hypot(pj.x - w.x, pj.z - w.z);
      if (sinCara.vuelve && !e.negro) {   // después de un corte, aparece más cerca (nunca encima)
        sinCara.vuelve = false;
        const avance = mismo ? Math.min(2.2, Math.max(0, d - 3.5)) * Math.sign(pj.x - w.x) : 0;
        c.malla.position.x = THREE.MathUtils.clamp((mismo ? c.malla.position.x : sinCara.x0) + avance, -18, 11);
        c.malla.getWorldPosition(w); w.y += 1.5; d = Math.hypot(pj.x - w.x, pj.z - w.z);
      }
      c.malla.visible = mismo && !sinCara.fuera && !e.negro;
      const luz = mismo && c.malla.visible && linternaSobre(w, jugador, camara, 14, 0.96);
      sinCara.tapa += ((luz ? 1 : 0) - sinCara.tapa) * Math.min(1, dt * 4);
      H.hombroD.rotation.x = -2.3 * sinCara.tapa; H.codoD.rotation.x = -1.6 * sinCara.tapa; H.cabeza.rotation.x = 0.35 * sinCara.tapa;
      const haciaTi = Math.atan2(pj.x - w.x, pj.z - w.z);
      const meta = luz ? haciaTi + Math.PI : mismo ? haciaTi : 0;
      c.malla.rotation.y += angulo(meta - c.malla.rotation.y) * Math.min(1, dt * (luz ? 3 : 0.8));
      if (mismo && c.malla.visible && !luz && e.luz < 0.6) {
        sinCara.oscT += dt;
        if (sinCara.oscT > 1.6 && d > 2.6 && sinCara.pasos < 6) { sinCara.oscT = 0; sinCara.pasos++; c.malla.position.x += Math.sign(pj.x - w.x) * 0.8; audio.pasoEn(new THREE.Vector3(w.x, w.y, w.z), d); }
      } else sinCara.oscT = 0;
      if (mismo && c.malla.visible && d < 2.4) peligro = Math.max(peligro, 0.35);
      if (mismo && c.malla.visible && d < 1.2) { sinCara.fuera = true; audio.susurro(0.6); }   // al tocarlo, ya no está
    }

    // el de la tele: de rodillas; en un corte se desespera
    if (tv.c) {
      const c = tv.c, H = c.huesos;
      if (e.negro && tv.estado === 'rodillas') {
        tv.estado = 'desesperado'; tv.t = 0; tv.golpes = 0;
        if (k === 0 && !e.vioTele && Math.hypot(p.x - 8, p.z + 8) < 9) { e.vioTele = true; ctx.hud.limpiar(); ctx.hud.decir('En la sala de espera alguien golpea la tele apagada.\n«¡Vuelve! ¡Vuelve!»', 3.5); }
      }
      if (!e.negro && tv.estado === 'desesperado') tv.estado = 'rodillas';
      if (tv.estado === 'rodillas') {
        H.cadera.position.y += (tv.caderaY - 0.42 - H.cadera.position.y) * Math.min(1, dt * 3);
        H.rodillaI.rotation.x = H.rodillaD.rotation.x = 1.55; H.musloI.rotation.x = H.musloD.rotation.x = -0.1;
        H.hombroI.rotation.x = H.hombroD.rotation.x = -1.35 + Math.sin(t * 7) * 0.04; H.codoI.rotation.x = H.codoD.rotation.x = -0.25;
        H.columna.rotation.x = 0.35 + Math.sin(t * 1.6) * 0.05; H.cuello.rotation.x = 0.3; H.cabeza.rotation.y = Math.sin(t * 13) * 0.03;
        c.malla.rotation.y += angulo(Math.PI - c.malla.rotation.y) * Math.min(1, dt * 2);
      } else {
        tv.t += dt;
        H.cadera.position.y += (tv.caderaY - H.cadera.position.y) * Math.min(1, dt * 4);
        H.rodillaI.rotation.x = H.rodillaD.rotation.x = 0; H.musloI.rotation.x = H.musloD.rotation.x = 0; H.columna.rotation.x = 0.1; H.cuello.rotation.x = 0;
        const golpea = Math.sin(tv.t * 9) > 0.6;
        H.hombroI.rotation.x = H.hombroD.rotation.x = golpea ? -1.7 : -1.1; H.codoI.rotation.x = H.codoD.rotation.x = -0.4;
        if (golpea && tv.golpes < Math.min(6, Math.floor(tv.t * 1.4) + 1)) {
          tv.golpes++; c.malla.getWorldPosition(w);
          audio.golpes(new THREE.Vector3(w.x, 1.5, w.z - 0.6), Math.hypot(pj.x - w.x, pj.z - w.z));
        }
        if (tv.t > 2.5) { c.malla.getWorldPosition(w); const m = Math.atan2(pj.x - w.x, pj.z - w.z); c.malla.rotation.y += angulo(m - c.malla.rotation.y) * Math.min(1, dt * 1.5); }
      }
    }
    // la tele de la sala muere con la luz
    tele.material.color.setScalar(e.luz > 0.3 ? 1 : 0.04);
    return { luz: e.luz, peligro };
  }

  function reiniciar() {
    e.tipo = null; e.negro = false; e.luz = 1; e.proximo = 12; e.n = 0;
    sab.fuera = false; sab.g.position.x = sab.x0; sab.pasos = 0; sab.oscT = 0; sab.luzT = 0;
    if (sinCara.c) { sinCara.pasos = 0; sinCara.fuera = false; sinCara.vuelve = false; sinCara.c.malla.position.x = sinCara.x0; }
    tv.estado = 'rodillas';
    pacientes.forEach((pa, i) => { ponerEnCama(pa, i); pa.doblez = 0; pa.luzT = 0; pa.giro.rotation.z = 0; });
  }
  // al salir en medio de un episodio, que quede todo prendido; el próximo, poco después de volver a entrar
  function salir() { if (e.tipo) terminar(); e.proximo = Math.min(e.proximo, 14); }

  return { actualizar, reiniciar, salir, depurar: { e, pacientes, sab, sinCara, tv, camasTecho, forzar: (tipo) => { e.tipo = null; e.proximo = 0; e.n = ORDEN.indexOf(tipo); } } };
}
