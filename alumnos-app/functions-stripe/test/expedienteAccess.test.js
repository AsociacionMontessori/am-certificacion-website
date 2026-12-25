const test = require("node:test");
const assert = require("node:assert/strict");
const {isCallerAdmin, isCallerAdminOrDirectivo, isSessionError} = require("../stripe/expedienteAccess");

function profiles(records) {
  return {collection: (name) => ({doc: (uid) => ({get: async () => {
    assert.equal(uid, "prueba");
    return {exists: Object.hasOwn(records, name), data: () => records[name]};
  }})})};
}

test("administración activa y registros históricos sin bandera conservan acceso", async () => {
  for (const record of [{activo: true}, {}]) {
    const db = profiles({admins: record});
    assert.equal(await isCallerAdmin(db, "prueba"), true);
    assert.equal(await isCallerAdminOrDirectivo(db, "prueba"), true);
  }
});

test("la lectura de dirección no habilita la edición administrativa", async () => {
  const db = profiles({directivos: {activo: true}});
  assert.equal(await isCallerAdmin(db, "prueba"), false);
  assert.equal(await isCallerAdminOrDirectivo(db, "prueba"), true);
});

test("perfil ausente, inactivo o con tipo incorrecto no concede privilegios", async () => {
  for (const record of [null, {activo: false}, {activo: null}, {activo: "false"}, {activo: 1}]) {
    const db = profiles(record ? {admins: record, directivos: record} : {});
    assert.equal(await isCallerAdmin(db, "prueba"), false);
    assert.equal(await isCallerAdminOrDirectivo(db, "prueba"), false);
  }
});

test("las sesiones expiradas, revocadas o inhabilitadas se tratan como no autenticadas", () => {
  for (const code of ["auth/id-token-expired", "auth/user-disabled", "auth/id-token-revoked"]) {
    assert.equal(isSessionError({code}), true);
  }
  assert.equal(isSessionError({code: "unavailable"}), false);
});
