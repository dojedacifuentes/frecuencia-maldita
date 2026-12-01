// Fase 4 de la dirección de arte (29-11-2026): escenas de terror que dicen que el baño, el sanatorio y R9 son un mismo
// sistema. Baratas de dibujar y atadas a la historia que ya existe (no cambian misiones ni condiciones):
//   · La calle que regresa   yendo al cerro (después de la sombra), la calle central te devuelve 26 m, una vez.
//   · La foto donde ya estás al salir del baño, una cámara que nadie ve te fotografía de espaldas; la foto aparece
//                            pegada en el muro de la plaza de juegos, todavía con engrudo fresco.
//   · Pasillos que recuerdan en el sanatorio hay huellas mojadas de tus zapatos: van a la escalera y a la pieza 12
//                            (las dejó la copia anterior). Cada vuelta, además, quedan las tuyas.
//   · La ciudad al revés     desde el cerro, con la radio en 31.7 o después de la pieza 12, otra ciudad cuelga del cielo.
// Las ventanas que cambian están en fachadas.js.
import * as THREE from 'three';
import { SO } from './sanatorio.js';
import { CO } from './cerro.js';
import { mostrarTodo } from './ahorro.js';

export function crearEscenas({ escena, renderer, ciudad, jugador, hud, audio, juego, mision, interaccion, estadoJuego, sustos }) {
  const e = { regreso: false, foto: false, fotoVista: false, huellasAviso: false, cielo: false };
  const velo = document.getElementById('velo');
  const parpadeo = (ms = 320) => { if (!velo) return; velo.style.transition = 'none'; velo.style.opacity = '1'; setTimeout(() => { velo.style.transition = ''; velo.style.opacity = '0'; }, ms); };

  // ---------------------------------------------------------- la foto donde ya estás
  const rt = new THREE.WebGLRenderTarget(192, 144);
  const camFoto = new THREE.PerspectiveCamera(48, 4 / 3, 0.1, 80);
  const cercada = ciudad.sitios.cercadas?.juegos;
  // en el muro de la plaza de juegos que mira al baño (cara oeste), a la altura de los ojos
  const pos = cercada ? new THREE.Vector3(cercada.x - cercada.lado / 2 - 0.04, 1.55, cercada.z - 2.2) : new THREE.Vector3(14, 1.55, 40);
  const marco = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.95), new THREE.MeshLambertMaterial({ color: 0xd8d2c0 }));
  const foto = new THREE.Mesh(new THREE.PlaneGeometry(1.04, 0.78), new THREE.MeshBasicMaterial({ map: rt.texture, color: 0xffffff }));
  marco.position.copy(pos); marco.rotation.y = -Math.PI / 2;
  foto.position.copy(pos).add(new THREE.Vector3(-0.01, 0.03, 0)); foto.rotation.y = -Math.PI / 2;
  marco.visible = foto.visible = false;
  escena.add(marco, foto);
  function sacarFoto() {
    // desde atrás y arriba, como una cámara de seguridad: él, de espaldas, saliendo del baño
    const p = jugador.estado.pos, r = jugador.estado.rumbo;
    camFoto.position.set(p.x - Math.sin(r) * 3.2, p.y + 2.3, p.z - Math.cos(r) * 3.2);
    camFoto.lookAt(p.x + Math.sin(r) * 4, p.y + 0.9, p.z + Math.cos(r) * 4);
    const antes = renderer.getRenderTarget();
    mostrarTodo({ luces: false });   // las copias que la niebla tapa para la cámara principal (ahorro.js)
    renderer.setRenderTarget(rt); renderer.render(escena, camFoto); renderer.setRenderTarget(antes);
    marco.visible = foto.visible = true; e.foto = true;
  }
  interaccion.agregar({ zona: 'ciudad', pos: { x: pos.x - 1.2, z: pos.z }, radio: 2.6, activo: () => e.foto, etiqueta: 'mirar el afiche',
    accion: () => { estadoJuego.susto(0.5); return 'Es una foto tuya, de espaldas, saliendo del baño.\nEl engrudo todavía está fresco. La sacaron hace un minuto.'; } });

  // ---------------------------------------------------------- pasillos que recuerdan: huellas
  // el camino de la copia anterior: entrada → escalera (tramo A, rellano, tramo B) → piso 2 → pieza 12 (coordenadas del sanatorio)
  const CAMINO = [[-17.5, 0, 0], [16, 0, 0], [18, 0, 1.5], [18, 0, 10.5], [14, 0, 11.4], [14, 4, 3.2], [14, 4, 2.4], [18, 4, 2.4],
    [18, 8, 10.8], [14, 8, 11.6], [14, 8, 2], [12, 8, 0], [0, 8, 0], [0, 8, -2.5], [1.6, 8, -6.2]];
  const huellas = [];
  for (let k = 1; k < CAMINO.length; k++) {
    const [ax, ay, az] = CAMINO[k - 1], [bx, by, bz] = CAMINO[k];
    const largo = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.floor(largo / 0.62)), rumbo = Math.atan2(bx - ax, bz - az);
    for (let i = 0; i < n; i++) {
      const t = i / n, lado = (huellas.length % 2 ? 1 : -1) * 0.11;
      huellas.push([ax + (bx - ax) * t + Math.cos(rumbo) * lado, ay + (by - ay) * t, az + (bz - az) * t - Math.sin(rumbo) * lado, rumbo]);
    }
  }
  const geoH = new THREE.PlaneGeometry(0.16, 0.34).rotateX(-Math.PI / 2);
  const matH = new THREE.MeshBasicMaterial({ color: 0x4a2414, transparent: true, opacity: 0.8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4 });
  const mallaH = new THREE.InstancedMesh(geoH, matH, huellas.length);
  const d = new THREE.Object3D();
  huellas.forEach(([x, y, z, r], i) => { d.position.set(SO.x + x, y + 0.03, SO.z + z); d.rotation.set(0, r, 0); d.updateMatrix(); mallaH.setMatrixAt(i, d.matrix); });
  mallaH.visible = false; escena.add(mallaH);

  // ---------------------------------------------------------- la ciudad al revés, colgando sobre el cerro
  let reves = null;
  const matReves = new THREE.MeshBasicMaterial({ color: 0x88618f, transparent: true, opacity: 0, fog: false, depthWrite: false, side: THREE.DoubleSide });
  function armarReves() {
    reves = new THREE.Group();
    for (const m of ciudad.grupo.children) if (m.isMesh && !m.isInstancedMesh && m.geometry?.attributes?.position) reves.add(new THREE.Mesh(m.geometry, matReves));
    // sobre la ciudad de abajo, girada y al revés, como un reflejo en un techo
    reves.position.set(CO.x, 44, CO.z + 20); reves.scale.set(0.5, -0.5, 0.5); reves.rotation.y = Math.PI;
    reves.visible = false; escena.add(reves);
  }

  // ---------------------------------------------------------- cada cuadro
  function actualizar(dt, t) {
    const pj = jugador.estado.pos;
    // la foto: al salir del baño la primera vez en cada vuelta
    if (!e.foto && juego.zona === 'ciudad' && juego.afuera && juego.estado === 'jugando') sacarFoto();
    if (e.foto && !e.fotoVista && juego.zona === 'ciudad' && pj.distanceTo(pos) < 9) { e.fotoVista = true; hud.decir('En el muro de la plaza de juegos hay un afiche nuevo.\nTodavía brilla el engrudo.', 3.5); }
    // la calle que regresa: yendo al cerro por la calle central (z = -11), después de la sombra
    if (!e.regreso && juego.zona === 'ciudad' && juego.estado === 'jugando' && mision.paso === 2 && Math.abs(pj.z + 11) < 3.2 && pj.x > 36 && pj.x < 40) {
      e.regreso = true;
      parpadeo(); pj.x -= 26; jugador.reiniciarSeguimiento?.();
      audio.golpe?.(0.4); estadoJuego.susto(0.4);
      hud.limpiar(); hud.decir('La calle se repitió. El mismo poste, el mismo charco.\nSigue caminando: esta vez te deja pasar.', 4.5);
    }
    // huellas: sólo en el sanatorio; la primera vez, una frase
    mallaH.visible = juego.zona === 'sanatorio';
    if (mallaH.visible && !e.huellasAviso && juego.estado === 'jugando') { e.huellasAviso = true; hud.decir('Huellas mojadas en el piso. Son de tus zapatos.\nVan hacia la escalera del fondo.', 4); }
    // la ciudad al revés
    const ver = juego.zona === 'cerro' && (juego.modo317 || mision.paso >= 3);
    if (ver && !reves) armarReves();
    if (reves) {
      reves.visible = ver;
      matReves.opacity += ((ver ? 0.22 + Math.sin(t * 0.7) * 0.08 : 0) - matReves.opacity) * Math.min(1, dt * 1.5);
      if (ver && !e.cielo && pj.y > 8) { e.cielo = true; hud.decir('Arriba, colgando del cielo, hay otra ciudad.\nEs la tuya. Al revés.', 4.5); sustos?.temblar?.(0.3); }
    }
  }

  // al despertar: la foto se vuelve a sacar; la calle vuelve a regresar; las huellas y el cielo avisan de nuevo
  function reiniciar() { e.regreso = false; e.foto = false; e.fotoVista = false; e.huellasAviso = false; e.cielo = false; marco.visible = foto.visible = false; }

  return { actualizar, reiniciar, depurar: e, foto: { pos, sacarFoto, textura: rt.texture } };
}
