// El comienzo y el baño que cambia (fase 6). Mostrar antes que explicar.
//   · Despertar: negro, cañerías y respiración; el tubo fluorescente parpadea; la cámara baja desde el tubo hasta el
//     hombro del protagonista, que se mira las manos (pose «jadea»); «¿Dónde estoy?» y el control vuelve. Se salta
//     con Enter / Menú (como toda cinemática). Sólo la primera vez de la partida.
//   · El tubo sigue parpadeando a ratos (más con cada vuelta).
//   · El espejo: un reflejo real (Reflector de Three, chico y sólo dentro del baño). Con la historia cambia: se
//     empaña con «0317» escrito con el dedo (tras la pieza 12) y, después de un final, ya no refleja: tiene escrito
//     «NO LES DIGAS». Mirarlo da un pensamiento breve, no un párrafo.
//   · El baño guarda rastros de las vueltas: un abrigo verde colgado que no es el tuyo (después de morir), rayas en
//     la pared (una por muerte) y pisadas de sangre hacia el urinario (tras la pieza 12).
import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import { cine } from './cine.js';

function lienzo(w, h, pintar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; pintar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

export function crearComienzo({ ciudad, jugador, audio, conciencia, juego, mision, alguien, velo }) {
  const b = ciudad.sitios.bano, g = new THREE.Group(); ciudad.grupo.add(g);
  const xO = b.centro.x - b.W / 2 + 0.11, zM = b.centro.z - 0.2;   // muro oeste, por dentro
  // el espejo: marco + reflejo + dos láminas que lo reemplazan según la historia
  const marco = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.95, 0.75), new THREE.MeshLambertMaterial({ color: 0x3a342c }));
  marco.position.set(xO, 1.62, zM);
  const reflejo = new Reflector(new THREE.PlaneGeometry(0.66, 0.86), { textureWidth: 192, textureHeight: 256, color: 0x8a948c, clipBias: 0.003 });
  reflejo.rotation.y = Math.PI / 2; reflejo.position.set(xO + 0.03, 1.62, zM);
  // el reflejo vuelve a dibujar toda la escena: sólo cuando el espejo está en cuadro (Three lo descarta si no) y un
  // cuadro sí y otro no (a 30 fps sigue pareciendo un espejo, con el costo a la mitad)
  { const orig = reflejo.onBeforeRender; let n = 0; reflejo.onBeforeRender = function (...a) { if ((n++ & 1) === 0) orig.apply(this, a); }; }
  const lamina = (pintar) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.86), new THREE.MeshBasicMaterial({ map: lienzo(66, 86, pintar), transparent: true })); m.rotation.y = Math.PI / 2; m.position.set(xO + 0.035, 1.62, zM); m.visible = false; g.add(m); return m; };
  const vaho = lamina((c, w, h) => { c.fillStyle = 'rgba(190,200,195,.55)'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(40,46,44,.9)'; c.font = 'bold 18px monospace'; c.textAlign = 'center'; c.fillText('0317', w / 2, h / 2); for (let i = 0; i < 6; i++) c.fillRect(w / 2 - 22 + i * 8, h / 2 + 4, 1, 6 + Math.random() * 14); });
  const vacio = lamina((c, w, h) => { c.fillStyle = '#0d0f0e'; c.fillRect(0, 0, w, h); c.fillStyle = '#5a1410'; c.font = 'bold 10px monospace'; c.textAlign = 'center'; c.fillText('NO LES', w / 2, h / 2 - 4); c.fillText('DIGAS', w / 2, h / 2 + 8); });
  g.add(marco, reflejo);

  // el abrigo colgado (después de la primera muerte): de otro, igual al tuyo
  const abrigo = new THREE.Group();
  const verde = new THREE.MeshLambertMaterial({ color: 0x2f3a22 });
  const cuerpo = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.0, 0.5), verde); cuerpo.position.y = -0.5;
  const hombros = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.6), verde);
  const gancho = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), new THREE.MeshLambertMaterial({ color: 0x555b50 })); gancho.position.set(-0.04, 0.08, 0);
  abrigo.add(cuerpo, hombros, gancho); abrigo.position.set(b.centro.x + b.W / 2 - 0.16, 2.05, b.centro.z + 0.9); abrigo.visible = false; g.add(abrigo);
  // rayas en la pared este: una por muerte
  const rayasTex = (n) => lienzo(64, 32, (c, w, h) => { c.strokeStyle = 'rgba(30,22,18,.85)'; c.lineWidth = 1.4; for (let i = 0; i < n; i++) { const x = 6 + (i % 5) * 9 + Math.floor(i / 5) * 4; c.beginPath(); c.moveTo(x, 6); c.lineTo(x + (i % 5 === 4 ? -34 : 1), 26); c.stroke(); } });
  const rayas = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.3), new THREE.MeshBasicMaterial({ transparent: true, map: rayasTex(1) }));
  rayas.rotation.y = -Math.PI / 2; rayas.position.set(b.centro.x + b.W / 2 - 0.11, 1.15, b.centro.z - 0.6); rayas.visible = false; g.add(rayas);
  let rayasN = 0;
  // pisadas de sangre hacia el urinario del medio
  const pisadas = new THREE.Group(); pisadas.visible = false; g.add(pisadas);
  const pie = new THREE.MeshBasicMaterial({ color: 0x3a0a08, transparent: true, opacity: 0.85, depthWrite: false });
  for (let i = 0; i < 6; i++) { const p = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.26), pie); p.rotation.x = -Math.PI / 2; p.position.set(b.centro.x + (i % 2 ? 0.12 : -0.12), 0.172, b.centro.z - 1.4 + i * 0.45); pisadas.add(p); }

  // objetos que vienen de otra parte: lo que encontraste en Llolleo aparece en el baño la vuelta siguiente
  const cuaderno = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.02, 0.22), [0, 0, 0, 0, 0, 0].map((_, i) => i === 2
    ? new THREE.MeshBasicMaterial({ map: lienzo(60, 44, (c, w, h) => { c.fillStyle = '#d8d0b4'; c.fillRect(0, 0, w, h); c.fillStyle = '#2a2a6a'; c.font = '7px monospace';
      ['158+159=317', '200+117=317', '300+17=317', 'papa 3:17'].forEach((t, k) => c.fillText(t, 4, 10 + k * 9)); }) })
    : new THREE.MeshLambertMaterial({ color: 0x8a2a20 })));
  cuaderno.position.set(b.centro.x - 1.2, 0.19, b.centro.z + 0.4); cuaderno.rotation.y = 0.7; cuaderno.visible = false; g.add(cuaderno);
  const cartel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), new THREE.MeshBasicMaterial({ transparent: true, map: lienzo(42, 56, (c, w, h) => {
    c.fillStyle = '#d6ccae'; c.fillRect(0, 0, w, h); c.fillStyle = '#1a1612'; c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.fillText('SE BUSCA', w / 2, 9);
    c.fillStyle = '#3a4430'; c.fillRect(13, 14, 16, 22); c.fillStyle = '#c9b89a'; c.fillRect(17, 15, 8, 8); c.fillStyle = '#1a1612'; c.font = '5px monospace'; c.fillText('31 FEB', w / 2, 46); }) }));
  cartel.rotation.y = -Math.PI / 2; cartel.position.set(b.centro.x + b.W / 2 - 0.115, 1.55, b.centro.z + 0.3); cartel.visible = false; g.add(cartel);
  // ---------------- el despertar
  let intro = null;
  function despertarInicial() {
    const c = b.centro, alto = 2.9, ini = jugador.estado.pos.clone();
    jugador.estado.rumbo = 0; jugador.estado.yawCam = 0;
    intro = { t: 0 };
    velo.style.transition = 'none'; velo.style.opacity = '1';
    audio.bano?.(true); audio.respirar?.(0.55);
    cine.libre('despertar', 6.5, (u, cam) => {
      // de casi pegado al tubo, mirando hacia abajo, al hombro del protagonista
      const k = u * u * (3 - 2 * u);
      cam.position.set(c.x + 0.4 * (1 - k) + 0.55 * k, alto - 0.25 - (alto - 1.75) * k, ini.z + 0.2 * (1 - k) + 1.45 * k);
      cam.lookAt(ini.x, 0.6 + 0.6 * k, ini.z - 0.4 * k);
    });
    jugador.estado.accion = { tipo: 'jadea', t: 0, dur: 6 };
  }
  // ---------------- el baño en cada regreso
  // la radio no está siempre igual: con cada vuelta, girada o corrida en la repisa (sin salir del alcance de la mano)
  const radio = b.radio, radioPos = radio?.position.clone(), radioRot = radio?.rotation.y ?? 0;
  function alDespertar(motivo) {
    if (radio) { const v = juego.vueltas || 0; radio.position.copy(radioPos); radio.position.z += v >= 1 ? -0.12 : 0; radio.rotation.y = radioRot + (v >= 2 ? Math.PI * 0.9 : v >= 1 ? 0.5 : 0); }
    abrigo.visible = (juego.muertes || 0) >= 1 || (juego.vueltas || 0) >= 1;
    const n = juego.muertes || 0;
    rayas.visible = n > 0; if (n !== rayasN && n > 0) { rayasN = n; rayas.material.map?.dispose(); rayas.material.map = rayasTex(Math.min(n, 20)); rayas.material.needsUpdate = true; }
    pisadas.visible = !!mision.depurar.pieza12 || !!juego.mensaje;
    const h = alguien?.depurar?.halladas;
    if (h?.has('cuaderno') && motivo) cuaderno.visible = true;   // apareció en el suelo del baño, abierto
    if ((h?.has('cartel2') || h?.has('cartel')) && motivo) cartel.visible = true;   // el cartel de Los Aromos, pegado aquí
    const cambio = juego.mensaje || motivo === 'final' ? 'vacio' : mision.depurar.pieza12 ? 'vaho' : null;
    vaho.visible = cambio === 'vaho'; vacio.visible = cambio === 'vacio';
    reflejo.visible = !cambio;
  }

  let parpadeo = 0, proximo = 3;
  function actualizar(dt, enBano) {
    // el reflejo sólo se dibuja dentro del baño
    reflejo.visible = enBano && !vaho.visible && !vacio.visible;
    // el tubo: ráfagas de parpadeo (en el despertar, seguidas)
    proximo -= dt;
    if (proximo <= 0) { parpadeo = 0.5 + Math.random() * 1.2; proximo = intro ? 0.8 : 6 + Math.random() * Math.max(4, 22 - 3 * (juego.vueltas || 0)); }
    if (parpadeo > 0) {
      parpadeo -= dt;
      const on = Math.random() > 0.45;
      b.luz.intensity = on ? 5 : 0.4; b.tubo.material.color.setHex(on ? 0xe8f0ff : 0x404850);
      if (parpadeo <= 0) { b.luz.intensity = 5; b.tubo.material.color.setHex(0xe8f0ff); }
    }
    if (intro) {
      intro.t += dt;
      if (intro.t > 1.4 && !intro.luz) { intro.luz = true; velo.style.transition = 'opacity 1.6s'; velo.style.opacity = '0'; }
      if (intro.t > 2.8 && !intro.voz) { intro.voz = true; conciencia.pensar('¿Dónde estoy?', { ya: true, seg: 3.2 }); }
      if (!cine.activa && intro.t > 0.5) {
        velo.style.transition = 'opacity .6s'; velo.style.opacity = '0'; audio.bano?.(false); intro = null;
        if (jugador.estado.accion?.tipo === 'jadea') jugador.estado.accion = null;   // si la saltaron, el cuerpo vuelve al jugador
      }
    }
  }
  // mirarse al espejo: un pensamiento corto según cómo está
  function registrar(interaccion) {
    interaccion.agregar({ zona: 'ciudad', pos: { x: cuaderno.position.x, z: cuaderno.position.z }, radio: 1.2, activo: () => cuaderno.visible, etiqueta: 'mirar el cuaderno', accion: () => { conciencia.pensar('El cuaderno de Kumon.\nLo dejé en Llolleo. Alguien lo trajo antes que yo.', { id: 'obj:cuaderno', ya: true }); return null; } });
    interaccion.agregar({ zona: 'ciudad', pos: { x: cartel.position.x - 0.5, z: cartel.position.z }, radio: 1.2, activo: () => cartel.visible, etiqueta: 'mirar el cartel', accion: () => { conciencia.pensar('El mismo cartel de Los Aromos.\nPegado del lado de adentro, para que lo vea al despertar.', { id: 'obj:cartel', ya: true }); return null; } });
    interaccion.agregar({ zona: 'ciudad', pos: { x: xO + 0.5, z: zM }, radio: 1.4, etiqueta: 'mirarte', prioridad: 1, accion: () => {
      if (vacio.visible) conciencia.pensar('Ya no me refleja.\nAlguien escribió en el vidrio desde adentro.', { id: 'espejo:vacio', ya: true });
      else if (vaho.visible) conciencia.pensar('Alguien escribió mi número con el dedo.\nDel otro lado del vidrio.', { id: 'espejo:vaho', ya: true });
      else conciencia.pensar((juego.muertes || 0) > 0 ? 'Me veo más cansado que la vez anterior.\n¿Cuál vez anterior?' : 'Esa cara es la mía.\nCreo.', { id: 'espejo:' + Math.min(1, juego.muertes || 0), ya: true });
      return null;
    } });
  }

  return { despertarInicial, alDespertar, actualizar, registrar, get enIntro() { return !!intro; }, depurar: { reflejo, vaho, vacio, abrigo, rayas, pisadas } };
}
