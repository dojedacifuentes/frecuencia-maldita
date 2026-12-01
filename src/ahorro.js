// Ahorro sin cambio visible (01-12-2026). Dos cosas que el juego calculaba sin que se vieran:
//
//  · Luces de otras zonas. Todas las zonas viven en la misma escena, separadas por cientos de metros, y sus luces
//    quedaban encendidas siempre: en la ciudad había 32 luces de punto en cada píxel, 19 de ellas del metro, el
//    sanatorio, la fiesta, R9 y los interiores. Una luz sólo toca lo que está dentro de su alcance (`distance`) y la
//    cámara sólo dibuja hasta `far`: si la luz está más lejos que far + alcance + un margen, no puede cambiar ningún
//    píxel, y se esconde. Es geometría, no un criterio: no depende de la zona ni hay que mantener listas.
//  · Copias del protagonista tapadas por la niebla. Cada una son 13.900 triángulos con huesos. Si la niebla ya la
//    cubre en más de un 99,7 %, no se dibuja. La distancia sale de la densidad de la niebla de ese momento, así que
//    en el cerro (niebla más delgada) o cuando la niebla se abre, se dibujan desde más lejos.
//
// No se toca `visible` de las copias (lo usa el juego: manzanas.js): se les quitan las capas mientras están tapadas.
// De las luces sólo se vuelven a mostrar las que escondió este archivo.
// Quien dibuje la escena desde otra cámara lejos del jugador (la pantalla del cine) llama antes a mostrarTodo().
import * as THREE from 'three';

const MARGEN_LUZ = 25;      // metros de holgura: la cámara del espejo y las de la vitrina y la foto andan cerca de la principal
const NIEBLA_TAPA = 2.45;   // densidad × distancia desde la que la niebla exponencial cubre el 99,75 %
const RADIO_CUERPO = 2.5;   // lo que ocupa una copia en cualquier pose

const cuerpos = new Set();
// cuerpo.js inscribe cada copia al crearla
export function inscribirCuerpo(malla) { cuerpos.add(malla); }

let instancia = null;
// vuelve a mostrar todo por un dibujo (el siguiente actualizar() lo acomoda otra vez)
export function mostrarTodo(op) { instancia?.mostrarTodo(op); }

export function crearAhorro({ escena, camara }) {
  let luces = [], desde = -99;
  const estado = { luces: 0, lucesEscondidas: 0, cuerposTapados: 0, activo: true };

  function juntarLuces() {
    luces = [];
    escena.traverse((o) => { if (o.isPointLight || o.isSpotLight) luces.push(o); });
  }

  const pc = new THREE.Vector3(), p = new THREE.Vector3(), dir = new THREE.Vector3();
  function actualizar(t = 0) {
    if (!estado.activo) return;
    if (t - desde > 2 || t < desde) { desde = t; juntarLuces(); }   // algunas luces nacen tarde (el departamento, el director)
    // posiciones de este mismo cuadro (matrixWorld es del cuadro anterior: al cambiar de zona quedaría un cuadro mal)
    camara.getWorldPosition(pc);
    let escondidas = 0;
    for (const l of luces) {
      if (!(l.distance > 0)) continue;   // sin alcance definido llega a todas partes: no se toca
      const lejos = l.getWorldPosition(p).distanceTo(pc) > camara.far + l.distance + MARGEN_LUZ;
      if (lejos) {
        if (l.visible) { l.visible = false; l.userData.ahorro = true; }
        if (l.userData.ahorro) escondidas++;
      } else if (l.userData.ahorro) { l.visible = true; l.userData.ahorro = false; }
    }
    estado.luces = luces.length; estado.lucesEscondidas = escondidas;

    const niebla = escena.fog, exp2 = niebla?.isFogExp2 ? niebla.density : 0;
    let tapados = 0;
    // La niebla de three.js no usa la distancia sino la profundidad en la dirección en que mira la cámara
    // (vFogDepth = −mvPosition.z): al costado de la pantalla, una copia a 52 m queda menos tapada que una al centro.
    // Con la distancia, en la calle central cambiaban 16 píxeles (hasta 74 tonos); se mide igual que el sombreador.
    camara.getWorldDirection(dir);
    for (const malla of cuerpos) {
      const d = malla.getWorldPosition(p).sub(pc).dot(dir) - RADIO_CUERPO;
      const tapada = exp2 > 0 && malla.material.fog !== false && d * exp2 > NIEBLA_TAPA;
      if (tapada) {
        if (malla.layers.mask !== 0) { malla.userData.capas = malla.layers.mask; malla.layers.mask = 0; }
        tapados++;
      } else if (malla.layers.mask === 0 && malla.userData.capas) malla.layers.mask = malla.userData.capas;
    }
    estado.cuerposTapados = tapados;
  }

  function mostrar({ luces: conLuces = true } = {}) {
    if (conLuces) for (const l of luces) if (l.userData.ahorro) { l.visible = true; l.userData.ahorro = false; }
    for (const malla of cuerpos) if (malla.layers.mask === 0 && malla.userData.capas) malla.layers.mask = malla.userData.capas;
  }

  return instancia = { actualizar, mostrarTodo: mostrar, estado,
    // para comparar con y sin ahorro (pruebas): activar(false) deja todo como antes
    activar(v) { estado.activo = !!v; if (!v) mostrar(); } };
}
