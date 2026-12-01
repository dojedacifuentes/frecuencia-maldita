// LA FRECUENCIA MUERTA · 03:17 — el juego. Todo empieza (y vuelve) en el baño a las 03:17.
// Zonas: la ciudad → (portón R9) → la fiesta → los pasillos que tragan → el baño otra vez.
import * as THREE from 'three';
import { equiparBano } from './ambiente.js';
import { crearRender, textura } from './ps1.js';
import { crearCiudad, CANAL } from './ciudad.js';
import { crearJugador } from './jugador.js';
import { cargarCuerpo } from './cuerpo.js';
import { crearRatas } from './ratas.js';
import { crearSiniestro } from './siniestro.js';
import { crearFiesta, ORIGEN } from './fiesta.js';
import { crearDetalles } from './detalles.js';
import { crearAudio } from './audio.js';
import { crearVoces } from './voces.js';
import { ajustes, alCambiar, montarPanel } from './ajustes.js';
import { crearRegistro } from './registro.js';
import { crearCine } from './cine.js';
import { crearComienzo } from './comienzo.js';
import { crearEcos } from './ecos.js';
import { crearAhorro } from './ahorro.js';
import { crearGuia } from './guia.js';
import { breve } from './hud.js';
import { crearHud } from './hud.js';
import { crearPlano } from './plano.js';
import { crearTutorial } from './tutorial.js';
import { pintarControles } from './controles.js';
import { crearPantallaCompleta } from './pantalla.js';
import { crearMando } from './mando.js';
import { crearPistas } from './pistas.js';
import { crearInteraccion } from './interaccion.js';
import { crearEmisoras, FRECUENCIAS } from './emisoras.js';
import { registrarCosas } from './examinar.js';
import { crearInventario, crearPuerta } from './objetos.js';
import { crearRarezas } from './rarezas.js';
import { crearTelefonos } from './telefonos.js';
import { crearCalles } from './calles.js';
import { crearBichos } from './bichos.js';
import { crearCanal } from './canal.js';
import { crearLugares } from './lugares.js';
import { crearMetro } from './metro.js';
import { crearInteriores, INTERIORES } from './interiores.js';
import { crearDirector } from './director-terror.js';
import { crearSuelo } from './alturas.js';
import { crearCerro } from './cerro.js';
import { crearSanatorio, SO } from './sanatorio.js';
import { crearBarrio } from './barrio.js';
import { crearSustos } from './sustos.js';
import { crearManzanas } from './manzanas.js';
import { crearSangre } from './sangre.js';
import { crearDano, crearVomito } from './dano.js';
import { crearMision, DIAL_SOMBRA } from './mision.js';
import { juntarQuietas } from './lote.js';
import { crearPaletas } from './paletas.js';
import { crearCielo } from './cielo.js';
import { crearCostura } from './costura.js';
import { crearFachadas } from './fachadas.js';
import { crearEscenas } from './escenas.js';
import { crearConciencia } from './conciencia.js';
import { crearAlguien } from './alguien.js';
import { crearR9 } from './r9.js';
import { crearHistoria } from './historia.js';
import { crearPapeles } from './papeles.js';
// el papel del cuaderno, las notas y la ficha (papel.css): letra a mano (Kalam, OFL) y a máquina (Special Elite, Apache 2.0)
import '@fontsource/kalam/latin-400.css';
import '@fontsource/kalam/latin-700.css';
import '@fontsource/special-elite/latin-400.css';
import './papel.css';
import { resolverFinal } from './cuaderno.js';
import { crearLlolleo } from './llolleo.js';

pintarControles();
crearPantallaCompleta();

const canvas = document.getElementById('lienzo');
const { renderer, dibujar, post } = crearRender(canvas);
const escena = new THREE.Scene();
const NIEBLAS = {
  ciudad: { color: new THREE.Color(0x46515a), densidad: 0.05 },
  fiesta: { color: new THREE.Color(0x2a0707), densidad: 0.045 },
  pasillos: { color: new THREE.Color(0x1a0303), densidad: 0.07 },
  metro: { color: new THREE.Color(0x0c0e0c), densidad: 0.055 },
  cerro: { color: new THREE.Color(0x3a434c), densidad: 0.034 },
  sanatorio: { color: new THREE.Color(0x0c100e), densidad: 0.06 },
  r9: { color: new THREE.Color(0x1b1416), densidad: 0.035 },
  ...Object.fromEntries(Object.entries(INTERIORES).map(([k, v]) => [k, { color: new THREE.Color(v.niebla.color), densidad: v.niebla.densidad }])),
};
escena.background = NIEBLAS.ciudad.color.clone();
escena.fog = new THREE.FogExp2(NIEBLAS.ciudad.color.clone(), 0.05);
const camara = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 140);
const hemi = new THREE.HemisphereLight(0x9aa0aa, 0x4a4034, 1.4);
escena.add(hemi);
const ambiente = new THREE.AmbientLight(0x3a3a36, 0.8);
escena.add(ambiente);
const luzDeCalle = new THREE.DirectionalLight(0xffdfba, 1.5);
luzDeCalle.position.set(-22, 32, 21);
escena.add(luzDeCalle);

const audio = crearAudio();
const voces = crearVoces(audio);   // voces grabadas (src/AUDIO_MANIFEST.json); sin archivo, queda el subtítulo
const paletas = crearPaletas();   // la luz y el color de cada zona (paletas.js)
const cielo = crearCielo(escena);   // cielo de color con brillo en el horizonte (cielo.js)
const hud = crearHud(audio);
const ciudad = crearCiudad(escena);
ciudad.sitios.cielo.visible = false;   // el cielo viejo (una caja gris) lo reemplaza cielo.js
ciudad.sitios.bano.radio = equiparBano(ciudad.grupo, ciudad.sitios.bano);
const canal = crearCanal(escena, ciudad);   // antes que los detalles: así nada de la calle cae al agua
const lugares = crearLugares(escena, ciudad);   // pasaje y sitio eriazo (también antes que los detalles)
const metro = crearMetro(escena, ciudad);       // el atajo bajo el canal (una zona aparte, como la fiesta)
const interiores = crearInteriores(escena, ciudad);   // departamento, radio 31.7 y cine (zonas aparte)
const manzanas = crearManzanas(escena, ciudad);       // plaza de juegos, obra gruesa y autos quemados (antes, relleno)
const sangre = crearSangre(escena);                   // paredes que sangran
const detalles = crearDetalles(escena, ciudad);
// el protagonista en 3D; si el modelo no carga, queda el muñeco de cajas
await cargarCuerpo().catch((e) => console.warn('modelo 3D no disponible, uso el de cajas', e));
const jugador = crearJugador(escena);
// el protagonista se ve dañado (más a cada golpe de la historia) y a veces vomita
const HERIDA = [0.1, 0.3, 0.55, 0.75, 0.95];
const danoTextura = jugador.figura?.estado ? crearDano(jugador.figura.malla.material) : null;
const dano = {
  nivel: 1, pedido: 1, limite: 5,   // limite: ajustes «daño corporal intenso» apagado = 2
  reintentar() { this.poner(this.pedido); },
  poner(n) { this.pedido = n; this.nivel = Math.max(0, Math.min(4, n, this.limite)); danoTextura?.poner(this.nivel); if (jugador.figura?.estado) jugador.figura.estado.herida = HERIDA[this.nivel]; },
  subir() { /* el cuerpo lo maneja conciencia.js según la historia */ },
};
dano.poner(1);
const vomito = crearVomito(escena, audio);
// escaleras y pisos: el cerro y el sanatorio (zonas aparte); la ciudad sigue siendo plana
const suelo = crearSuelo();
jugador.estado.suelo = (x, z, y) => suelo.altura(juego.zona, x, z, y);
const cerro = crearCerro(escena, suelo);
const sanatorio = crearSanatorio(escena, suelo);
const barrio = crearBarrio(escena, ciudad);   // boca del cerro, techos, población circular, ventanas y monstruos
const llolleo = crearLlolleo(escena, ciudad);   // letreros del casco, palmeras de la plaza, grúas del horizonte y sonidos lejanos
const sustos = crearSustos({ audio, estadoJuego: { susto: (v) => estadoJuego.susto(v) } });
const ratas = crearRatas(escena, ciudad, audio);
const siniestro = crearSiniestro(escena, ciudad, renderer, audio);
const fiesta = crearFiesta(escena, () => crearJugador(escena), audio);
const plano = crearPlano({ ciudad, siniestro, fiesta });
const tutorial = crearTutorial(audio);
const pistas = crearPistas({ ciudad, siniestro });
const interaccion = crearInteraccion(hud);
llolleo.registrar(interaccion);
const emisoras = crearEmisoras(audio, voces);
const inventario = crearInventario(audio, hud);
const puerta = crearPuerta(escena, ciudad);
plano.agregarLugar({ zona: 'ciudad', pos: puerta.pos, nota: 'puerta con candado' });
plano.agregarLugar({ zona: 'ciudad', pos: ciudad.sitios.bocaCerro, nota: 'cerro y sanatorio' });
plano.agregarLugar({ zona: 'ciudad', pos: ciudad.sitios.poblacion, nota: 'población' });
const rarezas = crearRarezas({ escena, ciudad, camara, audio, hud, interaccion, plano, pistas, leerJuego: () => juego });
const telefonos = crearTelefonos({ escena, ciudad, siniestro, audio, hud, interaccion, plano, estadoJuego: { susto: (v) => estadoJuego.susto(v) }, leerJuego: () => juego, emisoras });
// dónde se oye bien cada emisora (emisoras.js, senal)
var LUGARES_RADIO = { bano: ciudad.sitios.bano.centro, porton: ciudad.sitios.porton.position, canalZ: (CANAL.z0 + CANAL.z1) / 2,
  cabinas: telefonos.depurar.cabinas.map((c) => c.pos), pieza12: { x: SO.x + 1.8, z: SO.z - 7.6 }, sombra: siniestro.frecuencias[0].pos };
const calles = crearCalles({ escena, ciudad, camara, audio, hud, interaccion, inventario, estadoJuego: { susto: (v) => estadoJuego.susto(v) } });
const bichos = crearBichos({ escena, ciudad, camara, audio });
// paredes que ya venían sangrando: algunas de la ciudad y del sanatorio
{
  const libres = ciudad.fachadas.filter((f, i) => !f.cercada && f.alto > 5 && !ciudad.ocupadas?.has(i) && Math.hypot(f.x, f.z - 28.4) > 12 && Math.abs(f.x) < 50 && Math.abs(f.z) < 50);
  for (let k = 0; k < 8; k++) {
    const f = libres[(k * 11 + 4) % libres.length], a = ((k * 0.37) % 1 - 0.5) * (f.largo - 4), ry = Math.atan2(f.nx, f.nz);
    const x = f.x + f.nx * 0.09 + (f.nz !== 0 ? a : 0), z = f.z + f.nz * 0.09 + (f.nx !== 0 ? a : 0);
    sangre.agregar(null, x, 1.75, z, ry, 2.6 + (k % 3) * 0.8, 3.3, -40 - k * 37);
  }
  const S = { x: -300, z: 300 };
  for (const [x, y, z, ry] of [[-4, 9.7, 1.88, Math.PI], [9, 9.7, -1.88, 0], [-12, 5.7, 1.88, Math.PI], [13, 1.7, -1.88, 0]]) sangre.agregar(null, S.x + x, y, S.z + z, ry, 3.0, 3.2, -60 - x * 7);
}

// columnas de luz: rojas sobre cada mancha que falta (se ven desde cualquier parte, por encima de los edificios) y una
// blanca sobre el portón cuando se abre. Así siempre se sabe hacia dónde ir.
function columnaDeLuz(x, z, color) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.19, 46, 8, 1, true),
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.position.set(x, 23, z);
  escena.add(m);
  return m;
}
const faros = siniestro.frecuencias.map((f) => {
  const n = new THREE.Vector3(0, 0, 1).applyQuaternion(f.fija.quaternion);
  // en la vereda, al costado de la mancha: se ve desde la calle y no la tapa
  return columnaDeLuz(f.pos.x + n.x * 0.7 + n.z * 1.9, f.pos.z + n.z * 0.7 - n.x * 1.9, 0xff2a14);
});
// la marca del objetivo: una columna roja tenue y una luz que late sobre el lugar exacto adonde hay que ir.
// Afuera es alta (se ve de lejos); adentro, del alto de la pieza. Se apaga al llegar.
const marcaObjetivo = new THREE.Group();
{
  const haz = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.32, 1, 8, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xff3a1e, transparent: true, opacity: 0.32, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  const luz = new THREE.PointLight(0xff4a2a, 3, 6, 1.6);
  marcaObjetivo.add(haz, luz); marcaObjetivo.userData = { haz, luz }; marcaObjetivo.visible = false; escena.add(marcaObjetivo);
}
function ponerMarca(destino, pj, t) {
  const adentro = !['ciudad', 'cerro'].includes(juego.zona);
  const ok = destino && juego.estado === 'jugando' && !['fiesta', 'pasillos'].includes(juego.zona) && !cine?.activa;
  const d = ok ? Math.hypot(destino.x - pj.x, destino.z - pj.z) : 0;
  marcaObjetivo.visible = !!ok && d > 1.6 && (adentro || d < 80);
  if (!marcaObjetivo.visible) return;
  const alto = adentro ? 2.6 : 30, { haz, luz } = marcaObjetivo.userData;
  const piso = adentro ? pj.y - 0.15 : 0;   // adentro, en el piso donde estás (el objetivo ya apunta a la escalera si es otro piso)
  marcaObjetivo.position.set(destino.x, piso, destino.z);
  haz.scale.set(1, alto, 1); haz.position.y = alto / 2;
  haz.material.opacity = 0.22 + 0.14 * Math.sin(t * 3.2);
  luz.position.y = Math.min(2.2, alto); luz.intensity = 2.2 + 1.2 * Math.sin(t * 3.2);
}
const faroPorton = columnaDeLuz(ciudad.sitios.porton.position.x, ciudad.sitios.porton.position.z + 2, 0xdfe8ff);
siniestro.frecuencias.forEach((f, i) => plano.revelar(i));
hud.marcasDial([]);   // sólo las frecuencias anotadas aparecen en el dial (emisoras.alAnotar)
emisoras.alAnotar((f) => { hud.marcasDial(emisoras.conocidas); audio.pulsos3?.(); });
{ const decirOriginal = hud.decir; hud.decir = (t, s) => { emisoras.anotarDesdeTexto(t); return decirOriginal(t, s); }; }   // un número leído queda anotado
let tutorialVisto = false;   // una vez por partida
const primerasVisitas = new Set();   // cinemáticas de llegada ya vistas (cerro, fiesta)

// faroles: sólo los 6 más cercanos tienen luz real (como hacían los juegos de la época)
const luces = Array.from({ length: 6 }, () => { const l = new THREE.PointLight(0xffa64d, 22, 14, 1.2); escena.add(l); return l; });

// lluvia: puntos que caen alrededor de la cámara
const gotas = new THREE.BufferGeometry();
const NG = 1700, LARGO_GOTA = 0.45;
const pg = new Float32Array(NG * 6);
for (let i = 0; i < NG; i++) { const x = (Math.random() - 0.5) * 30, y = Math.random() * 12, z = (Math.random() - 0.5) * 30; pg.set([x, y, z, x + 0.04, y + LARGO_GOTA, z + 0.02], i * 6); }
gotas.setAttribute('position', new THREE.BufferAttribute(pg, 3));
const lluvia = new THREE.LineSegments(gotas, new THREE.LineBasicMaterial({ color: 0xaab2ba, transparent: true, opacity: 0.4, depthWrite: false }));
escena.add(lluvia);

// ---- entrada
const entrada = { adelante: 0, lado: 0, giro: 0, correr: false, ratonX: 0, ratonY: 0 };
const mando = crearMando({ entrada, plano });   // mando de Xbox por USB o Bluetooth (mando.js)
const teclas = new Set();
addEventListener('keydown', (e) => {
  teclas.add(e.code);
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) e.preventDefault();
  // el plano (Tab o Q) y el cuaderno (J) se abren por separado; Esc cierra el que esté abierto. Con uno abierto, el
  // juego se detiene; desde uno se pasa al otro
  if (juego.enPapel) return;   // un papel abierto (la nota, la ficha, la última hoja) espera una respuesta
  if ((e.code === 'Tab' || e.code === 'KeyQ') && !e.repeat && juego.estado === 'jugando') { if (cuadernoAbierto) abrirCuaderno(false); abrirPlano(!plano.abierto); return; }
  if (e.code === 'KeyJ' && !e.repeat && juego.estado === 'jugando') { if (plano.abierto) abrirPlano(false); abrirCuaderno(!cuadernoAbierto); return; }
  if (e.code === 'Escape' && plano.abierto) { abrirPlano(false); return; }
  if (e.code === 'Escape' && cuadernoAbierto) { abrirCuaderno(false); return; }
  // el cuaderno abierto: las flechas (o A / D; en el mando, LB / RB o la cruceta) pasan la hoja hacia el lado
  if (cuadernoAbierto && ['ArrowLeft', 'ArrowRight', 'KeyA', 'KeyD', 'PageUp', 'PageDown'].includes(e.code)) {
    historia.pagina(['ArrowLeft', 'KeyA', 'PageUp'].includes(e.code) ? -1 : 1); return;
  }
  if (e.code === 'Enter' && cine?.activa) { cine.saltar(); audio.tecla(); return; }
  if (e.code === 'Enter' && tutorial.activo) { tutorial.terminar(); audio.tecla(); return; }
  if (plano.abierto || cuadernoAbierto || juego.enLlamada || juego.enPapel) return;
  if (e.code === 'KeyF' && juego.estado === 'jugando') {
    // sin batería y sin pilas, no enciende
    if (!jugador.estado.linternaOn && inventario.bateria <= 0 && !inventario.cambiarPilas()) {
      hud.limpiar(); hud.decir('La linterna no enciende.\nBusca pilas en la basura o en los autos (E).', 4);
    } else jugador.estado.linternaOn = !jugador.estado.linternaOn;
    audio.tecla();
  }
  if (e.code === 'KeyE' && juego.estado === 'jugando') accion();
  if (e.code === 'KeyC' && !e.repeat && juego.estado === 'jugando' && inventario.lleva.radio) {
    juego.radioApagada = !juego.radioApagada; audio.tecla();
    hud.limpiar(); hud.decir(juego.radioApagada ? 'Apagas la radio. El silencio pesa.' : 'Enciendes la radio.', 1.8);
  }
});
addEventListener('keyup', (e) => teclas.delete(e.code));
// silencio: la tecla M apaga el sonido, y se calla solo si la pestaña no está a la vista
let silencio = new URLSearchParams(location.search).has('mudo');   // ?mudo=1 para probar sin sonido
function aplicarSilencio() {
  if (silencio || document.hidden || !document.hasFocus()) audio.ctx.suspend(); else if (juego.estado !== 'portada') audio.ctx.resume();
}
addEventListener('keydown', (e) => { if (e.code === 'KeyM') { silencio = !silencio; aplicarSilencio(); } });
document.addEventListener('visibilitychange', aplicarSilencio);
addEventListener('blur', aplicarSilencio);
addEventListener('focus', aplicarSilencio);
addEventListener('pagehide', () => audio.ctx.close());
addEventListener('mousemove', (e) => {
  // con el ratón capturado (clic en la imagen) o arrastrando con el botón apretado
  if (document.pointerLockElement === canvas || (e.buttons & 1)) { entrada.ratonX += e.movementX; entrada.ratonY += e.movementY; }
});
addEventListener('wheel', (e) => { if (juego.estado === 'jugando' && inventario.lleva.radio && !plano.abierto && !cuadernoAbierto) juego.dial = Math.max(0, Math.min(108, juego.dial - Math.sign(e.deltaY) * 0.4)); });
function capturarRaton() { try { const r = canvas.requestPointerLock?.(); r?.catch?.(() => {}); } catch { /* el navegador no lo permite aquí */ } }
canvas.addEventListener('click', () => { if (juego.estado === 'jugando') capturarRaton(); });

function abrirPlano(v) {
  director.pausa(v);
  if (v) document.getElementById('inventario-pausa').innerHTML = inventario.listaPausa();   // lo que llevas
  historia.pausa(v);
  if (!v) hud.recordarObjetivo(4);
  if (!v) document.activeElement?.blur?.();
  plano.abrir(v, jugador.estado, juego.zona);
  plano.mostrarMini(!v && ajustes.minimapa);
  audio.tecla();
  entrada.ratonX = 0; entrada.ratonY = 0;   // que la cámara no salte al cerrarlo
  if (!v) tutorial.planoCerrado();
}

// el cuaderno, aparte del plano (pedido del propietario, 01-12-2026): se abre con J, una página a la vez (historia.js,
// cuaderno.js); mientras está abierto, el juego se detiene
let cuadernoAbierto = false;
function abrirCuaderno(v) {
  if (v === cuadernoAbierto) return;
  cuadernoAbierto = v;
  director.pausa(v);
  if (v) { document.getElementById('libreta-cuerpo').innerHTML = historia.html(); if (document.pointerLockElement) document.exitPointerLock?.(); }
  document.getElementById('libreta').hidden = !v;
  document.body.classList.toggle('leyendo', v);
  historia.pausa(v);
  if (v) historia.abrirPagina();
  plano.mostrarMini(!v && ajustes.minimapa);
  if (!v) { hud.recordarObjetivo(4); document.activeElement?.blur?.(); }
  (audio.papel || audio.tecla)();
  entrada.ratonX = 0; entrada.ratonY = 0;
}

function leerTeclas(dt) {
  const k = (c) => teclas.has(c);
  // Las dos componentes indican hacia dónde caminar en la pantalla al pulsar la dirección.
  entrada.adelante = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0);
  entrada.lado = (k('KeyA') || k('ArrowLeft') ? 1 : 0) - (k('KeyD') || k('ArrowRight') ? 1 : 0);
  entrada.giro = (k('KeyL') ? 1 : 0) - (k('KeyJ') ? 1 : 0);   // girar la cámara sin ratón
  entrada.correr = k('ShiftLeft') || k('ShiftRight');
  entrada.centrar = k('KeyR');
  if (!inventario.lleva.radio) return;
  if (juego.radioApagada) return;
  // cerca de una emisora el dial se mueve despacio, para poder afinar; lejos, rápido
  const cercaDeAlgo = FRECUENCIAS.some((x) => Math.abs(x - juego.dial) < 0.7);
  const vel = cercaDeAlgo ? 3 : 9;
  if (k('KeyZ')) juego.dial = Math.max(0, juego.dial - dt * vel);
  if (k('KeyX')) juego.dial = Math.min(108, juego.dial + dt * vel);
  if (!k('KeyZ') && !k('KeyX')) {
    // al soltar, la aguja se asienta sola: en las anotadas desde más lejos (0,6), en las demás si ya estás cerca (0,35)
    let f;   // la más cercana (31.8, sólo si ya se conoce)
    for (const x of FRECUENCIAS) { if (x === 31.8 && !emisoras.conoce(31.8)) continue; const dd = Math.abs(x - juego.dial); if (dd < (emisoras.conoce(x) ? 0.6 : 0.35) && (f === undefined || dd < Math.abs(f - juego.dial))) f = x; }
    if (f !== undefined) juego.dial += (f - juego.dial) * Math.min(1, dt * 4);
  }
}

// ---- estado del juego
const juego = {
  estado: 'portada', zona: 'ciudad', vueltas: 0, tiempoAfuera: 0, dial: 87.9, modo317: false, halladas: 0, susto: 0,
  captura: 0, pasos: 0, afuera: false, latidoT: 0, porton: false, final: 0, transicion: 0, destino: null, bipT: 0,
};

const director = crearDirector({alPrueba: (id) => historia?.evento('prueba', id), escena, ciudad, camara, audio, hud, leerJuego: () => juego, leerJugador: () => jugador.estado, luces, lluvia, post, interaccion, volverAlBano: () => {
  const b = ciudad.sitios.bano;
  jugador.estado.pos.copy(b.inicio);
  jugador.estado.rumbo = 0; jugador.estado.yawCam = 0;
  jugador.reiniciarSeguimiento();
  entrada.ratonX = entrada.ratonY = 0;
  audio.pulsos3();
}});

const estadoJuego = {
  get tiempoAfuera() { return juego.tiempoAfuera; },
  get modo317() { return juego.modo317; },
  susto(v) { juego.susto = Math.max(juego.susto, v); audio.golpe(v); audio.chirrido(); mando.vibrar(Math.min(0.6, v * 0.5), 140 + v * 200); },
  capturado() {
    mando.vibrar(0.9, 450);
    if (juego.estado !== 'jugando' || (juego.zona === 'ciudad' && mision.fase === 'revela')) return;
    juego.estado = 'captura'; juego.captura = 0;
    plano.marcarCaida(jugador.estado.pos, juego.zona);
    audio.golpe(1.4);
    hud.limpiar();
  },
  hallazgo(texto) {
    juego.halladas++;
    audio.pulsos3();
    hud.limpiar();
    hud.decir(`${texto}\n(${juego.halladas}/3)`, 5);
    if (juego.halladas >= 3) { audio.sirena(); hud.decir('Se oyó un portón al norte.\nEn su letrero hay un canal escrito.', 5); }
  },
  salida() {
    if (juego.estado !== 'jugando') return;
    juego.estado = 'final'; juego.final = 0;
    // si contestó «sí» en el núcleo de R9, la reconstrucción sigue; si calló, deciden las pruebas (como siempre)
    // el final: «sí» → reconstrucción; callar → lo que escribió en la última hoja del cuaderno (cuaderno.js, resolverFinal)
    juego.desenlace = resolverFinal(juego.eleccion, juego.ultimaHoja, director.desenlace(inventario.lleva.foto)); director.final(); audio.golpe(1.0); registro.final(juego.desenlace);
    if (juego.desenlace === 'RECONOCIMIENTO') juego.mensaje = true;   // deja un mensaje: la próxima vez, la voz de 94.3 es la suya
  },
};

// la segunda misión: tu sombra, el sanatorio y el baño (mision.js)
const mision = crearMision({ escena, ciudad, siniestro, sangre, vomito, dano, audio, hud, juego, estadoJuego, jugador, sustos });

// ---- orinar: deja una mancha de verdad en el muro, que con el tiempo toma su forma
const manchas = [];
function lienzoMancha() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  for (let k = 0; k < 9; k++) {
    g.fillStyle = `rgba(${70 + Math.random() * 35},${52 + Math.random() * 25},${12},${0.5 + Math.random() * 0.35})`;
    g.beginPath(); g.ellipse(32 + (Math.random() - 0.5) * 18, 86 + (Math.random() - 0.5) * 26, 8 + Math.random() * 14, 10 + Math.random() * 16, 0, 0, Math.PI * 2); g.fill();
  }
  for (let k = 0; k < 7; k++) { g.fillStyle = 'rgba(60,44,10,0.75)'; g.fillRect(20 + Math.random() * 24, 88, 2, 22 + Math.random() * 22); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter;
  return t;
}
function muroDelante() {
  const p = jugador.estado.pos, fx = Math.sin(jugador.estado.rumbo), fz = Math.cos(jugador.estado.rumbo);
  const caras = juego.zona === 'ciudad' ? [...ciudad.fachadas, { x: ciudad.sitios.bano.centro.x, z: ciudad.sitios.bano.muroSur - 0.1, nx: 0, nz: -1, largo: ciudad.sitios.bano.W }] : [];
  let mejor = null;
  for (const f of caras) {
    const den = fx * f.nx + fz * f.nz;
    if (den > -0.4) continue;
    const t = ((f.x - p.x) * f.nx + (f.z - p.z) * f.nz) / den;
    if (t < 0 || t > 1.7) continue;
    const hx = p.x + fx * t, hz = p.z + fz * t;
    const lateral = f.nz !== 0 ? hx - f.x : hz - f.z;
    if (Math.abs(lateral) > f.largo / 2) continue;
    if (!mejor || t < mejor.t) mejor = { t, hx, hz, f };
  }
  return mejor;
}
function orinar() {
  const m = muroDelante();
  if (!m) return false;
  const tex = lienzoMancha();
  const mat = new THREE.MeshLambertMaterial({ map: tex, transparent: true, depthWrite: false, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.45 });
  const lamina = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.0), mat);
  lamina.position.set(m.hx + m.f.nx * (0.04 + manchas.length * 0.001), 0.95, m.hz + m.f.nz * (0.04 + manchas.length * 0.001));
  lamina.rotation.y = Math.atan2(m.f.nx, m.f.nz);
  escena.add(lamina);
  manchas.push({ plano: lamina, mat, edad: 0, forma: false });
  mision.orino(manchas[manchas.length - 1]);
  if (manchas.length > 12) { const v = manchas.shift(); escena.remove(v.plano); }
  audio.chorro();
  return true;
}

function accion() {
  tutorial.accion();
  if (interaccion.usar()) return;   // lo que está cerca y delante (examinar.js)
  if (juego.zona === 'ciudad' && orinar()) {
    hud.decir(juego.vueltas === 0 ? 'Llevo años meando en este muro.\nEl muro se acuerda de mí.' : 'El muro ya sabe mi nombre.', 3.5);
  } else if (juego.zona === 'fiesta') {
    hud.decir('Nadie tiene cara.\nBailo igual.', 3);
  }
}

registrarCosas({ interaccion, ciudad, siniestro, detalles, fiesta, plano, pistas, audio, juego, estadoJuego, orinar, inventario, puerta, avisar: (n, d) => historia?.evento(n, d), siguiente: () => historia?.siguiente() });
lugares.registrar(interaccion, { audio, siniestro, inventario });

// bajar al metro / subir a la calle: fundido a negro y aparecer al otro lado
function irA(zona, lado) {
  if (juego.estado !== 'jugando') return;
  juego.estado = 'transicion'; juego.transicion = 0; audio.golpe(0.4);
  juego.destino = () => {
    const desde = juego.zona;
    const bc = ciudad.sitios.bocaCerro;
    const l = (zona === 'ciudad' ? { ...metro.llegadas.ciudad, ...interiores.llegadas.ciudad, cerro: { x: bc.x - 2.2, z: bc.z, rumbo: -Math.PI / 2 } }
      : zona === 'metro' ? metro.llegadas.metro : zona === 'cerro' ? cerro.llegadas.cerro
        : zona === 'sanatorio' ? sanatorio.llegadas.sanatorio : zona === 'r9' ? r9.llegadas.r9
          : zona === 'fiesta' ? { pasillo: { x: ORIGEN.x, z: fiesta.zona.zNorte - 1.5, rumbo: Math.PI } } : interiores.llegadas[zona])[lado];
    if (interiores.tiene(desde)) interiores.salir(desde);
    if (desde === 'sanatorio') sanatorio.salir();
    if (zona === 'cerro' || zona === 'sanatorio') sanatorio.precargar();   // la que gatea se baja recién aquí (antes, al abrir el juego)
    if (zona === 'sanatorio') sanatorio.entrar();
    ponerZona(zona);
    if (zona === 'metro') metro.reiniciar();
    if (interiores.tiene(zona)) interiores.entrar(zona);
    const nb = NIEBLAS[zona];
    escena.fog.color.copy(nb.color); escena.background.copy(nb.color); escena.fog.density = nb.densidad;
    jugador.estado.pos.set(l.x, (l.y ?? 0) + 0.15, l.z); jugador.estado.rumbo = l.rumbo; jugador.estado.yawCam = l.rumbo; jugador.estado.vy = 0;
    hud.limpiar();
    const TEXTOS = {
      metro: 'Estación 317.\nHuele a fierro y a orina.',
      depto: 'Tu departamento.\nHuele a encierro y a algo dulce.',
      radio: 'Radio 31.7.\nEl letrero «AL AIRE» está encendido. No hay nadie.',
      cine: 'Cine Rex.\nLa película ya empezó. Siempre ya empezó.',
      'cerro:abajo': 'El cerro. 137 peldaños hasta el sanatorio.\nAlguien baja. No: alguien sube.',
      'cerro:patio': 'El patio del sanatorio.\nAbajo, la ciudad parece una sola pieza iluminada.',
      sanatorio: 'Sanatorio de la Pendiente.\nHuele a cloro y a algo que se pudre debajo.',
      r9: 'La fábrica R9 por dentro.\nHuele a goma quemada. Y a pan recién hecho.',
      'fiesta:pasillo': 'Los pasillos otra vez.\nAlgo respira detrás de ti. Corre.',
      'ciudad:cerro': 'Volviste a la ciudad.\nEl sanatorio te mira por encima del muro.',
    };
    hud.decir(TEXTOS[`${zona}:${lado}`] || TEXTOS[zona] || (lado === 'norte' ? 'Saliste al otro lado del canal.\nLa capilla. El portón está al norte.'
      : lado === 'sur' ? 'Volviste a la plaza.' : 'Volviste a la calle.'), 3.5);
  };
}
metro.registrar(interaccion, irA);
interiores.registrar(interaccion, { audio, siniestro, plano, pistas, hud, estadoJuego, irA });
cerro.registrar(interaccion, { irA, hud });
sanatorio.registrar(interaccion, { irA, inventario, director, juego, sustos, audio, estadoJuego, mision: { evento: (n) => mision.evento(n) }, sabeNumero: () => historia?.permite('ficha') ?? true, verFicha: (v) => historia?.verFicha(v), torcer: (id, t) => historia?.torcer(id, t),
  queSigue: () => historia?.cuaderno.actual()?.texto || 'lo que sigue en la lista' });
manzanas.registrar(interaccion);
for (const [k, nota] of [['juegos', 'juegos'], ['obra', 'obra gruesa'], ['autos', 'autos quemados']]) if (ciudad.sitios.cercadas[k]) plano.agregarLugar({ zona: 'ciudad', pos: ciudad.sitios.cercadas[k], nota });
barrio.registrar(interaccion, { irA, audio, jugador: () => jugador.estado.pos });

// ---- qué hacer ahora: el objetivo de arriba y hacia dónde apunta el minimapa
// si el destino queda al otro lado del canal y estás al sur, primero el puente
function porElPuente(pj, destino) {
  const c = ciudad.sitios.canal;
  return pj.z > c.z1 - 0.2 && destino.z < c.z0 ? { x: c.puente.x, z: (c.z0 + c.z1) / 2 } : destino;
}
function objetivoActual(pj, enBano) {
  if (!inventario.lleva.radio) return ['Recoge la radio en la repisa del baño (E).', ciudad.sitios.bano.radio.position];
  const fono = juego.zona === 'ciudad' && telefonos.sonando();
  if (fono) return [fono.dentro ? 'El teléfono suena. Levanta el auricular.' : 'Suena un teléfono en la cabina de la luz prendida. Hay que entrar para contestar.', fono.pos];
  if (juego.zona === 'metro') { const om = metro.objetivo(pj); return /^(¡|Quédate)/.test(om[0]) ? om : historia.objetivoMetro() || om; }
  if (juego.zona === 'cerro') return cerro.objetivo(pj, mision.paso >= 3);
  if (juego.zona === 'sanatorio') return sanatorio.objetivo(pj);
  if (juego.zona === 'r9') return r9.objetivo(pj);
  if (interiores.tiene(juego.zona)) return historia.objetivoInterior?.(juego.zona) || interiores.objetivo(juego.zona);
  if (juego.zona === 'fiesta') return ['Cruza la pista hasta la puerta del norte, donde baila tu doble.', { x: ORIGEN.x, z: fiesta.zona.zNorte }];
  if (juego.zona === 'pasillos') return ['Corre por el pasillo hasta la luz del fondo. No te detengas.', { x: ORIGEN.x, z: fiesta.zona.zFin }];
  if (juego.porton) {
    const d = porElPuente(pj, ciudad.sitios.porton.position);
    return [d === ciudad.sitios.porton.position ? 'El portón R9 se abrió: ve al norte (la marca roja del minimapa).'
      : 'El portón R9 se abrió. Está al otro lado del canal: cruza por el puente (la flecha te lleva).', d];
  }
  if (enBano && !juego.afuera && mision.paso !== 3) return ['Sal del baño: la puerta está a tu espalda.', ciudad.sitios.bano.puerta];
  // lo que sigue en la lista del cuaderno (historia.js); si es la sombra de cerca, el baño o el portón, lo dicen mision.js y lo de abajo
  const oh = historia.objetivo(pj);
  if (oh) return oh;
  if (juego.halladas >= 3) return ['Ve al portón R9, al norte (cruza el canal por el puente), y sintoniza el canal escrito en su letrero.', porElPuente(pj, ciudad.sitios.porton.position)];
  const om = mision.objetivo(pj, enBano);
  if (om) return om;
  const x = pistas.masCercana(pj);
  if (!x) return ['Ve al portón R9, al norte, cruzando el canal por el puente.', porElPuente(pj, ciudad.sitios.porton.position)];
  if (x.d < 9) return [`Ahí está tu sombra, en el muro. Pulsa E. (${juego.halladas}/3)`, x.f.pos];
  return [`Ve a la columna de luz roja: ahí está tu sombra, el primer recuerdo. (${juego.halladas}/3)`, x.f.pos];
}
// la emisora de números: hacia dónde queda la mancha más cercana, desde donde estás
function numeros() {
  if (juego.zona === 'metro') return ['Cero tres cero uno. Cero tres cero dos. Carga.', 'Cero tres uno seis. Cero tres uno siete. Destino: sanatorio.'];
  if (juego.zona !== 'ciudad') return ['Norte. Norte.', 'No vuelvas.'];
  const h = historia?.numeros(jugador.estado.pos);   // el rumbo a lo que sigue en la lista
  if (h) return h;
  const x = pistas.masCercana(jugador.estado.pos);
  if (!x) return ['Norte. El portón.', 'Repito: norte.'];
  const d = pistas.desde(jugador.estado.pos, x.f.pos);
  const R = d.rumbo[0].toUpperCase() + d.rumbo.slice(1);
  return [`${R}. ${R}. ${d.cuadras[0].toUpperCase() + d.cuadras.slice(1)}.`, `La mancha más cercana: ${d.rumbo}, ${d.cuadras}.`];
}

// ---- zonas
function ponerZona(zona) {
  juego.zona = zona;
  const enCiudad = zona === 'ciudad';
  const enCerro = zona === 'cerro';   // al aire libre, como la ciudad
  lluvia.visible = enCiudad || enCerro;
  ratas.malla.visible = enCiudad;
  r9.grupo.visible = zona === 'r9';
  luzDeCalle.visible = enCiudad;
  luces.forEach((l) => { l.intensity = enCiudad ? l.intensity : 0; });
  hemi.intensity = enCiudad ? 1.4 : enCerro ? 0.8 : zona === 'r9' ? 1.0 : 0.35;
  ambiente.intensity = enCiudad ? 0.8 : enCerro ? 0.5 : zona === 'sanatorio' ? 0.45 : zona === 'r9' ? 0.8 : 0.35;
  jugador.estado.techo = enCiudad || enCerro ? Infinity : zona === 'metro' ? 3.7 : zona === 'sanatorio' ? 3.6
    : INTERIORES[zona] ? INTERIORES[zona].techo : 5.6;
  audio.lechoCiudad(enCiudad ? 1 : enCerro ? 0.6 : 0.2);
}

function entrarFiesta() {
  ponerZona('fiesta');
  fiesta.reiniciar();
  jugador.estado.pos.copy(fiesta.zona.entrada);
  jugador.estado.rumbo = Math.PI; jugador.estado.yawCam = Math.PI; jugador.estado.pitchCam = 0.15;
  jugador.reiniciarSeguimiento();
  escena.fog.color.copy(NIEBLAS.fiesta.color); escena.background.copy(NIEBLAS.fiesta.color); escena.fog.density = NIEBLAS.fiesta.densidad;
  hud.limpiar();
  hud.decir('La fiesta seguía.\nNadie tenía cara.', 4);
}

function despertar() {
  const b = ciudad.sitios.bano;
  ponerZona('ciudad');
  fiesta.reiniciar();
  escena.fog.color.copy(NIEBLAS.ciudad.color); escena.background.copy(NIEBLAS.ciudad.color);
  jugador.estado.pos.copy(b.inicio);
  jugador.estado.rumbo = 0; jugador.estado.yawCam = 0; jugador.estado.pitchCam = 0.12;
  jugador.reiniciarSeguimiento();
  entrada.ratonX = 0; entrada.ratonY = 0;
  jugador.estado.linternaOn = false;
  inventario.nuevaVuelta();   // la linterna amanece llena
  rarezas.reiniciar(juego.vueltas);
  metro.reiniciar();
  telefonos.reiniciar();
  calles.reiniciar();
  cerro.reiniciar(); sanatorio.reiniciar(); barrio.reiniciar(); sustos.limpiar();
  juego.r9Hecho = false; juego.eleccion = null; juego.ultimaHoja = null; r9.reiniciar();
  juego.tiempoAfuera = 0; juego.afuera = false; juego.modo317 = false; juego.dial = 101.7; juego.halladas = 0; juego.porton = false; juego.portonEspera = 0; juego.pistaPorton = 0; juego.avisoApagada = false; juego.radioApagada = false;
  if (juego.motivo === 'final') { juego.portonAutorizado = false; juego.fotoEntregada = false; }
  ciudad.sitios.porton.position.y = 3;
  for (const f of siniestro.frecuencias) f.hallada = false;
  siniestro.reiniciar(juego.vueltas);
  mision.reiniciar(juego.motivo);
  historia?.reiniciar(juego.motivo); juego.avisoLista = null;
  // si te atraparon con los tres recuerdos, el portón sigue abierto (antes quedaba cerrado para siempre)
  if (juego.halladas >= 3 && juego.portonAutorizado) juego.porton = true;   // si ya te dejaron pasar, sigue abierto
  manzanas.reiniciar(); vomito.limpiar(); escenas.reiniciar(); casasPareadas.barajar(juego.vueltas);
  if (juego.motivo !== 'captura') alguien.reiniciar();
  if (juego.motivo === 'captura') registro.muerte();
  const motivoDesp = juego.motivo;
  conciencia.despertar(juego.motivo); juego.motivo = null;
  comienzo?.alDespertar(motivoDesp); ecos?.reiniciar();
  // una puerta que estaba cerrada aparece abierta (desde la tercera vuelta, si nadie la abrió): nadie tenía la llave
  if ((juego.vueltas || 0) >= 2 && !puerta.estado.abierta) { puerta.abrir(); puerta.estado.sola = true; }
  // el baño se pudre con cada vuelta
  b.luz.color.setHex([0xdfe8ff, 0xffb27a, 0xff6a5a, 0x9cff9c][Math.min(3, juego.vueltas)]);
  hud.limpiar();
  if (juego.vueltas > 0) hud.decir('03:17.', 2.5);   // la vuelta se cuenta en la pared (rayas), no en un letrero
  audio.pulsos3();
  juego.estado = 'jugando';
  if (plano.abierto) abrirPlano(false);
  if (cuadernoAbierto) abrirCuaderno(false);
  tutorial.terminar();
  director.reiniciar(juego.vueltas);
}

document.getElementById('empezar').addEventListener('click', () => {
  audio.ctx.resume();
  audio.iniciar();
  aplicarSilencio();
  document.getElementById('portada').hidden = true;
  hud.mostrar(true);
  despertar();
  tutorialVisto = true; tutorial.empezar(); comienzo.despertarInicial();
  // El teclado basta para jugar. El ratón sólo se captura si se pulsa la imagen.
});

// ---- bucle
const reloj = new THREE.Clock();
let tiempoJuego = 0;
function cuadro() {
  requestAnimationFrame(cuadro);
  const dt = Math.min(0.05, reloj.getDelta());
  mando.actualizar(dt);
  tiempoJuego += dt;
  if (!plano.abierto && !cuadernoAbierto && !juego.enLlamada && !juego.enPapel) actualizarTodo(dt, tiempoJuego);   // con el plano, el cuaderno o una llamada, todo se detiene
  dibujar(escena, camara, tiempoJuego);
}

function colisionesActuales() {
  return juego.zona === 'ciudad' ? ciudad.colisiones : juego.zona === 'metro' ? metro.col
    : juego.zona === 'cerro' ? cerro.col : juego.zona === 'sanatorio' ? sanatorio.col : juego.zona === 'r9' ? r9.col
      : interiores.tiene(juego.zona) ? interiores.col[juego.zona] : fiesta.zona.col;
}

function actualizarTodo(dt, t) {
  llolleo.actualizar(dt,t,juego,jugador.estado.pos,audio);
  audio.lechosLlolleo?.(jugador.estado.pos, juego.zona === 'ciudad' && juego.estado === 'jugando');
  if (juego.estado === 'jugando' || juego.estado === 'portada') {
    const enCine = !!cine?.activa;
    if (juego.estado === 'jugando' && !enCine) leerTeclas(dt);
    jugador.actualizar(dt, juego.estado === 'jugando' && !enCine ? entrada : { adelante: 0, lado: 0, giro: enCine ? 0 : 0.12, correr: false, ratonX: 0, ratonY: 0 },
      colisionesActuales(), camara, t);
  }
  const pj = jugador.estado.pos;
  const b = ciudad.sitios.bano;
  const enBano = juego.zona === 'ciudad' && Math.abs(pj.x - b.centro.x) < b.W / 2 && Math.abs(pj.z - b.centro.z) < b.D / 2;
  if (!enBano && juego.estado === 'jugando' && juego.zona === 'ciudad') { juego.afuera = true; juego.tiempoAfuera += dt; }

  const tieneRadio = inventario.lleva.radio;
  if (tieneRadio && !tutorialVisto && juego.estado === 'jugando') {
    tutorialVisto = true; tutorial.empezar();
  }
  if (tieneRadio && juego.zona === 'ciudad' && juego.estado === 'jugando') {
    const cerca = pistas.masCercana(pj);
    if (cerca && cerca.d < 9 && !cerca.f.propia && Math.abs(juego.dial - 31.7) > 0.05) {
      if (!juego.autoSintonia) { juego.autoSintonia = true; hud.limpiar(); hud.decir('La radio se sintoniza sola: 31.7.\nLa mancha te está llamando.', 3.5); }
      juego.dial += (31.7 - juego.dial) * Math.min(1, dt * 2.5);
      if (Math.abs(juego.dial - 31.7) < 0.3) juego.dial = 31.7;
    }
  }
  juego.modo317 = tieneRadio && Math.abs(juego.dial - 31.7) < 0.6;
  let peligro = 0, nieblaExtra = 0;
  const beat = ((t * 126) / 60) % 1;
  const ctxZonas = { estadoJuego, sustos, hud, siniestro };
  if (juego.zona === 'ciudad') {
    // La sombra espera mientras miras (pedido del propietario, 01-12): quieto cerca de lo que hay que mirar (el objetivo,
    // una hoja de 0316, la vitrina con su televidente) o en una cinemática, no te alcanza. Si sigues quieto cuando la
    // escena termina (leyendo lo que pasó, con el objetivo ya en otra parte), sigue esperando. Al moverte, vuelve.
    juego.quietoT = jugador.estado.velocidad > 0 ? 0 : (juego.quietoT || 0) + dt;
    const dObj = juego.destinoObj ? Math.hypot(juego.destinoObj.x - pj.x, juego.destinoObj.z - pj.z) : Infinity;
    const hoja = historia.hojaCercana(pj);
    const enEscena = dObj < 12 || (hoja && hoja.d < 10) || siniestro.televidente.escena(pj) || !!juego.escenaPropia;   // escenaPropia: historia.quieto
    juego.treguaQuieto = juego.quietoT > 0.4 && (enEscena || !!juego.treguaQuieto);
    siniestro.sombra.tregua = !!cine?.activa || juego.treguaQuieto;
    if (siniestro.sombra.tregua && siniestro.sombra.activa && !juego.avisoTregua && siniestro.sombra.m.position.distanceTo(pj) < 16) {
      juego.avisoTregua = true; hud.decir('La sombra se detiene a mirarte mientras miras.\nCuando te muevas, vuelve.', 3.5);
    }
    peligro = siniestro.actualizar(dt, t, jugador.estado, camara, estadoJuego).peligro || 0;
    siniestro.televidente.actualizar(dt, t, jugador.estado, { dial: juego.dial, radioApagada: !!juego.radioApagada, hud, audio });
    juego.teleBloqueada = siniestro.televidente.bloquea();
    ratas.actualizar(dt, jugador.estado, camara, ciudad.colisiones, jugador.estado.linternaOn, t);
    detalles.actualizar(dt, t, camara);
    puerta.actualizar(dt);
    rarezas.actualizar(dt, t, jugador.estado);
    canal.actualizar(dt, t, jugador.estado);
    lugares.actualizar(dt, t, jugador.estado, camara, audio);
    interiores.actualizarCiudad(t);
    if (juego.estado === 'jugando') telefonos.actualizar(dt, t, jugador.estado);
    calles.actualizar(dt, t, jugador.estado);
    const tranquilo = juego.estado !== 'jugando' || enBano || !juego.afuera || tutorial.activo;
    peligro = Math.max(peligro, barrio.actualizar(dt, t, jugador.estado, camara, audio, { ...ctxZonas, tranquilo }).peligro);
    peligro = Math.max(peligro, manzanas.actualizar(dt, t, jugador.estado, camara, audio, ctxZonas).peligro);
    // faroles: las 6 luces van a los faroles más cercanos; algunos fallan
    const cerca = ciudad.faroles.map((f) => [f, f.pos.distanceToSquared(pj)]).sort((a, c) => a[1] - c[1]).slice(0, 6);
    cerca.forEach(([f], i) => {
      const l = luces[i];
      l.position.copy(f.pos);
      const parpadeo = f.apagadoHasta ? 0 : f.falla ? (Math.sin(t * 13 + f.fase) > 0.2 || Math.random() < 0.05 ? 0.1 : 1) : 1;   // ecos.js apaga uno si te quedas quieto
      l.intensity = 22 * parpadeo;
      ciudad.colorFarol(f, parpadeo > 0.5 ? 0xffb566 : 0x2a1a0a);
    });
    b.luz.intensity = Math.random() < 0.04 ? 0.5 : 5;
    // el techno de la fiesta se oye apagado cerca del portón abierto
    const dP = juego.porton ? pj.distanceTo(ciudad.sitios.porton.position) : 99;
    audio.setFiesta(Math.max(0, 1 - dP / 30) * 0.5, 200);
  } else if (juego.zona === 'metro') {
    peligro = metro.actualizar(dt, t, jugador.estado, estadoJuego, audio).peligro;
    audio.setFiesta(0, 200);
  } else if (interiores.tiene(juego.zona)) {
    peligro = interiores.actualizar(juego.zona, dt, t, jugador.estado, camara, audio).peligro;
    audio.setFiesta(0, 200);
  } else if (juego.zona === 'cerro') {
    const c = cerro.actualizar(dt, t, jugador.estado, camara, audio, ctxZonas);
    peligro = c.peligro; nieblaExtra = c.niebla || 0;
    audio.setFiesta(0, 200);
  } else if (juego.zona === 'r9') {
    peligro = r9.actualizar(dt, t, jugador.estado, { conciencia, hud, voces, foto: inventario.lleva.foto, radioApagada: !!juego.radioApagada, dial: juego.dial, conoce318: emisoras.conoce(31.8) }).peligro;
    audio.setFiesta(0.12, 260);   // la música de la fiesta, apagada, a través de los muros
  } else if (juego.zona === 'sanatorio') {
    const cs = sanatorio.actualizar(dt, t, jugador.estado, camara, audio, ctxZonas);
    peligro = cs.peligro;
    hemi.intensity = 0.35 * (0.3 + 0.7 * cs.luz); ambiente.intensity = 0.45 * (0.3 + 0.7 * cs.luz);   // en los cortes queda una penumbra que se lee
    const k = sanatorio.piso(pj);
    if (k !== juego.pisoSanatorio) { if (juego.pisoSanatorio !== undefined && juego.estado === 'jugando') { hud.limpiar(); hud.decir(sanatorio.NOMBRES[k], 2.2); } juego.pisoSanatorio = k; }
    audio.setFiesta(0, 200);
  } else {
    const f = fiesta.actualizar(dt, t, jugador.estado, camara, estadoJuego, beat);
    peligro = f.peligro;
    // antes de los pasillos, la fábrica por dentro (una vez por vuelta; quien llega ya corriendo desde más allá no entra)
    if (f.enPasillo && !juego.r9Hecho && juego.estado === 'jugando' && pj.z > fiesta.zona.zNorte - 3) { juego.r9Hecho = true; irA('r9', 'entrada'); }
    if (f.enPasillo && juego.zona !== 'pasillos') { juego.zona = 'pasillos'; hud.limpiar(); hud.decir('Los pasillos respiran.\nCorre.', 3); }
    jugador.estado.techo = f.enPasillo ? 2.85 : 5.6;
    audio.setFiesta(f.enDisco ? 0.55 : 0.28, f.enDisco ? 2600 : 380);
  }
  bichos.actualizar(dt, t, jugador.estado, juego.zona, enBano);
  sangre.actualizar(t);
  vomito.actualizar(dt);
  mision.actualizar(dt, t, camara, tieneRadio);
  const latido = 0.22 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 4) * 0.25;
  faros.forEach((m) => { m.visible = false; m.material.opacity = latido; });   // la marca del objetivo (ponerMarca) ya lleva a la sombra
  faroPorton.visible = juego.zona === 'ciudad' && juego.porton; faroPorton.material.opacity = latido;   // arañas, cucarachas, polillas (sólo en la ciudad)
  // manchas al orinar: a los 10 segundos toman la forma de un hombre
  for (const m of manchas) {
    m.edad += dt;
    if (!m.forma && m.edad > 10) { m.forma = true; m.mat.map = textura('m_hombre'); m.mat.emissiveMap = m.mat.map; m.mat.emissiveIntensity = 0.3; m.mat.needsUpdate = true; }
  }

  const cercaDe317 = Math.max(0, 1 - Math.abs(juego.dial - 31.7) / 6);
  const emisora = emisoras.actualizar(dt, tieneRadio ? (juego.radioApagada ? null : juego.dial) : -1, { numeros, vueltas: juego.vueltas, pasos: juego.pasos, halladas: juego.halladas, zona: juego.zona, registrar: director.registrarCanal,
    capitulo: conciencia.capitulo(), muertes: juego.muertes || 0, eco: conciencia.ultimo, mensaje: !!juego.mensaje,
    pj, enBano, paso: mision.paso, sombra: siniestro.sombra, historial: conciencia.historial, lugares: LUGARES_RADIO, permiteSombra: historia.permite('sombra'), hoja: historia.hojaCercana(pj), trenPasa: !!metro.depurar.tren.corre, especial: historia.radioLugar(pj) });
  historia.actualizar(dt, emisora, pj, camara);   // tacha lo cumplido en el cuaderno y anota lo que se oye limpio
  registro.tick(dt, { capitulo: conciencia.capitulo(), objetivo: document.getElementById('obj-texto')?.textContent, emisora: emisora?.f,
    zona: juego.zona, evidencias: [...director.estado().pruebas, ...alguien.depurar.halladas.keys()] });
  let senal = null;
  if (juego.zona === 'ciudad' && juego.modo317 && juego.halladas < 3) {
    const x = pistas.masCercana(pj);
    if (x) {
      senal = Math.max(0.05, 1 - x.d / 45);
      juego.bipT -= dt;
      if (juego.bipT <= 0) { audio.bip(senal); juego.bipT = 1.3 - senal * 1.12; }
    }
  }
  // 77.3: el rastreo de las hojas del anterior (barras y pitidos, más fuertes cerca)
  if (senal == null && emisora?.f === 77.3 && juego.zona === 'ciudad') {
    const h = historia.hojaCercana(pj);
    if (h && h.d < 45) { senal = Math.max(0.05, 1 - h.d / 45); juego.bipT -= dt; if (juego.bipT <= 0) { audio.bip(senal); juego.bipT = 1.3 - senal * 1.12; } }
  }
  hud.senalNivel(senal);
  // la linterna se gasta (y parpadea cuando le queda poco)
  const luz = inventario.actualizar(dt, jugador.estado.linternaOn && juego.estado === 'jugando');
  if (jugador.estado.linternaOn) {
    if (inventario.bateria <= 0) jugador.estado.linternaOn = false;
    else jugador.estado.linterna.intensity = 45 * Math.max(0.03, luz);
  }
  const [objTexto, destino] = objetivoActual(pj, enBano);
  juego.destinoObj = destino;   // la tregua de la sombra lo usa en el cuadro siguiente
  ponerMarca(destino, pj, t);
  hud.objetivo(objTexto);
  if (tieneRadio) audio.radio((emisora ? 0.4 : 1) * (0.016 + peligro * 0.32 + (1 - cercaDe317) * 0.016 + (juego.modo317 ? 0.035 : 0)),
    juego.modo317 ? 0.4 + 0.6 * (senal ?? 0.4) : cercaDe317 * 0.25, juego.dial);
  else audio.radio(0, 0, juego.dial);
  if (!comienzo?.enIntro) audio.bano(enBano ? 1 : 0);
  comienzo?.actualizar(dt, enBano);
  ecos?.actualizar(dt, t, { peligro });
  guia?.actualizar(dt, peligro);   // si pasas un rato sin avanzar: el objetivo vuelve y luego una pista
  // la primera llegada al cerro y a la fiesta, con un plano que muestra el lugar (una vez por partida)
  if (juego.estado === 'jugando' && !cine?.activa && !primerasVisitas.has(juego.zona)) {
    if (juego.zona === 'cerro') { primerasVisitas.add('cerro'); cine.alejarse('llegada-cerro', 6.5, 9, 6, 40); }
    else if (juego.zona === 'fiesta') {
      primerasVisitas.add('fiesta');
      const z = fiesta.zona, x = z.entrada.x;
      cine.travelling('llegada-fiesta', 7, new THREE.Vector3(x, 2.8, z.entrada.z - 1), new THREE.Vector3(x + 1.2, 2.0, z.zNorte + 9),
        (u, v) => v.set(x, 1.4 + 0.3 * (1 - u), z.zNorte + 2.2));   // entre los que bailan, hasta el doble junto a la puerta norte
    }
  }
  if (peligro > 0.35) {
    juego.latidoT -= dt;
    if (juego.latidoT <= 0) { audio.latido(peligro); juego.latidoT = 1.1 - peligro * 0.75; }
  }
  if (jugador.estado.pasos !== juego.pasos) { juego.pasos = jugador.estado.pasos; audio.paso(jugador.estado.corriendo); }

  // La señal despeja un poco la niebla y conserva el color del hormigón.
  const nz = NIEBLAS[juego.zona];
  const objetivoNiebla = nieblaExtra + (juego.modo317 ? nz.densidad * 0.84 : nz.densidad + (juego.zona === 'ciudad' ? Math.min(0.02, juego.vueltas * 0.006) : 0));
  escena.fog.density += (objetivoNiebla - escena.fog.density) * Math.min(1, dt * 2);
  // la paleta de la zona: niebla, cielo, luces y el tono de la pantalla; la anomalía violeta sólo cuando la historia la pide
  // violeta: la frecuencia y lo sobrenatural · rojo: la amenaza · psicodelia: los momentos de máxima intensidad
  const enCaza = juego.zona === 'sanatorio' && sanatorio.depurar.s.caza !== 'dormida';
  const pal = paletas.actualizar(dt, juego.zona, pj, {
    anomalia: (juego.modo317 ? 0.42 : 0) + juego.halladas * 0.03 + mision.anomalia + juego.susto * 0.15,
    amenaza: Math.max(enCaza ? 0.5 : 0, peligro * 0.45, juego.estado === 'captura' ? 0.55 : 0),
    psico: (mision.fase === 'revela' ? 0.45 : 0) + (juego.estado === 'final' ? 0.6 : 0),
  });
  const propia = juego.zona === 'ciudad' || juego.zona === 'cerro' || juego.zona === 'sanatorio' || juego.zona === 'r9';
  escena.fog.color.lerp(propia ? pal.horizonte : nz.color, Math.min(1, dt * 3)); escena.background.copy(escena.fog.color);
  hemi.color.copy(pal.cielo); hemi.groundColor.copy(pal.suelo); ambiente.color.copy(pal.ambiente); luzDeCalle.color.copy(pal.calle);
  luces.forEach((l) => l.color.copy(pal.calle));   // los faroles, del acento de la zona (sodio, rosado, químico…)
  lluvia.material.color.copy(pal.luz).lerp(pal.horizonte, 0.35);
  cielo.actualizar(camara, pal, t, juego.zona === 'ciudad' || juego.zona === 'cerro');
  costura.actualizar(pal, juego.zona);
  escenas.actualizar(dt, t);
  conciencia.actualizar(dt, t, peligro);
  alguien.actualizar(dt, t, camara);
  if (juego.zona === 'ciudad') casasPareadas.actualizar(dt, pj, camara);
  post.uSombra.value.copy(pal.sombra); post.uLuz.value.copy(pal.luz);
  post.uMezcla.value = pal.mezcla; post.uSat.value = pal.saturacion; post.uContraste.value = pal.contraste;
  post.uOnda.value = (Math.max(0, pal.anomalia - 0.18) * 4 + pal.psico * 1.5) * ajustes.distorsion;
  post.uPsico.value = pal.psico * ajustes.distorsion;

  post.uCroma.value = juego.susto * 1.6;
  post.uRasgado.value = juego.susto * 0.035;
  post.uDestello.value = juego.susto > 0.85 ? 0.6 : 0;

  juego.susto = Math.max(0, juego.susto - dt * 1.6);

  // lluvia sigue a la cámara
  if (lluvia.visible) {
    const pos = gotas.attributes.position;
    const caida = juego.modo317 ? -8 : 19;   // en 31.7 la lluvia sube
    for (let i = 0; i < NG; i++) { let y = pos.getY(2 * i) - dt * caida; if (y < 0) y += 12; if (y > 12) y -= 12; pos.setY(2 * i, y); pos.setY(2 * i + 1, y + LARGO_GOTA); }
    pos.needsUpdate = true;
    lluvia.position.set(camara.position.x, Math.max(0, camara.position.y - 6), camara.position.z);
  }

  director.actualizar(dt, t, {enBano, tieneRadio, tutorial: tutorial.activo, peligro});
  cine?.actualizar(dt);            // las cinemáticas encuadran después del jugador
  sustos.actualizar(dt, camara);   // el temblor va después de mover la cámara

  // el portón: con los tres recuerdos, se abre al sintonizar 13.9 frente a él. Nunca se abre solo: si pasas un rato
  // frente al portón sin lograrlo, las pistas se van haciendo más claras (cada una, una vez por vuelta)
  if (juego.halladas >= 3 && !juego.porton && juego.estado === 'jugando' && juego.zona === 'ciudad') {
    const dP13 = pj.distanceTo(ciudad.sitios.porton.position);
    const radio13 = emisora?.f === 13.9 && emisora.claridad > 0.6 && dP13 < 24;
    const listo = historia.permite('porton');   // con la lista del cuaderno completa
    if (radio13 && !listo) {
      if (juego.avisoLista !== historia.actual()) { juego.avisoLista = historia.actual(); hud.limpiar(); hud.decir('En 13.9, una voz amable: «Sujeto cero tres uno siete. Su lista no está completa.\nLo esperamos cuando termine».', 5); }
    } else if (radio13) {
      juego.porton = true; juego.portonAutorizado = true; audio.sirena(); hud.limpiar();
      hud.decir('En 13.9, una voz amable: «Sujeto cero tres uno siete. Acceso autorizado. Bienvenido otra vez».\nEl portón se levanta.', 5);
    } else if (dP13 < 30 && listo) {
      juego.portonEspera = (juego.portonEspera || 0) + dt;
      const n = juego.pistaPorton || 0, t = juego.portonEspera;
      if (juego.radioApagada && t > 8 && !juego.avisoApagada) { juego.avisoApagada = true; conciencia.pensar('La radio está apagada. Así no me van a oír.\n(C, o LB + RB: encenderla)', { id: 'porton:apagada', ya: true }); }
      if (n < 1 && t > 20) { juego.pistaPorton = 1; conciencia.pensar('El letrero del portón tiene un número escrito.\nNo es una dirección. Es un canal.', { id: 'porton:1', ya: true }); }
      else if (n < 2 && t > 45) { juego.pistaPorton = 2; hud.limpiar(); hud.decir('La radio, sola, en 94.3: «El número del letrero. Trece nueve. Ellos escuchan ahí».', 6); emisoras.anotar(13.9, 'pista'); }
      else if (n < 3 && t > 75) { juego.pistaPorton = 3; conciencia.pensar('Trece punto nueve. Hay una marca roja nueva en el dial.\nTengo que dejar la aguja justo encima.', { id: 'porton:3', ya: true }); }
      else if (n < 4 && t > 110) { juego.pistaPorton = 4; hud.limpiar(); hud.decir('Sintoniza 13.9 frente al portón: baja el dial con Z (o LB en el mando) hasta la marca roja de 13.9.', 8); }
    }
  }
  const velo = document.getElementById('velo');
  if (juego.porton && juego.estado === 'jugando' && juego.zona === 'ciudad') {
    const p = ciudad.sitios.porton;
    p.position.y = Math.min(9, p.position.y + dt * 0.8);
    if (Math.abs(pj.x - p.position.x) < 2.5 && pj.z < p.position.z + 3) { juego.estado = 'transicion'; juego.transicion = 0; audio.golpe(1.0); }
  }
  if (juego.estado === 'transicion') {
    juego.transicion += dt;
    velo.style.opacity = '1';
    if (juego.transicion > 1.2) { (juego.destino || entrarFiesta)(); juego.destino = null; velo.style.opacity = '0'; juego.estado = 'jugando'; }
  }

  // captura (la sombra o la garganta) → rojo → negro → el baño
  if (juego.estado === 'captura') {
    juego.captura += dt;
    jugador.posar('cae', 0, t, Math.min(1, juego.captura / 1.1), dt, camara);
    post.uRojo.value = Math.min(1, juego.captura * 1.3);   // sin tapar la caída
    velo.style.opacity = juego.captura > 0.8 ? '1' : '0';
    if (juego.captura > 3) { juego.vueltas++; post.uRojo.value = 0; velo.style.opacity = '0'; juego.motivo = 'captura'; despertar(); }
  } else if (juego.estado === 'final') {
    // la puerta del final de los pasillos: luz blanca, la frase, y otra vez el baño
    juego.final += dt;
    post.uDestello.value = Math.min(1, juego.final / 2);
    if (juego.final > 2 && juego.final - dt <= 2) {
      hud.limpiar();
      const finales = {'RECONSTRUCCIÓN':'No era un baño. Era una sala de nacimiento.\nMañana otro va a despertar con la ropa mojada. Va a pensar que los pelos del desagüe son suyos.', 'RECONOCIMIENTO':'La foto no es un recuerdo. Es un molde.\nLe dejo algo al que viene, en 94.3: «No les digas lo que recuerdas. Y no te comas el pan: está duro».', 'RECHAZO DEL PROTOCOLO':'«Recuerda que soy tu criatura», le dijo el monstruo a su creador. Yo no se lo voy a decir a nadie.\nNo contesto. No sé quién fui. Quiero que pase un minuto.'};
      hud.decir(finales[juego.desenlace], 4); voces.decir('final:' + juego.desenlace, { forzar: true });
    }
    if (juego.final > 9) {
      post.uDestello.value = 0;
      if (juego.desenlace === 'RECHAZO DEL PROTOCOLO') {
        juego.estado = 'epilogo'; audio.silencioAnomalo(true); hud.mostrar(false);
        const panel = document.createElement('div'); panel.id = 'epilogo-r9'; panel.className = 'panel-final';
        panel.style.cssText = 'position:absolute;inset:0;z-index:9;background:#090b0a;color:#c9c2ae;display:grid;place-content:center;text-align:center;font-family:monospace;padding:2em';
        const titulo = document.createElement('h1'); titulo.textContent = '03:18';
        const texto = document.createElement('p'); texto.textContent = 'R9 · TRANSMISIÓN INTERRUMPIDA / SUJETO NO LOCALIZADO';
        const marcas = document.createElement('p'); marcas.style.cssText = 'font-family:Georgia,serif;font-style:italic;opacity:.8'; marcas.textContent = 'Suena un teléfono. Contestas antes que ella: «Sí». Las marcas siguen ahí. El reloj dice 03:18. Nadie sabe si eso es salir.';
        texto.after?.(marcas);
        const boton = document.createElement('button'); boton.textContent = 'Volver al inicio'; boton.onclick = () => location.reload();
        panel.append(titulo, texto, marcas, boton); document.getElementById('marco').append(panel); setTimeout(() => boton.focus(), 50);
      } else { juego.vueltas++; juego.motivo = 'final'; despertar(); }
    }
  } else {
    post.uRojo.value = 0;
  }

  audio.setOyente(camara);
  hud.actualizar(dt, t, juego.radioApagada ? -1 : juego.dial, juego.modo317, juego.halladas, tieneRadio);
  plano.actualizar(jugador.estado, juego.zona, juego.porton, destino, { objetivo: breve(objTexto || ''), halladas: juego.halladas });
  interaccion.actualizar(jugador.estado, juego.zona, juego.estado === 'jugando');
  tutorial.actualizar(dt, { pos: jugador.estado.pos, yaw: jugador.estado.yawCam, linterna: jugador.estado.linternaOn,
    dial: juego.dial, afuera: juego.afuera, tieneRadio, corriendo: jugador.estado.corriendo });
  ahorro?.actualizar(t);
}

const costura = crearCostura(escena, ciudad);   // charcos que reflejan el horizonte y la orilla de tierra del casco
const casasPareadas = crearFachadas(escena, ciudad);   // las caras del casco pintadas como casas de colores (fachadas.js)
// escenas de terror de la fase 4: la calle que regresa, la foto donde ya estás, huellas en el sanatorio, la ciudad al revés
const escenas = crearEscenas({ escena, renderer, ciudad, jugador, hud, audio, juego, mision, interaccion, estadoJuego, sustos });
// la conciencia: capítulos, pensamientos y el cuerpo que se deteriora con la historia (conciencia.js)
var conciencia = crearConciencia({ ciudad, jugador, juego, mision, audio, hud, vomito, dano, sanatorio, escenas, director, voces });
telefonos.conectar({ conciencia });
// «Alguien te esperaba»: siete pistas optativas en Llolleo, interiores reescritos y el registro de inconsistencias (alguien.js)
const alguien = crearAlguien({ escena, ciudad, jugador, hud, audio, juego, interaccion, conciencia, plano, director, voces });
// la historia principal, contada por el cuaderno del protagonista: qué se tacha, adónde ir, qué deja pasar (historia.js)
const papeles = crearPapeles({ juego, audio });   // la nota, la ficha y la última hoja, con el juego detenido
var historia = crearHistoria({ juego, mision, inventario, interaccion, hud, audio, conciencia, emisoras, siniestro, ciudad, alguien, pistas, telefonos, puerta, detalles, papeles, lugares });
telefonos.conectar({ alTerminar: (k, como) => historia.evento('telefono', { k, como }) });
mision.conectar({ permite: (q) => historia.permite(q) });
conciencia.conectar({ historia });   // los capítulos siguen la lista
// R9 por dentro: cinco salas entre la fiesta y los pasillos, y la pregunta del núcleo (r9.js)
const r9 = crearR9({ escena, ciudad, sangre, escenas });
r9.registrar(interaccion, { irA, juego, hud, audio, conciencia, alguien, ultimaHoja: () => historia.pedirUltimaHoja(),
  tieneFoto: () => !!inventario.lleva.foto, entregarFoto: () => historia.entregarFoto(), fotoEntregada: () => !!juego.fotoEntregada });

// ajustes de la pausa (volúmenes, sacudidas, distorsión, sustos, sangre, cuerpo) y registro de partida para las pruebas
const registro = crearRegistro(juego);
var comienzo = crearComienzo({ ciudad, jugador, audio, conciencia, juego, mision, alguien, velo: document.getElementById('velo') });
comienzo.registrar(interaccion);
var ecos = crearEcos({ escena, ciudad, jugador, camara, juego, conciencia, audio, interiores, escenas, renderer, r9Grupo: r9.grupo, alguien, registro });
// lo que no se ve no se calcula: luces de otras zonas y copias tapadas por la niebla (ahorro.js)
var ahorro = crearAhorro({ escena, camara });
var guia = crearGuia({ juego, mision, hud, conciencia, jugador, cine, historia });
hud.mantenerMientras(() => voces.hablando() && !voces.hablando('pensamiento'));   // el subtítulo dura lo que la voz (radio, finales, teléfono)
var cine = crearCine({ camara, jugador, registro, ajustes, audio });   // var: el bucle puede consultarla antes de esta línea
metro.conectar({ cine, jugador, hud, alSubir: () => historia.evento('tren') });   // subir al tren (aunque la lista diga que no)
montarPanel(document.getElementById('ajustes-pausa'));
document.getElementById('exportar-registro')?.addEventListener('click', () => registro.exportar());
alCambiar((a) => {
  audio.volumenes({ voces: a.voces, ambiente: a.ambiente, cuerpo: a.cuerpo, interferencia: a.interferencia });
  vomito.visible(a.sangre); sangre.material.visible = a.sangre;
  if (!plano.abierto && juego.estado !== 'portada') plano.mostrarMini(a.minimapa);
  dano.limite = a.cuerpoIntenso ? 5 : 2; dano.reintentar();
});

// lo quieto de la ciudad (edificios, techos, muros, baño, bocas del metro, fachadas de los interiores) en una malla por
// material; la radio de la repisa y el portón se mueven: quedan aparte
juntarQuietas(ciudad.grupo, [ciudad.sitios.bano.radio, ciudad.sitios.porton]);

// la portada muestra el baño con la cámara girando despacio
jugador.estado.pos.copy(ciudad.sitios.bano.inicio);
jugador.estado.yawCam = 0.4;
cuadro();

// para pruebas: window.__juego
window.__juego = { ahorro, historia, papeles, abrirCuaderno, estadoJuego, emisoras, despertar, puerta, irA, interiores, ecos, comienzo, hud, cine, audio, registro, ajustes, voces, r9, alguien, conciencia, escenas, casasPareadas, costura, cielo, paletas, llolleo, mando, mision, manzanas, sangre, vomito, dano, renderer, juego, jugador, ciudad, siniestro, ratas, fiesta, hud, camara, THREE, escena, despertar, entrarFiesta, post, manchas, orinar,
  plano, tutorial, abrirPlano, pistas, interaccion, emisoras, inventario, puerta, detalles, rarezas, telefonos, calles, bichos, canal, lugares, metro, irA, interiores, director, cerro, sanatorio, barrio, suelo, sustos,
  // adelanta la simulación (para probar aunque el navegador vaya lento) y dibuja una vez
  avanzar(seg, pasoDt = 1 / 30) { for (let k = 0; k < seg / pasoDt; k++) { tiempoJuego += pasoDt; actualizarTodo(pasoDt, tiempoJuego); } dibujar(escena, camara, tiempoJuego); } };
