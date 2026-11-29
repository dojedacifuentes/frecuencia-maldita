// La costura entre el casco (la grilla) y Llolleo (radial), fase 3 de la dirección de arte (28-11-2026).
//   · Charcos en las calles de toda la ciudad que reflejan el color del horizonte de la zona (paletas.js): el pavimento
//     se ve mojado y une visualmente los dos lados. Una sola malla de copias.
//   · En el borde del casco, el asfalto se rompe en tierra y barro: manchas que cruzan la orilla, para que no haya una
//     línea recta donde cambia el suelo. Otra malla de copias.
// Sólo visual: no hay choques nuevos ni se mueve nada de lo que ya existe.
import * as THREE from 'three';
import { centroCalle, centroManzana, MANZANA, CALLE, N, LADO } from './ciudad.js';
import { cercaDeVia, VIAS } from './llolleo-topologia.js';

function mancha(tam = 64, borde = 0.55) {
  const c = document.createElement('canvas'); c.width = c.height = tam;
  const g = c.getContext('2d');
  const gr = g.createRadialGradient(tam / 2, tam / 2, tam * 0.1, tam / 2, tam / 2, tam / 2);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(borde, 'rgba(255,255,255,.85)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, tam, tam);
  // bordes irregulares: unas mordidas
  g.globalCompositeOperation = 'destination-out';
  for (let k = 0; k < 9; k++) { g.beginPath(); g.arc(Math.random() * tam, Math.random() * tam, tam * (0.06 + Math.random() * 0.12), 0, Math.PI * 2); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

export function crearCostura(escena, ciudad) {
  let semilla = 20261128;
  const r = () => { semilla = (Math.imul(semilla, 1664525) + 1013904223) >>> 0; return semilla / 4294967296; };
  const MITAD = LADO / 2;
  const enCanal = (x, z) => ciudad.enCanal?.(x, z, 1.2);
  const libre = (x, z) => !ciudad.colisiones.some((c) => x > c.x0 - 0.6 && x < c.x1 + 0.6 && z > c.z0 - 0.6 && z < c.z1 + 0.6);

  // ---------- charcos
  const puntos = [];
  // en las calles del casco (entre manzanas)
  for (let i = 0; i <= N; i++) for (let k = 0; k < 9; k++) {
    const largo = -MITAD + r() * LADO, ancho = centroCalle(i) + (r() - 0.5) * (CALLE - 1.4);
    puntos.push(r() < 0.5 ? [ancho, largo] : [largo, ancho]);
  }
  // en las calles de Llolleo
  for (const v of VIAS) for (let k = 1; k < v.puntos.length; k++) {
    const [a, b] = [v.puntos[k - 1], v.puntos[k]];
    for (let n = 0; n < 2; n++) { const t = r(); puntos.push([a[0] + (b[0] - a[0]) * t + (r() - 0.5) * v.ancho * 0.6, a[1] + (b[1] - a[1]) * t + (r() - 0.5) * v.ancho * 0.6]); }
  }
  const validos = puntos.filter(([x, z]) => !enCanal(x, z) && libre(x, z));
  const matCharco = new THREE.MeshBasicMaterial({ map: mancha(64, 0.6), color: 0x8aa0a0, transparent: true, opacity: 0.55, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4 });
  const geoPlano = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const charcos = new THREE.InstancedMesh(geoPlano, matCharco, validos.length);
  const d = new THREE.Object3D();
  validos.forEach(([x, z], i) => {
    const s = 0.9 + r() * 2.6;
    d.position.set(x, cercaDeVia(x, z) && (x < -MITAD || z > MITAD) ? 0.05 : 0.018, z);
    d.rotation.set(0, r() * Math.PI, 0); d.scale.set(s * (1.2 + r()), 1, s); d.updateMatrix(); charcos.setMatrixAt(i, d.matrix);
  });
  charcos.renderOrder = 1;
  escena.add(charcos);

  // ---------- la orilla del casco: el asfalto se rompe en tierra (borde oeste y sur, donde empieza Llolleo)
  const orilla = [];
  for (let z = -MITAD; z < MITAD + 1; z += 2.2) orilla.push([-MITAD + (r() - 0.5) * 5, z + r() * 1.5]);
  for (let x = -MITAD; x < MITAD + 1; x += 2.2) orilla.push([x + r() * 1.5, MITAD + (r() - 0.5) * 5]);
  const matTierra = new THREE.MeshBasicMaterial({ map: mancha(64, 0.4), color: 0x3c3a30, transparent: true, opacity: 0.85, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -3 });
  const tierra = new THREE.InstancedMesh(geoPlano, matTierra, orilla.length);
  orilla.forEach(([x, z], i) => {
    const s = 2.5 + r() * 3.5;
    d.position.set(x, 0.022, z); d.rotation.set(0, r() * Math.PI, 0); d.scale.set(s * (1 + r()), 1, s); d.updateMatrix(); tierra.setMatrixAt(i, d.matrix);
  });
  escena.add(tierra);

  // el color del charco: el reflejo del horizonte y su brillo, cada cuadro (paletas.js)
  const tono = new THREE.Color();
  function actualizar(perfil, zona) {
    const ver = zona === 'ciudad';
    charcos.visible = tierra.visible = ver;
    if (!ver) return;
    tono.copy(perfil.horizonte).lerp(perfil.brillo, 0.55).multiplyScalar(1.25);
    matCharco.color.copy(tono);
    matTierra.color.copy(perfil.sombra).lerp(perfil.suelo, 0.35);
  }
  return { actualizar, charcos, tierra, cantidad: validos.length };
}
