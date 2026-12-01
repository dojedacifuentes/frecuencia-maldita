// Narrativa ambiental (fase 6): la ciudad cuenta la historia sin palabras. Mostrar antes que explicar.
// Nada de esto bloquea ni cambia condiciones; nunca ocurre en una persecución; hay una pausa larga entre uno y otro.
//   EL DOBLE (desde el capítulo 1). Otro hombre con tu abrigo, tu cara y tu modo de caminar. No ataca.
//     · esquina: está quieto, de espaldas, al fondo de la calle; si te acercas o lo miras mucho, dobla y se va.
//     · vitrina: mira una pared; cuando dejas de mirarlo, cambia de postura (cuando vuelves a mirar, te mira a ti).
//     · tus pasos (desde el capítulo 3): repite, de verdad, el camino que tú hiciste hace un minuto, un poco más allá.
//   LA MICRO (desde el capítulo 2, una vez por capítulo): pasa una micro vacía con las luces encendidas, sin chofer.
//   EL FAROL: si te quedas quieto un rato, el farol más cercano que estás mirando se apaga. Vuelve cuando caminas.
//   EL CINE: la pantalla muestra lugares por los que ya pasaste; desde el capítulo 4, uno al que todavía no llegas
//     (la sala de nacimiento de R9).
//   EL DEPARTAMENTO: desde el capítulo 2, una rutina interrumpida: tu abrigo mojado en la silla, dos tazas, y —si te
//     sacaron la foto— esa foto enmarcada en la mesa.
import * as THREE from 'three';
import { cuerpoListo, crearCuerpo3d } from './cuerpo.js';
import { centroCalle } from './ciudad.js';
import { RO } from './r9.js';
import { mostrarTodo } from './ahorro.js';

const CALLES = [0, 1, 2, 3, 4, 5].map(centroCalle);

export function crearEcos({ escena, ciudad, jugador, camara, juego, conciencia, audio, interiores, escenas, renderer, r9Grupo, alguien, registro }) {
  let doble = null, raiz = null, ev = null, pausa = 40, porVuelta = 0, quieto = 0, farol = null, ultimoBus = -1;
  const rastro = [];   // [t, x, z, rumbo] cada 0,25 s, el último minuto y medio
  let reloj = 0, muestra = 0;
  const vista = new THREE.Vector3(), aux = new THREE.Vector3();

  function asegurarDoble() {
    if (doble || !cuerpoListo()) return doble;
    // posar() deja la malla en el origen de su padre: se mueve un grupo que la contiene
    doble = crearCuerpo3d(); doble.brasa.visible = false; raiz = new THREE.Group(); raiz.add(doble.malla); raiz.visible = false; escena.add(raiz);
    // un brillo apenas: que se lea entre la niebla y la lluvia sin parecer un fantasma
    doble.malla.material = doble.malla.material.clone(); doble.malla.material.emissive?.setHex(0x1c2016); if ('emissiveIntensity' in doble.malla.material) doble.malla.material.emissiveIntensity = 1;
    return doble;
  }
  // ¿se ve un punto? (delante de la cámara y a menos de cierto ángulo)
  function mirado(p, grados = 22, plano = false) {
    camara.getWorldDirection(vista); if (plano) { vista.y = 0; vista.normalize(); }
    aux.set(p.x - camara.position.x, plano ? 0 : (p.y ?? 1) - camara.position.y, p.z - camara.position.z);
    const d = aux.length(); if (d < 0.01) return true;
    return vista.dot(aux) / d > Math.cos(THREE.MathUtils.degToRad(grados));
  }
  // ¿hay algo entre la cámara y el punto? (un solo rayo, sólo al elegir dónde aparece)
  const rayo = new THREE.Raycaster(), hacia = new THREE.Vector3();
  function despejado(x, z) {
    hacia.set(x - camara.position.x, 1.3 - camara.position.y, z - camara.position.z);
    const d = hacia.length(); hacia.normalize();
    rayo.set(camara.position, hacia); rayo.far = d - 0.8;
    const visible = (o) => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
    return !rayo.intersectObject(ciudad.grupo, true).some((h) => h.object.isMesh && !h.object.isInstancedMesh && visible(h.object)
      && !(h.object.material?.transparent) && h.distance > 0.5);
  }
  function ponerDoble(x, z, rumbo) {
    const d = asegurarDoble(); if (!d) return false;
    raiz.position.set(x, 0.15, z); raiz.rotation.y = rumbo; raiz.visible = true;
    return true;
  }
  function esconder() { if (raiz) raiz.visible = false; ev = null; pausa = 55 + Math.random() * 40; }

  // un punto de esquina delante del jugador, a 22–36 m, que se vea
  function esquinaDelante(pj) {
    // puntos de calle delante de la mirada, a 9–18 m, que se vean sin nada en medio
    camara.getWorldDirection(vista); vista.y = 0; vista.normalize();
    const cand = [], cerca = (v) => CALLES.some((c) => Math.abs(v - c) < 2.4);
    for (const d of [9, 12, 15, 18]) for (const off of [-3.5, -1.5, 1.5, 3.5]) {   // más lejos, la niebla lo borra
      const x = pj.x + vista.x * d - vista.z * off, z = pj.z + vista.z * d + vista.x * off;
      if ((cerca(x) || cerca(z)) && Math.abs(x) < 60 && Math.abs(z) < 60 && despejado(x, z)) cand.push({ x, z });
    }
    return cand[Math.floor(Math.random() * cand.length)];
  }


  // ---------------- la micro
  const micro = new THREE.Group(); micro.visible = false; escena.add(micro);
  {
    const c = document.createElement('canvas'); c.width = 128; c.height = 32; const g = c.getContext('2d');
    g.fillStyle = '#1b1d18'; g.fillRect(0, 0, 128, 32);
    for (let i = 0; i < 7; i++) { g.fillStyle = '#e8dca0'; g.fillRect(4 + i * 18, 6, 14, 14); g.fillStyle = 'rgba(40,30,10,.5)'; g.fillRect(4 + i * 18, 16, 14, 4); }
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace;
    const lata = new THREE.MeshLambertMaterial({ color: 0x5a6a5a });
    const caja = new THREE.Mesh(new THREE.BoxGeometry(10, 2.4, 2.5), [lata, lata, lata, lata, new THREE.MeshBasicMaterial({ map: t }), new THREE.MeshBasicMaterial({ map: t })]);
    caja.position.y = 1.65;
    const techo = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 2.5), lata); techo.position.y = 2.95;
    const foco = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.3, 1.8), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); foco.position.set(5.02, 1.0, 0);
    const letrero = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.35, 1.6), new THREE.MeshBasicMaterial({ color: 0xd8a040 })); letrero.position.set(5.02, 2.6, 0);
    const luz = new THREE.PointLight(0xe8dca0, 6, 9, 1.4); luz.position.y = 1.7;
    micro.add(caja, techo, foco, letrero, luz);
  }
  let bus = null;
  function lanzarMicro(pj) {
    // cruza por delante: la calle transversal que está a 10–22 m en la dirección en que miras
    camara.getWorldDirection(vista); vista.y = 0; vista.normalize();
    const porZ = Math.abs(vista.z) >= Math.abs(vista.x);            // miras a lo largo de z → la micro va por x
    const eje = porZ ? vista.z : vista.x, yo = porZ ? pj.z : pj.x, lado = porZ ? pj.x : pj.z;
    const lineas = CALLES.filter((c) => { const d = (c - yo) * Math.sign(eje); return d > 10 && d < 22; });
    if (!lineas.length) return false;
    const c = lineas[0], dir = Math.random() < 0.5 ? 1 : -1;
    bus = { porZ, c, s: lado - dir * 45, dir, v: 9, fin: lado + dir * 45 };
    micro.rotation.y = porZ ? (dir > 0 ? 0 : Math.PI) : (dir > 0 ? -Math.PI / 2 : Math.PI / 2);
    colocarMicro(); micro.visible = true;
    audio.costa?.('tren', { x: porZ ? lado : c, y: 1, z: porZ ? c : lado }, 0);
    registro?.acontecimiento('micro');
    conciencia.pensar('Una micro a esta hora. Vacía.\nCon las luces prendidas, como esperando a alguien.', { id: 'micro' });
    return true;
  }
  function colocarMicro() { if (bus.porZ) micro.position.set(bus.s, 0, bus.c); else micro.position.set(bus.c, 0, bus.s); }


  // ---------------- el cine: una vista de otro lugar en la pantalla
  const rtCine = new THREE.WebGLRenderTarget(256, 128, { magFilter: THREE.NearestFilter, minFilter: THREE.NearestFilter });
  const camCine = new THREE.PerspectiveCamera(55, 2, 0.1, 120);
  let cineMostrado = null;
  function vistaParaElCine() {
    const cap = conciencia.capitulo();
    if (cap >= 4) return { id: 'r9', desde: [RO.x - 6.5, 1.7, RO.z - 54], hacia: [RO.x + 4, 1.0, RO.z - 61.5], visible: 'r9' };
    if (cap >= 2) return { id: 'plaza', desde: [3, 2.2, 52], hacia: [0, 1, 40] };   // el baño desde la plaza: donde empezaste
    return null;
  }
  function pintarCine() {
    const pant = interiores?.depurar?.estado?.cine?.pantalla; if (!pant) return;
    const v = vistaParaElCine();
    if (!v) { if (cineMostrado) { pant.material.map = interiores.depurar.estado.cine.pelicula.textura; pant.material.needsUpdate = true; cineMostrado = null; } return; }
    if (cineMostrado === v.id) return;
    camCine.position.set(...v.desde); camCine.lookAt(...v.hacia);
    const grupos = v.visible === 'r9' && r9Grupo ? [r9Grupo] : [];
    const antes = grupos.map((g) => g.visible); grupos.forEach((g) => { g.visible = true; });
    const niebla = escena.fog.density; escena.fog.density = 0.02;
    mostrarTodo();   // esta cámara está lejos del jugador: necesita las luces y las copias de allá (ahorro.js)
    const rtAntes = renderer.getRenderTarget(); renderer.setRenderTarget(rtCine); renderer.render(escena, camCine); renderer.setRenderTarget(rtAntes);
    escena.fog.density = niebla; grupos.forEach((g, i) => { g.visible = antes[i]; });
    pant.material.map = rtCine.texture; pant.material.needsUpdate = true; cineMostrado = v.id;
    conciencia.pensar(v.id === 'r9' ? 'Esa sala no la conozco.\nTodavía.' : 'Están dando el baño de la plaza.\nCon la luz que había cuando desperté.', { id: 'cine:' + v.id, ya: true });
  }

  // ---------------- el departamento: la rutina interrumpida
  let deptoListo = false, marcoFoto = null, relojDepto = null;
  function armarDepto() {
    if (deptoListo) return null;
    deptoListo = true;
    const o = { x: 0, z: 300 };
    const g = new THREE.Group(); g.userData.zona = 'depto'; escena.add(g);
    const verde = new THREE.MeshLambertMaterial({ color: 0x2f3a22 });
    const abrigo = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.8), verde); abrigo.position.set(o.x - 1.55, 0.78, o.z + 2.2); abrigo.rotation.z = -0.5;   // tirado sobre el brazo del sofá
    const charco = new THREE.Mesh(new THREE.CircleGeometry(0.35, 10), new THREE.MeshBasicMaterial({ color: 0x10140f, transparent: true, opacity: 0.6, depthWrite: false })); charco.rotation.x = -Math.PI / 2; charco.position.set(o.x - 1.3, 0.02, o.z + 2.0);
    const taza = new THREE.CylinderGeometry(0.05, 0.04, 0.09, 8), loza = new THREE.MeshLambertMaterial({ color: 0xd8d0bc });
    const t1 = new THREE.Mesh(taza, loza); t1.position.set(o.x + 1.75, 0.935, o.z - 1.2);
    const t2 = new THREE.Mesh(taza, loza); t2.position.set(o.x + 3.05, 0.935, o.z - 1.2);
    marcoFoto = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.2), new THREE.MeshBasicMaterial({ map: escenas?.foto?.textura || null, color: 0xffffff }));
    marcoFoto.position.set(o.x + 3.1, 0.99, o.z - 2.05); marcoFoto.rotation.y = -0.5; marcoFoto.visible = false;
    // el reloj con tus iniciales que perdiste en la feria: está en la mesa, dando las 03:17
    relojDepto = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.015, 12), new THREE.MeshBasicMaterial({ color: 0x9a8448 }));   // brilla apenas en la penumbra
    relojDepto.position.set(o.x + 2.85, 0.895, o.z - 1.5); relojDepto.visible = false;
    g.add(abrigo, charco, t1, t2, marcoFoto, relojDepto); g.visible = false;
    return g;
  }
  let grupoDepto = null;

  function actualizar(dt, t, { peligro = 0 } = {}) {
    reloj += dt;
    const pj = jugador.estado.pos;
    // el rastro del jugador (en la ciudad)
    muestra -= dt;
    if (muestra <= 0 && juego.zona === 'ciudad') { muestra = 0.25; rastro.push([reloj, pj.x, pj.z, jugador.estado.rumbo]); while (rastro.length && reloj - rastro[0][0] > 95) rastro.shift(); }

    // depto y cine (se preparan al entrar)
    if (juego.zona === 'depto') {
      grupoDepto = grupoDepto || armarDepto();
      if (grupoDepto) { grupoDepto.visible = conciencia.capitulo() >= 2; marcoFoto.visible = !!escenas?.depurar?.foto; relojDepto.visible = !!alguien?.depurar?.halladas?.has('feria'); }
    } else if (grupoDepto) grupoDepto.visible = false;
    if (juego.zona === 'cine') pintarCine();

    // la micro
    if (bus) {
      bus.s += bus.dir * bus.v * dt; colocarMicro();
      if ((bus.s - bus.fin) * bus.dir > 0 || juego.zona !== 'ciudad') { bus = null; micro.visible = false; }
    }

    // el farol que se apaga cuando te detienes
    const moviendo = jugador.estado.velocidad > 0.2;
    quieto = moviendo ? 0 : quieto + dt;
    if (farol && (moviendo || reloj > farol.hasta)) { farol.f.apagadoHasta = 0; farol = null; }
    if (!farol && quieto > 3.5 && juego.zona === 'ciudad' && juego.estado === 'jugando' && conciencia.capitulo() >= 1 && Math.random() < dt * 0.4) {
      const f = ciudad.faroles.filter((x) => x.pos.distanceTo(pj) < 30 && x.pos.distanceTo(pj) > 4 && mirado(x.pos, 50, true)).sort((a, b) => a.pos.distanceTo(pj) - b.pos.distanceTo(pj))[0];
      if (f) { farol = { f, hasta: reloj + 9 }; f.apagadoHasta = Infinity; audio.chirrido?.(); registro?.acontecimiento('farol'); conciencia.pensar('Se apagó cuando me detuve.', { id: 'farol' }); }
    }

    // ---------------- el doble
    const cap = conciencia.capitulo();
    const tranquilo = juego.zona === 'ciudad' && juego.estado === 'jugando' && peligro < 0.2 && cap >= 1 && cap < 5;
    if (!tranquilo && ev) { esconder(); return; }
    if (ev) {
      ev.t += dt;
      const d = doble, p = raiz.position, dist = Math.hypot(p.x - pj.x, p.z - pj.z), visto = mirado({ x: p.x, y: 1.2, z: p.z }, 16);
      if (visto && !ev.notado) { ev.notado = true; registro?.acontecimiento('doble:' + ev.tipo); conciencia.pensar('Ese abrigo es igual al mío.', { id: 'doble:abrigo' }); if (ev.tipo === 'pasos') conciencia.pensar('Por ahí pasé yo.\nHace un minuto.', { id: 'doble:pasos', ya: true }); }
      if (ev.tipo === 'esquina') {
        if (!ev.va && (dist < 6.5 || (visto && (ev.mirado = (ev.mirado || 0) + dt) > 2.5))) { ev.va = true; ev.giro = Math.random() < 0.5 ? Math.PI / 2 : -Math.PI / 2; raiz.rotation.y += ev.giro; }
        if (ev.va) { const r = raiz.rotation.y; p.x += Math.sin(r) * 1.5 * dt; p.z += Math.cos(r) * 1.5 * dt; d.posar('camina', ev.t * 5, t); ev.fuera = (ev.fuera || 0) + (visto ? 0 : dt); if (ev.fuera > 1.2 || ev.t > 14) esconder(); }
        else d.posar('quieto', 0, t);
        if (ev && ev.t > 40) esconder();
      } else if (ev.tipo === 'vitrina') {
        d.posar(ev.fase === 2 ? 'mira' : 'quieto', 0, t);
        if (ev.fase === 0 && visto) ev.fase = 1;
        if (ev.fase === 1 && !visto) { ev.fase = 2; raiz.rotation.y = Math.atan2(pj.x - p.x, pj.z - p.z); }   // cambió de postura sin que lo vieras
        else if (ev.fase === 2 && visto) { ev.fase = 3; ev.t3 = ev.t; conciencia.pensar('Me estaba mirando.\nO yo lo estaba mirando a él desde allá.', { id: 'doble:vitrina', ya: true }); }
        if (ev.fase === 3 && !visto && ev.t - ev.t3 > 1) esconder();
        if (ev && (ev.t > 45 || dist < 3)) esconder();
      } else if (ev.tipo === 'pasos') {
        // reproduce el rastro de hace ev.atras segundos
        const objetivoT = reloj - ev.atras;
        let i = rastro.findIndex((r) => r[0] >= objetivoT);
        if (i < 1 || ev.t > 12) { esconder(); return; }
        const a = rastro[i - 1], b = rastro[i], k = (objetivoT - a[0]) / Math.max(1e-3, b[0] - a[0]);
        const nx = a[1] + (b[1] - a[1]) * k, nz = a[2] + (b[2] - a[2]) * k;
        const mov = Math.hypot(nx - p.x, nz - p.z);
        p.set(nx, 0.15, nz); raiz.rotation.y = a[3];
        d.posar(mov > 0.02 ? 'camina' : 'quieto', ev.t * 5, t);
        if (dist < 3.5) esconder();
      }
      return;
    }
    if (!tranquilo || porVuelta >= 4) return;
    pausa -= dt; if (pausa > 0) return;
    // elegir un acontecimiento
    const opciones = ['esquina', 'vitrina'];
    if (cap >= 3 && rastro.length > 200) opciones.push('pasos', 'pasos');
    if (cap >= 2 && ultimoBus !== cap) opciones.push('micro');
    const tipo = opciones[Math.floor(Math.random() * opciones.length)];
    if (tipo === 'micro') { if (lanzarMicro(pj)) { ultimoBus = cap; pausa = 50; } else pausa = 8; return; }
    if (tipo === 'pasos') {
      // un tramo de hace 45–75 s que quede a 14–40 m y a la vista
      for (const atras of [60, 50, 70, 45, 75]) {
        const r = rastro.find((x) => x[0] >= reloj - atras); if (!r) continue;
        const d = Math.hypot(r[1] - pj.x, r[2] - pj.z);
        if (d > 8 && d < 20 && mirado({ x: r[1], y: 1, z: r[2] }, 35) && despejado(r[1], r[2]) && ponerDoble(r[1], r[2], r[3])) { ev = { tipo, t: 0, atras }; porVuelta++; return; }
      }
      pausa = 6; return;
    }
    const e = esquinaDelante(pj);
    if (!e) { pausa = 5; return; }
    const rumbo = tipo === 'esquina' ? Math.atan2(e.x - pj.x, e.z - pj.z) : Math.atan2(e.x - pj.x, e.z - pj.z) + Math.PI / 2;
    if (ponerDoble(e.x + (Math.random() - 0.5) * 3, e.z + (Math.random() - 0.5) * 3, rumbo)) { ev = { tipo, t: 0, fase: 0 }; porVuelta++; }
  }

  function reiniciar() { esconder(); porVuelta = 0; pausa = 40; ultimoBus = -1; bus = null; micro.visible = false; cineMostrado = null; if (farol) { farol.f.apagadoHasta = 0; farol = null; } }
  return { actualizar, reiniciar, depurar: { get doble() { return raiz; }, despejado, golpes: (x, z) => { despejado(x, z); return rayo.intersectObject(ciudad.grupo, true).slice(0, 4).map((h) => [h.object.type, h.object.name, +h.distance.toFixed(1), h.object.geometry?.type]); }, get ev() { return ev; }, get reloj() { return reloj; }, rastro, micro, lanzarMicro, forzar: (tipo) => { pausa = 0; porVuelta = 0; return tipo; } } };
}
