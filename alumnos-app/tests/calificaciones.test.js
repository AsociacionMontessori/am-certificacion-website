import test from 'node:test';
import assert from 'node:assert/strict';
import { formatearValorCalificacion, leerCalificacion, notasDelNivel, resumirCalificaciones } from '../src/utils/calificaciones.js';

const resumen = (...notas) => resumirCalificaciones(notas.map(calificacion => ({ calificacion })));

test('los estados nunca bajan el promedio ni se muestran como notas', () => {
  assert.deepEqual(resumen(0, '0.0', 1, '1', 10, '9.5'), {
    pendientes: 2, cursando: 2, evaluadas: 2, promedio: 9.75,
  });
  assert.equal(formatearValorCalificacion('0'), 'Por cursar');
  assert.equal(formatearValorCalificacion(1), 'Cursando');
});

test('sin evaluaciones no hay promedio, tampoco con solo estados', () => {
  assert.equal(resumen().promedio, null);
  assert.equal(resumen(0, '1', null, '').promedio, null);
});

test('solo se admiten números decimales completos de la escala', () => {
  for (const valor of [null, undefined, '', ' ', false, true, NaN, Infinity, -1, 11, '9 puntos', '1e1', []]) {
    assert.equal(leerCalificacion(valor), null);
    assert.equal(formatearValorCalificacion(valor), 'Sin nota');
  }
  assert.equal(leerCalificacion(' 9,5 '), 9.5);
  assert.equal(resumen('8', 6, '9,5', 0, 1, ' ').promedio, 7.83);
  assert.equal(resumen(0.5, 1, 1.5).promedio, 1);
});

test('el promedio general se calcula por nota, no promediando períodos', () => {
  const filas = [10, 6, 8, 1].map((calificacion, i) => ({ periodo: i ? 'B' : 'A', calificacion }));
  assert.equal(resumirCalificaciones(filas).promedio, 8);
  assert.equal(resumirCalificaciones(filas.slice(1)).promedio, 7);
});

test('certificado por nivel: manda el ID, sin mezclar notas sin asignar', () => {
  const niveles = [{ id: 'a', nombre: 'Casa' }, { id: 'b', nombre: 'Taller' }];
  const filas = [
    { nivelId: 'b', calificacion: 10 }, { nivel: ' taller ', calificacion: '9' },
    { nivelId: 'a', nivelNombre: 'Taller', calificacion: 2 }, { calificacion: 5 },
    { nivelId: 'b', calificacion: 1 },
  ];
  assert.equal(resumirCalificaciones(notasDelNivel(filas, niveles[1], niveles)).promedio, 9.5);
  assert.equal(notasDelNivel([filas[3]], niveles[1], niveles.slice(1)).length, 1);
  assert.equal(notasDelNivel(filas, niveles[1], [...niveles, { id: 'c', nombre: 'Taller' }]).length, 2);
});

test('las notas sin asignar solo se incorporan si el historial es inequívoco', () => {
  const nivel = { id: 'a', nombre: 'Taller' };
  const filas = [{ calificacion: 9 }, { nivelNombre: 'Taller', calificacion: 7 }];
  assert.deepEqual(notasDelNivel(filas, nivel, [nivel]), filas);
  const dos = [nivel, { id: 'b', nombre: 'Taller' }];
  assert.deepEqual(notasDelNivel(filas, nivel, dos), []);
  assert.deepEqual(notasDelNivel(filas, { nombre: 'Taller' }, dos), []);
});
