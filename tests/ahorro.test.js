import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { crearAhorro, inscribirCuerpo, mostrarTodo } from '../src/ahorro.js';

function armar() {
  const escena = new THREE.Scene(); escena.fog = new THREE.FogExp2(0x000000, 0.05);
  const camara = new THREE.PerspectiveCamera(62, 16 / 9, 0.1, 140);
  const luz = (x, alcance) => { const l = new THREE.PointLight(0xffffff, 5, alcance); l.position.set(x, 2, 0); escena.add(l); return l; };
  return { escena, camara, luz };
}

test('una luz sólo se esconde si no puede tocar nada de lo que la cámara dibuja', () => {
  const { escena, camara, luz } = armar();
  const cerca = luz(30, 14), limite = luz(140 + 14 + 20, 14), lejos = luz(300, 14), sinAlcance = luz(300, 0);
  const a = crearAhorro({ escena, camara });
  a.actualizar(0);
  assert.equal(cerca.visible, true);
  assert.equal(limite.visible, true, 'dentro del margen se deja encendida');
  assert.equal(lejos.visible, false);
  assert.equal(sinAlcance.visible, true, 'sin alcance definido no se toca');
  camara.position.set(300, 0, 0); a.actualizar(0.1);
  assert.equal(lejos.visible, true, 'al llegar a su zona vuelve');
  assert.equal(cerca.visible, false);
});

test('no enciende una luz que apagó el juego', () => {
  const { escena, camara, luz } = armar();
  const l = luz(10, 14); l.visible = false;
  const a = crearAhorro({ escena, camara });
  a.actualizar(0); camara.position.set(500, 0, 0); a.actualizar(0.1); camara.position.set(0, 0, 0); a.actualizar(0.2);
  assert.equal(l.visible, false);
});

test('las copias tapadas por la niebla pierden las capas, no la visibilidad', () => {
  const { escena, camara } = armar();
  // delante de la cámara (que mira hacia −z): la niebla usa la profundidad en esa dirección
  const copia = (x) => { const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial()); m.position.set(0, 0, -x); escena.add(m); inscribirCuerpo(m); return m; };
  const cerca = copia(30), lejos = copia(80);
  const a = crearAhorro({ escena, camara });
  a.actualizar(0);
  assert.equal(cerca.layers.mask, 1); assert.equal(lejos.layers.mask, 0); assert.equal(lejos.visible, true);
  escena.fog.density = 0.02; a.actualizar(0.1);   // la niebla se abre: se vuelve a dibujar
  assert.equal(lejos.layers.mask, 1);
  escena.fog.density = 0.05; a.actualizar(0.2); assert.equal(lejos.layers.mask, 0);
  mostrarTodo(); assert.equal(lejos.layers.mask, 1);
  a.activar(false); a.actualizar(0.3); assert.equal(lejos.layers.mask, 1);
});

test('una copia lejana al costado de la pantalla no se esconde: la niebla la tapa menos (profundidad, no distancia)', () => {
  const { escena, camara } = armar();
  const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshLambertMaterial());
  m.position.set(-45, 0, -40); escena.add(m); inscribirCuerpo(m);   // a 60 m, pero sólo 40 m de profundidad
  const a = crearAhorro({ escena, camara });
  a.actualizar(0);
  assert.equal(m.layers.mask, 1);
});
