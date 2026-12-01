import test from 'node:test';
import assert from 'node:assert/strict';
import { LINEAS, HOJAS, crearCuaderno, resolverFinal, tapar } from '../src/cuaderno.js';

test('la lista: ids únicos, lo hecho al despertar viene tachado y la última línea es el portón', () => {
  assert.equal(new Set(LINEAS.map((l) => l.id)).size, LINEAS.length);
  const c = crearCuaderno();
  for (const l of LINEAS.filter((x) => x.hecha)) assert.ok(c.hecho(l.id));
  assert.equal(LINEAS.filter((l) => !l.opcional).at(-1).id, 'porton', 'lo último obligatorio es el portón');
  assert.ok(LINEAS.filter((l) => l.maquina).every((l) => l.opcional), 'lo escrito a máquina se puede desobedecer');
  assert.equal(HOJAS.length, 7);
});

test('se lee hasta la primera línea obligatoria sin tachar; lo de abajo sale mojado', () => {
  const c = crearCuaderno();
  const primera = LINEAS.find((l) => !l.opcional && !l.hecha);
  assert.equal(c.actual().id, primera.id);
  assert.ok(c.visible(primera.id));
  const despues = LINEAS[LINEAS.indexOf(primera) + 1];
  assert.ok(!c.visible(despues.id));
  assert.ok(c.tachar(primera.id, { nota: 'ya' }));
  assert.ok(!c.tachar(primera.id), 'no se tacha dos veces');
  assert.ok(c.visible(despues.id));
  assert.match(c.html(), /class="mojada"/);
  assert.match(c.html(), /— ya/);
});

test('tapar es siempre igual para la misma línea y no deja leer las letras', () => {
  assert.equal(tapar('Buscar al niño', 'kumon'), tapar('Buscar al niño', 'kumon'));
  assert.ok((tapar('Buscar al niño al Kumon', 'k').match(/▒/g) || []).length > 8);
});

test('otra vuelta después de un final: la lista vuelve a empezar, las hojas sueltas siguen', () => {
  const c = crearCuaderno();
  c.hoja(2); c.hoja(2); c.hoja(9);
  assert.equal(c.hojas, 1);
  const id = c.actual().id; c.tachar(id);
  c.reiniciar('captura'); assert.ok(c.hecho(id), 'una captura no borra nada');
  c.reiniciar('final'); assert.ok(!c.hecho(id)); assert.equal(c.hojas, 1);
});

test('los finales: los decide la respuesta del núcleo y la última hoja', () => {
  assert.equal(resolverFinal('continuar', 'arrancar', 'X'), 'RECONSTRUCCIÓN');
  assert.equal(resolverFinal('callar', 'dejar', 'X'), 'RECONOCIMIENTO');
  assert.equal(resolverFinal('callar', 'arrancar', 'X'), 'RECHAZO DEL PROTOCOLO');
  assert.equal(resolverFinal('callar', 'blanco', 'X'), 'RECONSTRUCCIÓN');
  assert.equal(resolverFinal('minuto', null, 'X'), 'RECHAZO DEL PROTOCOLO');
  assert.equal(resolverFinal('callar', null, 'X'), 'X');
  assert.equal(resolverFinal(null, null, 'X'), 'X');
});

test('lo torcido se anota una vez, se puede confesar y se borra en la noche siguiente', () => {
  const c = crearCuaderno();
  assert.equal(c.torcer('kumon', 'Llegué a tiempo.'), true);
  assert.equal(c.torcer('kumon', 'otra vez'), false);
  c.torcer('metro', 'Me subí al tren.');
  assert.equal(c.desvios.length, 2);
  assert.equal(c.confesar('metro'), true); assert.equal(c.confesar('metro'), false);
  assert.deepEqual(c.desvios.map((d) => d.confesado), [false, true]);
  assert.ok(c.html({}).includes('Lo que hice yo'));
  assert.ok(c.html({}).includes('Llegué a tiempo.'));
  c.reiniciar('captura'); assert.equal(c.desvios.length, 2, 'morir no borra lo que hiciste');
  c.reiniciar('final'); assert.equal(c.desvios.length, 0);
});
