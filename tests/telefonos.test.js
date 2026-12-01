import test from 'node:test';
import assert from 'node:assert/strict';
import { LLAMADAS, saludo, respuestaA } from '../src/telefonos.js';

test('hay tres llamadas en dos cabinas y la del anterior deja el 66.0', () => {
  assert.equal(LLAMADAS.length, 3);
  assert.deepEqual([...new Set(LLAMADAS.map((l) => l.cabina))].sort(), [0, 1]);
  assert.equal(LLAMADAS[1].rayado, '66.0');
  for (const l of LLAMADAS) assert.ok(l.grabado, 'cada llamada perdida deja un mensaje grabado');
});

test('la primera llamada no tiene saludo; las siguientes dependen de lo que se contestó', () => {
  assert.equal(saludo(0, { 0: 1 }), '');
  assert.equal(saludo(1, {}), '');
  for (const k of [1, 2]) {
    const vistos = new Set([0, 1, 2, 'perdida'].map((r) => saludo(k, { 0: r })));
    assert.equal(vistos.size, 4, 'cuatro comienzos distintos');
    assert.ok(![...vistos].includes(''));
  }
  assert.equal(saludo(2, { 0: 'grabada' }), saludo(2, { 0: 'perdida' }));
});

test('los silencios se cuentan: con dos antes, la mujer lo dice en la última', () => {
  assert.equal(respuestaA(2, 2, 0), LLAMADAS[2].opciones[2][1]);
  assert.equal(respuestaA(2, 2, 2), LLAMADAS[2].callado);
  assert.equal(respuestaA(2, 0, 2), LLAMADAS[2].opciones[0][1]);
  assert.equal(respuestaA(1, 2, 2), LLAMADAS[1].opciones[2][1]);
});
