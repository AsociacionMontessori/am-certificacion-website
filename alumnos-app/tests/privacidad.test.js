import test from 'node:test';
import assert from 'node:assert/strict';
import { afterLogin, loginMessage } from '../src/utils/session.js';
import { stripeDestination } from '../src/utils/stripeDestination.js';
import { verificarCertificado } from '../src/services/verification.js';
import { documentUrl, receiptUrl, privateRequest } from '../../src/utils/documentDestinations.mjs';

test('tras el acceso solo se vuelve a rutas internas conocidas', () => {
  assert.equal(afterLogin('/calificaciones'), '/calificaciones');
  for (const other of [undefined, '/login', '/expediente?dato=privado', '//otro.example', 'https://otro.example/']) {
    assert.equal(afterLogin(other), '/');
  }
  assert.equal(loginMessage('auth/user-not-found'), loginMessage('auth/wrong-password'));
  assert.notEqual(loginMessage('auth/network-request-failed'), loginMessage('auth/wrong-password'));
});

test('la sesión de pago y la gestión de facturación tienen destinos separados', () => {
  const checkout = 'https://checkout.stripe.com/c/pay/ejemplo';
  const billing = 'https://billing.stripe.com/p/session/ejemplo';
  assert.equal(stripeDestination(checkout), checkout);
  assert.equal(stripeDestination(billing, true), billing);
  for (const other of [billing, undefined, '', 'http://checkout.stripe.com/', 'https://otro.example/']) {
    assert.throws(() => stripeDestination(other));
  }
  assert.throws(() => stripeDestination(checkout, true));
});

test('no se envía el expediente a otro proyecto ni se siguen redirecciones', () => {
  for (const bucket of ['certificacionmontessori.appspot.com', 'certificacionmontessori.firebasestorage.app']) {
    const path = 'expediente/ejemplo/doc.pdf';
    for (const url of [`https://storage.googleapis.com/${bucket}/${path}`,
      `https://${bucket}.storage.googleapis.com/${path}`]) {
      assert.equal(documentUrl(url), url);
    }
    const receipt = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/comprobantes%2Fprueba.pdf`;
    assert.equal(receiptUrl(receipt), receipt);
    assert.equal(receiptUrl(receipt.replace('comprobantes', 'expediente')), null);
  }
  for (const value of [null, 'https://storage.googleapis.com/otro/expediente/doc.pdf', 'https://otro.example/doc.pdf']) {
    assert.throws(() => documentUrl(value));
    assert.equal(receiptUrl(value), null);
  }
  assert.deepEqual(privateRequest, {
    redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit',
  });
});

test('la verificación pública excluye datos privados y distingue interrupción de invalidez', async t => {
  const consult = () => verificarCertificado(' folio ', ' codigo ');
  let status = 200;
  const alumno = { id: 'ejemplo', nombre: 'Prueba', nivel: 'Prueba', email: 'no-mostrar@example.invalid' };
  let data = { valido: true, alumno };
  t.mock.method(globalThis, 'fetch', async (url, request) => {
    assert.ok(!url.includes('FOLIO'));
    assert.equal(request.method, 'POST');
    for (const [k, value] of Object.entries(privateRequest)) assert.equal(request[k], value);
    assert.deepEqual(JSON.parse(request.body), { folio: 'FOLIO', codigoVerificacion: 'CODIGO' });
    return Response.json(data, { status });
  });
  const valid = await consult();
  assert.equal(valid.status, 'valid');
  assert.equal(valid.alumno.nombre, 'Prueba');
  assert.equal(Object.hasOwn(valid.alumno, 'email'), false);
  data = { valido: false };
  assert.equal((await consult()).status, 'invalid');
  data = { valido: true, alumno: {} };
  assert.equal((await consult()).status, 'retry');
  for (status of [429, 503]) assert.equal((await consult()).status, 'retry');
});
