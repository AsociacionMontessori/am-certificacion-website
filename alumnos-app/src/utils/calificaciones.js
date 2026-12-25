/**
 * Formato y búsqueda de calificaciones, compartido entre la gestión de
 * materias y la de calificaciones.
 *
 * En este portal la calificación también dice en qué va la materia: 0 es
 * "Por cursar" y 1 es "Cursando". Cualquier otro número es la nota real.
 */

export const CALIFICACION_POR_CURSAR = 0;
export const CALIFICACION_CURSANDO = 1;

export const normalizarTexto = (valor) => (valor || '').toString().trim().toLowerCase();

// Firestore y las importaciones históricas pueden usar números o texto.
export const leerCalificacion = (valor) => {
  if (typeof valor === 'string') {
    const texto = valor.trim().replace(',', '.');
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(texto)) return null;
    valor = Number(texto);
  }
  return Number.isFinite(valor) && valor >= 0 && valor <= 10 ? valor : null;
};

export const formatearValorCalificacion = (valor) => {
  const numero = leerCalificacion(valor);
  if (numero === null) return 'Sin nota';
  if (numero === CALIFICACION_POR_CURSAR) return 'Por cursar';
  if (numero === CALIFICACION_CURSANDO) return 'Cursando';
  return numero;
};

export const resumirCalificaciones = (registros) => {
  let suma = 0;
  let evaluadas = 0;
  let cursando = 0;
  let pendientes = 0;
  for (const registro of registros) {
    const nota = leerCalificacion(registro.calificacion);
    if (nota === CALIFICACION_POR_CURSAR) pendientes++;
    else if (nota === CALIFICACION_CURSANDO) cursando++;
    else if (nota !== null) {
      suma += nota;
      evaluadas++;
    }
  }
  return {
    evaluadas, cursando, pendientes,
    promedio: evaluadas ? Math.round((suma / evaluadas + Number.EPSILON) * 100) / 100 : null,
  };
};

// Si se repite un nivel, el nombre por sí solo no identifica la inscripción.
export function resolverNivelNota(registro, historial = []) {
  const id = registro.nivelId || registro.nivelActualId;
  const nombre = String(registro.nivelNombre || registro.nivel || '').trim();
  const candidatos = historial.filter(n => id ? n?.id === id :
    nombre && normalizarTexto(n?.nombre) === normalizarTexto(nombre));
  const nivel = !id && !nombre && historial.length === 1
    ? historial[0]
    : candidatos.length === 1 ? candidatos[0] : null;
  return { id: id || nivel?.id || null, nombre: nivel?.nombre || nombre };
}

export const notasDelNivel = (registros, nivel, historial = []) => {
  if (!nivel) return registros;
  const nombre = normalizarTexto(nivel.nombre);
  const repetido = historial.filter(n => normalizarTexto(n?.nombre) === nombre).length > 1;
  return registros.filter(registro => {
    const asignado = resolverNivelNota(registro, historial);
    if (nivel.id && asignado.id) return nivel.id === asignado.id;
    if (asignado.nombre) return !repetido && normalizarTexto(asignado.nombre) === nombre;
    return !asignado.id && historial.length === 0;
  });
};

export const obtenerColorCalificacion = (calificacion) => {
  const numero = leerCalificacion(calificacion);
  if (numero === null) return 'text-gray-500';
  if (numero === CALIFICACION_POR_CURSAR) return 'text-gray-500';
  if (numero === CALIFICACION_CURSANDO) return 'text-blue';
  if (numero >= 9) return 'text-green';
  if (numero >= 8) return 'text-blue';
  if (numero >= 7) return 'text-yellow';
  return 'text-red';
};

/**
 * ¿Este registro (materia o calificación) corresponde a esa materia y nivel?
 *
 * Materias y calificaciones son colecciones distintas unidas por el nombre de
 * la materia, así que la comparación es por nombre normalizado y, cuando hay
 * datos de nivel en ambos lados, también por nivel.
 */
export const coincideConMateria = (registro, { nombre, nivelId, nivelNombre }) => {
  const nombreRegistro = normalizarTexto(registro?.materia || registro?.nombre);
  if (!nombreRegistro || nombreRegistro !== normalizarTexto(nombre)) {
    return false;
  }

  const nivelIdRegistro = registro?.nivelId || registro?.nivelActualId || null;
  if (nivelId && nivelIdRegistro) {
    return nivelIdRegistro === nivelId;
  }
  if (nivelId && !nivelIdRegistro) {
    return false;
  }

  const nivelNombreRegistro = normalizarTexto(registro?.nivelNombre || registro?.nivel);
  const nivelNombreBuscado = normalizarTexto(nivelNombre);
  if (nivelNombreBuscado && nivelNombreRegistro) {
    return nivelNombreRegistro === nivelNombreBuscado;
  }
  if (nivelNombreBuscado && !nivelNombreRegistro) {
    return false;
  }

  return true;
};

/** La calificación de una materia, si ya existe. */
export const buscarCalificacionDeMateria = (calificaciones, materia) =>
  (calificaciones || []).find((calificacion) =>
    coincideConMateria(calificacion, {
      nombre: materia?.nombre,
      nivelId: materia?.nivelId || materia?.nivelActualId || null,
      nivelNombre: materia?.nivelNombre || materia?.nivel || ''
    })
  ) || null;
