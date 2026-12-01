// El Departamento 317 como «lo siniestro» (Freud: lo familiar que se vuelve extraño). Pedido del propietario, 01-12-2026:
// convertir un block chileno conocido en una maqueta de memoria falsa, con el riesgo a la vista: «exceso de notas». Por
// eso casi nada de esto se lee: se oye, se ve y se mueve.
//   · Un pasillo al oeste del living, con el baño (al sur) y el dormitorio (al norte).
//   · El calefont del pasillo enciende la llama cuando entras al pasillo: el soplo del gas y el agua que corre.
//   · El citófono, junto a la puerta, zumba cada tanto. Si contestas, no hay nadie: se oye este mismo living.
//   · Las fotos familiares tienen las caras lijadas hasta el papel (living, pasillo y dormitorio).
//   · La mesa y las sillas: si revisas el baño o el dormitorio y vuelves, están en fila, como una línea de montaje,
//     mirando la puerta por donde saliste. Se reacomodan mientras no las miras: sólo cambian las matrices de los mismos
//     objetos (cero carga extra). A través del muro se oye el arrastre.
// Todo con texturas que ya existían (concreto, óxido, azulejo, damero, terciopelo, cortina, puerta) y armado en un lote.
// Sin luces nuevas: la única luz del depto te sigue de pieza en pieza (como los focos del sanatorio).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { material } from './ps1.js';
import { crearLote } from './lote.js';

function lienzo(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  dibujar(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter;
  return t;
}

// una foto familiar con las caras lijadas: donde iba cada cara, papel blanco con fibras
export function fotoLijada(gente = [[18, 30, 9], [36, 28, 9], [50, 40, 6]], semilla = 1) {
  let s = semilla * 9301 + 49297;
  const azar = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  return lienzo(64, 80, (g) => {
    g.fillStyle = '#c8b890'; g.fillRect(0, 0, 64, 80); g.fillStyle = '#6a5a40'; g.fillRect(4, 4, 56, 60);
    for (const [x, y, r] of gente) {
      g.fillStyle = '#3a3020'; g.fillRect(x - r * 0.7, y + r * 0.6, r * 1.4, 64 - y - r * 0.6);
      g.fillStyle = '#efe8d6'; g.beginPath(); g.arc(x, y, r * 0.75, 0, 7); g.fill();   // lijado hasta el papel
      g.strokeStyle = 'rgba(200,190,165,.8)'; g.lineWidth = 1;
      for (let k = 0; k < 7; k++) {   // las fibras del lijado, todas en la misma dirección
        const a = 0.5 + azar() * 0.3, l = r * (0.6 + azar() * 0.5), cx = x + (azar() - 0.5) * r, cy = y + (azar() - 0.5) * r;
        g.beginPath(); g.moveTo(cx - Math.cos(a) * l / 2, cy - Math.sin(a) * l / 2); g.lineTo(cx + Math.cos(a) * l / 2, cy + Math.sin(a) * l / 2); g.stroke();
      }
    }
    g.fillStyle = 'rgba(120,100,70,.25)'; g.fillRect(4, 64, 56, 1);
  });
}

const angulo = (a) => Math.atan2(Math.sin(a), Math.cos(a));

export function crearDepto317({ grupo, o, col, madera }) {
  const A = (x, z) => ({ x: o.x + x, z: o.z + z });   // coordenadas relativas al centro del living
  const bloquear = (x0, x1, z0, z1) => { const c = { x0: o.x + Math.min(x0, x1), x1: o.x + Math.max(x0, x1), z0: o.z + Math.min(z0, z1), z1: o.z + Math.max(z0, z1) }; col.push(c); return c; };
  const ALTO = 2.8, T = 0.2, PISO = 0.15;

  // ------------------------------------------------------------------ el pasillo, el baño y el dormitorio (un lote)
  const lote = crearLote();
  const muroM = material('t_concreto', [1, 1], { vertexColors: true });
  const pisoM = material('t_oxido', [1, 1], { vertexColors: true });
  const azulejo = material('t_azulejo_hosp', [1, 1], { vertexColors: true });
  const damero = material('t_damero', [1, 1], { vertexColors: true });
  const maderaV = material('t_oxido', [1, 1], { vertexColors: true });
  const tela = material('t_terciopelo', [1, 1], { vertexColors: true });
  const techoM = new THREE.MeshBasicMaterial({ vertexColors: true });
  const PAPEL = 0x8a7a5a;
  // un muro a lo largo de x (z fija) o de z (x fija), con huecos de puerta [desde, hasta] y su dintel
  function muroX(z, x0, x1, huecos = []) {
    let x = x0;
    for (const [h0, h1] of huecos) { if (h0 > x) muroCaja(x, h0, z - T / 2, z + T / 2); lote.caja(muroM, h1 - h0, ALTO - 2.1, T, o.x + (h0 + h1) / 2, 2.1 + (ALTO - 2.1) / 2, o.z + z, { tile: 1.6, color: PAPEL }); x = h1; }
    if (x1 > x) muroCaja(x, x1, z - T / 2, z + T / 2);
  }
  function muroCaja(x0, x1, z0, z1) { lote.caja(muroM, x1 - x0, ALTO, z1 - z0, o.x + (x0 + x1) / 2, ALTO / 2, o.z + (z0 + z1) / 2, { tile: 1.6, color: PAPEL }); bloquear(x0, x1, z0, z1); }
  const suelo = (mat, x0, x1, z0, z1, color, tile = 1.6) => {
    lote.plano(mat, x1 - x0, z1 - z0, o.x + (x0 + x1) / 2, PISO + 0.002, o.z + (z0 + z1) / 2, { rx: -Math.PI / 2, tile, color });
    lote.plano(techoM, x1 - x0, z1 - z0, o.x + (x0 + x1) / 2, ALTO, o.z + (z0 + z1) / 2, { rx: Math.PI / 2, color: 0x15110c });
  };
  muroX(-4.0, -11, -5.125, [[-7.45, -6.55]]);   // pasillo | dormitorio (puerta del dormitorio)
  muroX(-2.3, -11, -5.125, [[-9.45, -8.55]]);   // pasillo | baño (puerta del baño)
  muroX(-8.0, -11.1, -4.9);                     // el fondo del dormitorio
  muroX(0.7, -11, -6.9);                        // el fondo del baño
  muroCaja(-11.1, -10.9, -8, 0.7);              // el muro oeste de todo
  muroCaja(-5.1, -4.9, -8, -4.0);               // el dormitorio, contra el living
  muroCaja(-7.1, -6.9, -2.3, 0.7);              // el baño, al este
  suelo(pisoM, -10.9, -5.0, -3.9, -2.4, 0x5a4632);   // pasillo
  suelo(pisoM, -10.9, -5.1, -7.9, -4.1, 0x5a4632);   // dormitorio
  suelo(damero, -10.9, -7.1, -2.2, 0.6, 0xb8b4a8, 0.8);   // baño
  // el baño: azulejos hasta media altura, tina con cortina, lavamanos sin reflejo, WC
  for (const [w, x, z, ry] of [[3.8, -9.0, -2.19, 0], [3.8, -9.0, 0.59, Math.PI], [2.8, -10.89, -0.8, Math.PI / 2], [2.8, -7.11, -0.8, -Math.PI / 2]]) lote.plano(azulejo, w, 1.5, o.x + x, PISO + 0.75, o.z + z, { ry, tile: 0.6, color: 0xd8dcd0 });
  lote.caja(azulejo, 0.75, 0.55, 1.5, o.x - 10.52, PISO + 0.27, o.z - 0.15, { tile: 0.8, color: 0xe8e8e0 }); bloquear(-10.9, -10.15, -0.9, 0.6);
  lote.caja(azulejo, 0.5, 0.18, 0.4, o.x - 7.35, 0.88, o.z - 1.5, { tile: 0.8, color: 0xe8e8e0 }); lote.caja(azulejo, 0.14, 0.72, 0.14, o.x - 7.35, 0.45, o.z - 1.5, { tile: 0.8, color: 0xe8e8e0 });
  lote.caja(azulejo, 0.4, 0.42, 0.55, o.x - 7.4, PISO + 0.21, o.z + 0.25, { tile: 0.8, color: 0xe8e8e0 }); lote.caja(azulejo, 0.16, 0.4, 0.42, o.x - 7.2, 0.75, o.z + 0.25, { tile: 0.8, color: 0xe8e8e0 });
  bloquear(-7.65, -7.0, -1.75, -1.25); bloquear(-7.65, -7.0, -0.05, 0.55);
  const cortina = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), material('t_cortina', [1, 1], { color: 0xb8c0b0, side: THREE.DoubleSide }));
  cortina.position.set(o.x - 10.12, 1.35, o.z - 0.15); cortina.rotation.y = Math.PI / 2; grupo.add(cortina);
  const espejo = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.7), new THREE.MeshBasicMaterial({ color: 0x141a1c }));
  espejo.position.set(o.x - 7.09, 1.55, o.z - 1.5); espejo.rotation.y = -Math.PI / 2; grupo.add(espejo);
  // el dormitorio: cama matrimonial hecha (con un bulto bajo la sábana), velador con lámpara, closet
  lote.caja(maderaV, 1.7, 1.0, 0.08, o.x - 8.0, 0.65, o.z - 7.86, { tile: 1, color: 0x5a3e2a });
  lote.caja(tela, 1.6, 0.42, 2.0, o.x - 8.0, PISO + 0.21, o.z - 6.85, { tile: 1, color: 0x6a5a4a });
  lote.caja(tela, 1.62, 0.1, 1.5, o.x - 8.0, 0.62, o.z - 6.6, { tile: 1, color: 0xb8ac94 });
  for (const x of [-8.4, -7.6]) lote.caja(tela, 0.6, 0.12, 0.35, o.x + x, 0.64, o.z - 7.6, { tile: 1, color: 0xd8d0bc });
  lote.caja(maderaV, 0.45, 0.55, 0.4, o.x - 6.8, PISO + 0.27, o.z - 7.65, { tile: 1, color: 0x4a3222 });
  lote.caja(maderaV, 0.6, 2.1, 1.2, o.x - 10.55, PISO + 1.05, o.z - 5.4, { tile: 1, color: 0x4a3222 });
  bloquear(-8.85, -7.15, -7.9, -5.8); bloquear(-10.9, -10.2, -6.05, -4.75); bloquear(-7.05, -6.55, -7.9, -7.4);
  const bulto = new THREE.Mesh(new THREE.SphereGeometry(0.3, 7, 4), new THREE.MeshLambertMaterial({ color: 0xb8ac94 }));
  bulto.scale.set(0.9, 0.35, 2.4); bulto.position.set(o.x - 8.4, 0.68, o.z - 6.4); grupo.add(bulto);   // alguien del lado izquierdo, que no está
  // las luces que no alumbran (sólo brillan): ampolleta del baño y lámpara del velador
  const brillo = new THREE.MeshBasicMaterial({ color: 0xffd8a0, fog: false });
  for (const [x, y, z, w] of [[-9.0, 2.72, -0.8, 0.12], [-6.8, 0.72, -7.65, 0.16]]) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, w * 1.3, w), brillo); b.position.set(o.x + x, y, o.z + z); grupo.add(b); }
  // fotos lijadas: dos en el pasillo, una sobre la cama
  const lijadas = [fotoLijada(undefined, 3), fotoLijada([[22, 30, 10], [42, 32, 8]], 5), fotoLijada([[20, 28, 9], [34, 30, 9], [48, 34, 7], [30, 44, 5]], 8)];
  for (const [k, x, y, z, ry, w] of [[0, -5.9, 1.6, -3.88, 0, 0.5], [1, -9.9, 1.55, -3.88, 0, 0.45], [2, -8.0, 1.75, -7.88, 0, 0.7]]) {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, w * 1.25), new THREE.MeshLambertMaterial({ map: lijadas[k] }));
    f.position.set(o.x + x, y, o.z + z); f.rotation.y = ry; grupo.add(f);
  }

  // ------------------------------------------------------------------ el calefont del pasillo
  for (const dx of [-0.1, 0.1]) lote.caja(maderaV, 0.04, 0.6, 0.04, o.x - 6.0 + dx, 1.06, o.z - 2.48, { tile: 1, color: 0x8a7a6a });
  lote.construir(grupo);
  const calefont = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.24), new THREE.MeshLambertMaterial({ color: 0xd8d2c2 }));
  calefont.position.set(o.x - 6.0, 1.7, o.z - 2.53); grupo.add(calefont);
  const ventanilla = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.08), new THREE.MeshBasicMaterial({ color: 0x0a0806 }));
  ventanilla.position.set(o.x - 6.0, 1.52, o.z - 2.656); ventanilla.rotation.y = Math.PI; grupo.add(ventanilla);
  const piloto = new THREE.Mesh(new THREE.PlaneGeometry(0.02, 0.02), new THREE.MeshBasicMaterial({ color: 0xff9a40, fog: false }));
  piloto.position.set(o.x - 6.0, 1.495, o.z - 2.659); piloto.rotation.y = Math.PI; grupo.add(piloto);
  const llama = new THREE.Mesh(new THREE.PlaneGeometry(0.11, 0.06), new THREE.MeshBasicMaterial({ color: 0x4a8cff, fog: false, transparent: true, opacity: 0.9 }));
  llama.position.set(o.x - 6.0, 1.52, o.z - 2.66); llama.rotation.y = Math.PI; llama.visible = false; grupo.add(llama);

  // ------------------------------------------------------------------ el citófono, junto a la puerta
  const citofono = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.26, 0.06), new THREE.MeshLambertMaterial({ color: 0xc8c0a8 }));
  citofono.position.set(o.x + 2.0, 1.45, o.z + 3.84); grupo.add(citofono);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.02), new THREE.MeshBasicMaterial({ color: 0x2a0806, fog: false }));
  led.position.set(o.x + 2.0, 1.6, o.z + 3.805); grupo.add(led);

  // ------------------------------------------------------------------ el comedor (los mismos objetos en dos órdenes)
  const piezas = [];
  for (const [w, h, d, x, y, z] of [[1.8, 0.06, 1.1, 0, 0.85, 0], ...[[-0.8, -0.45], [0.8, -0.45], [-0.8, 0.45], [0.8, 0.45]].map(([dx, dz]) => [0.06, 0.8, 0.06, dx, 0.45, dz])]) piezas.push(new THREE.BoxGeometry(w, h, d).translate(x, y, z));
  // madera clara, lisa, con un poco de luz propia: la fila tiene que leerse en la penumbra (las texturas de madera del
  // juego son oscuras y aquí se perdían)
  const clara = new THREE.MeshLambertMaterial({ color: 0xa88460, emissive: 0x2a1c10 });
  const mesa = new THREE.Mesh(mergeGeometries(piezas), clara); grupo.add(mesa);
  const silla = mergeGeometries([new THREE.BoxGeometry(0.44, 0.05, 0.42).translate(0, 0.48, 0), new THREE.BoxGeometry(0.44, 0.5, 0.05).translate(0, 0.75, -0.19),
    ...[[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]].map(([x, z]) => new THREE.BoxGeometry(0.04, 0.47, 0.04).translate(x, 0.24, z))]);
  const sillas = new THREE.InstancedMesh(silla, clara, 3); sillas.frustumCulled = false; grupo.add(sillas);   // el respaldo atrás: mira hacia +z
  const platos = [], comidas = [];
  for (let k = 0; k < 3; k++) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.13, 0.03, 10), new THREE.MeshLambertMaterial({ color: 0xd8d4c8 })); grupo.add(p); platos.push(p);
    const c = new THREE.Mesh(new THREE.SphereGeometry(0.08, 5, 3), new THREE.MeshLambertMaterial({ color: 0x3a4a1a })); c.scale.y = 0.5; grupo.add(c); comidas.push(c);
  }
  comidas[2].visible = false;   // tu plato está limpio
  const radio = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.18, 0.12), material('t_oxido', [1, 1], { color: 0x3a2a22 })); grupo.add(radio);
  const choqueMesa = bloquear(1.45, 3.35, -2.2, -1.0);
  const choqueSillas = [0, 1, 2].map(() => bloquear(0, 0, 0, 0));
  // lo que el resto del juego lee (historia.js deja el cuaderno en mesaPos): se mueven con la mesa
  const mesaPos = A(2.4, -0.6), radioPos = A(2.7, -0.65);
  // dos órdenes: [mesa x, z, giro], platos (relativos a la mesa), radio, sillas [x, z, giro] (giro 0: mira hacia +z)
  const ORDEN = {
    hogar: { mesa: [2.4, -1.6, 0], platos: [[-0.5, -0.25], [0.5, -0.25], [0, 0.3]], radio: [0.7, 0.35, 0],
      sillas: [[1.9, -2.45, 0], [2.9, -2.45, 0], [2.4, -0.75, Math.PI]], uso: [2.4, -0.6], radioUso: [2.7, -0.65] },
    // en fila hacia la puerta del pasillo (x = −5, z ≈ −3,1), como puestos de una línea de montaje
    montaje: { mesa: [1.25, -2.85, 0], platos: [[-0.6, 0], [0, 0], [0.6, 0]], radio: [0.78, 0, -Math.PI / 2],
      sillas: [[-0.15, -2.85, -Math.PI / 2], [-1.15, -2.85, -Math.PI / 2], [-2.15, -2.85, -Math.PI / 2]], uso: [1.25, -1.85], radioUso: [1.6, -2.25] },
  };
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), uno = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), eje = new THREE.Vector3(0, 1, 0);
  let orden = null;
  function ordenar(nombre) {
    const D = ORDEN[nombre]; orden = nombre;
    const [mx, mz, mr] = D.mesa, c = Math.cos(mr), s = Math.sin(mr);
    mesa.position.set(o.x + mx, 0, o.z + mz); mesa.rotation.y = mr;
    D.platos.forEach(([dx, dz], k) => {
      const x = o.x + mx + dx * c + dz * s, z = o.z + mz - dx * s + dz * c;
      platos[k].position.set(x, 0.9, z); comidas[k].position.set(x, 0.93, z);
    });
    radio.position.set(o.x + mx + D.radio[0] * c + D.radio[1] * s, 0.97, o.z + mz - D.radio[0] * s + D.radio[1] * c); radio.rotation.y = D.radio[2];
    D.sillas.forEach(([x, z, r], k) => {
      sillas.setMatrixAt(k, m4.compose(v.set(o.x + x, PISO - 0.15, o.z + z), q.setFromAxisAngle(eje, r), uno));
      Object.assign(choqueSillas[k], { x0: o.x + x - 0.25, x1: o.x + x + 0.25, z0: o.z + z - 0.25, z1: o.z + z + 0.25 });
    });
    sillas.instanceMatrix.needsUpdate = true;
    Object.assign(choqueMesa, nombre === 'hogar' ? { x0: o.x + 1.45, x1: o.x + 3.35, z0: o.z - 2.2, z1: o.z - 1.0 } : { x0: o.x + 0.3, x1: o.x + 2.2, z0: o.z - 3.4, z1: o.z - 2.3 });
    Object.assign(mesaPos, A(...D.uso)); Object.assign(radioPos, A(...D.radioUso));
  }
  ordenar('hogar');

  // ------------------------------------------------------------------ cada cuadro
  const e = { reviso: false, vioFila: false, llama: 0, prendida: false, citoT: 9, zumbidos: 0, zumbT: 0, contesto: 0 };
  const dir = new THREE.Vector3(), w = new THREE.Vector3();
  let ultimaLuz = null;
  const LUCES = { living: [0, 2.4, 0, 1], pasillo: [-7.5, 2.5, -3.15, 0.5], bano: [-9.0, 2.55, -0.8, 0.7], dormitorio: [-8.0, 2.5, -5.8, 0.55] };
  const luzEn = new THREE.Vector3();
  function actualizar(dt, t, jugador, camara, audio, estadoJuego, luz) {
    const p = { x: jugador.pos.x - o.x, z: jugador.pos.z - o.z };
    const enLiving = p.x > -5, enPasillo = !enLiving && p.z > -4 && p.z < -2.3;
    const enBano = p.x < -6.9 && p.z > -2.3, enDormitorio = !enLiving && p.z < -4;
    // la única luz del depto se va contigo (el living queda a oscuras cuando no estás: ahí se mueven las cosas)
    if (luz) {
      ultimaLuz = luz;
      const [lx, ly, lz, k] = LUCES[enLiving ? 'living' : enBano ? 'bano' : enDormitorio ? 'dormitorio' : 'pasillo'];
      luzEn.set(o.x + lx, ly, o.z + lz); luz.position.lerp(luzEn, Math.min(1, dt * 5));
      luz.intensity *= k;
    }
    // el calefont: se enciende al entrar al pasillo (y al baño o al dormitorio, que dan a él)
    const quiere = enPasillo || enBano || enDormitorio ? 1 : 0;
    if (quiere && !e.prendida) { e.prendida = true; audio?.llama?.(); audio?.chorro?.(); }
    if (!quiere && e.llama < 0.05) e.prendida = false;
    e.llama += (quiere - e.llama) * Math.min(1, dt * (quiere ? 6 : 1.2));
    llama.visible = e.llama > 0.05;
    llama.scale.set(1, 0.3 + 0.7 * e.llama * (0.85 + 0.15 * Math.sin(t * 31) * Math.sin(t * 7)), 1);
    // la mesa y las sillas: después del baño o del dormitorio, se ponen en fila mientras no las miras
    if (enBano || enDormitorio) e.reviso = true;
    if (e.reviso && orden === 'hogar' && !enLiving) {
      camara.getWorldDirection(dir); mesa.getWorldPosition(w);
      const hacia = w.clone().sub(camara.position).normalize();
      if (dir.dot(hacia) < 0.4) {
        ordenar('montaje');
        const d = Math.hypot(jugador.pos.x - w.x, jugador.pos.z - w.z);
        audio?.arrastre?.(w.clone().setY(0.5), d); setTimeout(() => audio?.arrastre?.(w.clone().setY(0.5), d + 1), 650);
      }
    }
    if (orden === 'montaje' && !e.vioFila && enLiving) {
      camara.getWorldDirection(dir); mesa.getWorldPosition(w);
      const hacia = w.clone().sub(camara.position), d = hacia.length();
      if (d < 10 && dir.dot(hacia.normalize()) > 0.75) { e.vioFila = true; estadoJuego?.susto?.(0.5); audio?.latido?.(0.9); }
    }
    // el citófono: tres zumbidos cada tanto; nadie al otro lado
    e.citoT -= dt;
    if (e.citoT <= 0 && e.zumbidos === 0) { e.zumbidos = 3; e.zumbT = 0; }
    if (e.zumbidos > 0) {
      e.zumbT -= dt;
      if (e.zumbT <= 0) { e.zumbidos--; e.zumbT = 0.95; audio?.zumbador?.(Math.hypot(jugador.pos.x - citofono.position.x, jugador.pos.z - citofono.position.z)); if (!e.zumbidos) e.citoT = 16 + Math.random() * 14; }
    }
    led.material.color.setHex(e.zumbidos > 0 && e.zumbT > 0.35 ? 0xff3020 : 0x2a0806);
    return { orden, llama: e.llama };
  }
  function contestar() {
    e.contesto++; e.zumbidos = 0; e.citoT = 40;
    return e.contesto === 1 ? '«¿Sí?»\nNadie. Del otro lado se oye una tele con estática y una ampolleta que zumba.\nComo las de acá.'
      : 'Nadie. Al otro lado, alguien levanta el citófono al mismo tiempo que tú.';
  }
  const textoMesa = () => (orden === 'montaje' ? 'La mesa y las sillas, en fila, mirando el pasillo.\nNadie las movió. Siempre estuvieron así.' : 'La mesa está puesta para tres.\nLa comida lleva años ahí. Tu plato está limpio.');
  function entrar() { if (ultimaLuz) ultimaLuz.position.set(o.x, 2.4, o.z); ordenar('hogar'); e.reviso = false; e.vioFila = false; e.llama = 0; e.prendida = false; llama.visible = false; e.citoT = 9; e.zumbidos = 0; e.contesto = 0; }
  return { actualizar, entrar, contestar, textoMesa, mesaPos, radioPos, citofonoPos: A(2.0, 3.3), depurar: { e, ordenar, get orden() { return orden; }, llama, citofono, mesa, sillas } };
}
