// Casas pareadas (fase 3 de arte, 29-11-2026): cada cara de las manzanas del casco se pinta como una fila de casas
// chilenas de un piso, cada una de su color (estuco ocre, verde agua, celeste, rosa viejo, crema, terracota), con
// zócalo oscuro, pilastras entre una y otra, una ventana alta con reja (algunas encendidas, cálidas) y humedad que sube
// desde el suelo. Así la grilla deja de verse como bloques de un color y conversa con las casas de Llolleo.
// Sólo se pinta encima del muro que ya existe: no se mueve ninguna fachada (de ellas cuelgan manchas, frases y viejas).
// Todo va en un lote: unas cinco piezas de dibujo para toda la ciudad.
import * as THREE from 'three';
import { crearLote } from './lote.js';

const COLORES = [0xc8a464, 0x8fb5a6, 0x8aa8c0, 0xc4928a, 0xd8cdb0, 0xb0704f, 0x7d8e98, 0xa8b07a];

function estuco() {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#d9d4c8'; g.fillRect(0, 0, 64, 64);
  let s = 77; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  for (let i = 0; i < 700; i++) { const v = 150 + r() * 90; g.fillStyle = `rgba(${v},${v * 0.97},${v * 0.9},.35)`; g.fillRect(r() * 64, r() * 64, 1 + r() * 2, 1 + r() * 2); }
  // humedad que sube desde abajo y chorreos desde arriba
  const gr = g.createLinearGradient(0, 64, 0, 30); gr.addColorStop(0, 'rgba(60,66,50,.55)'); gr.addColorStop(1, 'rgba(60,66,50,0)');
  g.fillStyle = gr; g.fillRect(0, 30, 64, 34);
  for (let i = 0; i < 7; i++) { const x = r() * 64, l = 8 + r() * 26; const d = g.createLinearGradient(0, 0, 0, l); d.addColorStop(0, 'rgba(70,62,50,.45)'); d.addColorStop(1, 'rgba(70,62,50,0)'); g.fillStyle = d; g.fillRect(x, 0, 1 + r() * 2, l); }
  // descascarado
  for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(150,140,125,.6)'; g.fillRect(r() * 60, 20 + r() * 30, 3 + r() * 6, 2 + r() * 4); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  return t;
}

export function crearFachadas(escena, ciudad) {
  let s = 4171; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
  const tex = estuco();
  const M = {
    estuco: new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 }),
    liso: new THREE.MeshLambertMaterial({ vertexColors: true }),
    vidrio: new THREE.MeshLambertMaterial({ color: 0x1c2428, emissive: 0x05080a }),
    luz: new THREE.MeshBasicMaterial({ color: 0xe2a456 }),   // ventana encendida: cálida sobre la fachada fría
  };
  const lote = crearLote();
  const grupo = new THREE.Group(); grupo.name = 'casas pareadas'; escena.add(grupo);
  const tono = new THREE.Color();
  let casas = 0;
  for (const f of ciudad.fachadas) {
    if (f.cercada || f.alto > 8) continue;
    const ry = Math.atan2(f.nx, f.nz);
    const punto = (a, o) => {   // a lo largo de la cara (a) y hacia afuera (o)
      const tx = f.nz !== 0 ? a * (f.nz > 0 ? 1 : -1) : 0, tz = f.nx !== 0 ? -a * (f.nx > 0 ? 1 : -1) : 0;
      return [f.x + f.nx * o + tx, f.z + f.nz * o + tz];
    };
    const n = 3, ancho = f.largo / n;
    for (let k = 0; k < n; k++) {
      const a = -f.largo / 2 + (k + 0.5) * ancho;
      const color = COLORES[Math.floor(r() * COLORES.length)];
      // el muro de la casa (estuco de su color) y el zócalo oscuro
      let [x, z] = punto(a, 0.012);
      lote.plano(M.estuco, ancho - 0.04, f.alto - 0.04, x, f.alto / 2, z, { ry, color, tile: 2.2 });
      [x, z] = punto(a, 0.016);
      lote.plano(M.liso, ancho - 0.04, 0.55, x, 0.28, z, { ry, color: tono.setHex(color).multiplyScalar(0.42).getHex() });
      // ventana alta con reja (algunas encendidas)
      const yv = Math.min(f.alto - 0.75, 2.75), av = a + (r() - 0.5) * (ancho - 1.6);
      [x, z] = punto(av, 0.02);
      lote.plano(r() < 0.4 ? M.luz : M.vidrio, 0.95, 0.62, x, yv, z, { ry });
      for (let b = -1.5; b <= 1.5; b++) { [x, z] = punto(av + b * 0.2, 0.05); lote.caja(M.liso, 0.025, 0.7, 0.025, x, yv, z, { ry, color: 0x1e2224 }); }
      [x, z] = punto(av, 0.05); lote.caja(M.liso, 1.02, 0.03, 0.03, x, yv, z, { ry, color: 0x1e2224 });
      // marco de la ventana
      [x, z] = punto(av, 0.03); lote.caja(M.liso, 1.12, 0.08, 0.06, x, yv - 0.38, z, { ry, color: tono.setHex(color).multiplyScalar(0.75).getHex() });
      casas++;
    }
    // pilastras entre casas
    for (let k = 1; k < n; k++) {
      const [x, z] = punto(-f.largo / 2 + k * ancho, 0.05);
      lote.caja(M.liso, 0.16, f.alto, 0.1, x, f.alto / 2, z, { ry, color: 0xb8b0a0 });
    }
  }
  lote.construir(grupo);
  return { casas, grupo };
}
