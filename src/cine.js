// Cinemáticas en tiempo real: sólo movimientos de la cámara sobre la escena que ya existe (sin videos).
// Breves, con franjas negras y omitibles con Enter (se anota en el registro de partida). Mientras duran, el jugador
// no se mueve. No cambian la lógica del juego: lo que pasa, pasa igual; la cinemática sólo lo encuadra.
//   empuje     la cámara avanza despacio hacia donde ya mira (pieza 12, la mancha del baño)
//   orbita     gira alrededor del protagonista, bajo (el vómito con sangre)
//   travelling recorre una fila de cosas (los baños de la sala de nacimiento)
import * as THREE from 'three';

let instancia = null;
export const cine = {
  empuje: (...a) => instancia?.empuje(...a) ?? false,
  orbita: (...a) => instancia?.orbita(...a) ?? false,
  travelling: (...a) => instancia?.travelling(...a) ?? false,
  libre: (...a) => instancia?.libre(...a) ?? false,
  alejarse: (...a) => instancia?.alejarse(...a) ?? false,
  get activa() { return !!instancia?.activa; },
};

const suave = (u) => u * u * (3 - 2 * u);

// después de los momentos fuertes, unos segundos de silencio (el ambiente baja; la respiración y la voz siguen)
const SILENCIO_TRAS = { pieza12: 5, 'vomito-sangre': 6, 'sala-nacimiento': 5, sombra: 3, mancha: 4 };

export function crearCine({ camara, jugador, registro, ajustes, audio }) {
  const capa = document.createElement('div');
  capa.id = 'cine'; capa.hidden = true;
  capa.innerHTML = '<div class="cine-barra arriba"></div><div class="cine-barra abajo"><span>Enter: saltar</span></div>';
  document.getElementById('marco')?.append(capa);
  let actual = null;
  const mira = new THREE.Vector3(), tmp = new THREE.Vector3();

  function empezar(id, seg, pose) {
    if (actual) return false;
    actual = { id, seg, t: 0, pose };
    capa.hidden = false; capa.classList.remove('fuera'); document.body.classList.add('en-cine');
    return true;
  }
  function terminar(omitida) {
    if (!actual) return;
    if (omitida) registro?.omitida(actual.id);
    const s = SILENCIO_TRAS[actual.id];
    if (s && audio) { audio.atenuar(true); clearTimeout(api._silencio); api._silencio = setTimeout(() => audio.atenuar(false), s * 1000); }
    actual = null; capa.classList.add('fuera'); document.body.classList.remove('en-cine'); setTimeout(() => { if (!actual) capa.hidden = true; }, 400);
    jugador.reiniciarSeguimiento?.();
  }

  const api = {
    get activa() { return !!actual; },
    get id() { return actual?.id ?? null; },
    saltar() { terminar(true); },
    // la cámara avanza dist metros hacia donde mira, y baja un poco la mirada
    empuje(id, seg = 3, dist = 1.2, bajar = 0.15) {
      const p0 = camara.position.clone(), dir = new THREE.Vector3(); camara.getWorldDirection(dir);
      const m0 = p0.clone().addScaledVector(dir, 6);
      return empezar(id, seg, (u, cam) => {
        const k = suave(Math.min(1, u * 1.25));
        cam.position.copy(p0).addScaledVector(dir, dist * k);
        mira.copy(m0); mira.y -= bajar * 6 * k; cam.lookAt(mira);
      });
    },
    // gira alrededor del protagonista, a la altura del pecho, mirándole la cara
    orbita(id, seg = 4, radio = 2.2, alto = 1.1, grados = 70) {
      const c = jugador.estado.pos.clone(), r0 = jugador.estado.rumbo || 0;
      return empezar(id, seg, (u, cam) => {
        const a = r0 + THREE.MathUtils.degToRad(-grados / 2 + grados * suave(u));
        cam.position.set(c.x + Math.sin(a) * radio, c.y + alto, c.z + Math.cos(a) * radio);
        mira.set(c.x, c.y + 1.35, c.z); cam.lookAt(mira);
      });
    },
    // plano general: la cámara se aleja hacia atrás y arriba del protagonista, mirando lo que tiene delante (llegadas)
    alejarse(id, seg = 6, atras = 8, arriba = 4.5, lejos = 30) {
      const c = jugador.estado.pos.clone(), r = jugador.estado.rumbo || 0, fx = Math.sin(r), fz = Math.cos(r);
      return empezar(id, seg, (u, cam) => {
        const k = suave(u);
        cam.position.set(c.x - fx * (1.6 + atras * k), c.y + 1.7 + arriba * k, c.z - fz * (1.6 + atras * k));
        mira.set(c.x + fx * (6 + lejos * k), c.y + 1.2 + arriba * 0.6 * k, c.z + fz * (6 + lejos * k)); cam.lookAt(mira);
      });
    },
    // una pose libre: pose(u, camara) pone la cámara como quiera (el despertar)
    libre(id, seg, pose) { return empezar(id, seg, pose); },
    // de a hasta b, mirando a mirar(u) (un punto que también se mueve)
    travelling(id, seg, a, b, mirar) {
      return empezar(id, seg, (u, cam) => {
        cam.position.lerpVectors(a, b, suave(u));
        cam.lookAt(mirar(suave(u), tmp));
      });
    },
    // después de que el jugador mueve la cámara y antes del temblor y del dibujo
    actualizar(dt) {
      if (!actual) return false;
      actual.t += dt;
      const u = Math.min(1, actual.t / actual.seg);
      actual.pose(u, camara);
      if (ajustes && ajustes.sacudidas > 0) camara.rotation.z += Math.sin(actual.t * 1.3) * 0.004 * ajustes.sacudidas;   // cámara en mano, apenas
      if (u >= 1) terminar(false);
      return true;
    },
  };
  instancia = api;
  return api;
}
