const endpoint = import.meta.env?.VITE_VERIFICAR_CERTIFICADO_URL ||
  'https://us-central1-certificacionmontessori.cloudfunctions.net/verificarCertificadoPublico';

const unavailable = {
  status: 'retry',
  message: 'No pudimos consultar el servicio de verificación. Revisa tu conexión o vuelve a intentarlo en unos minutos.',
};

// Una interrupción no es un dictamen sobre la validez del documento.
// Solo se usa el servicio de verificación; no se consultan fichas completas.
export async function verificarCertificado(folio, codigo, signal) {
  const reference = folio?.trim().toUpperCase();
  const code = codigo?.trim().toUpperCase();
  if (!reference || !code) return { status: 'invalid' };
  try {
    const response = await fetch(endpoint, {
      method: 'POST', credentials: 'omit', cache: 'no-store', referrerPolicy: 'no-referrer',
      redirect: 'error', signal, headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ folio: reference, codigoVerificacion: code }),
    });
    if (response.status === 429) {
      return { status: 'retry', message: 'Hay demasiadas consultas. Espera unos minutos y vuelve a intentarlo.' };
    }
    if (!response.ok) return unavailable;
    const data = await response.json();
    if (data?.valido === false) return { status: 'invalid' };
    const person = data?.alumno;
    if (data?.valido !== true || !person || typeof person.nombre !== 'string' ||
      typeof person.id !== 'string' || !person.id || /[/?#]/.test(person.id) ||
      !['estado', 'nivel', 'nivelActual', 'fechaGraduacion'].every(key =>
        person[key] == null || typeof person[key] === 'string')) return unavailable;
    const { id, nombre, nivel, nivelActual, estado, fechaGraduacion } = person;
    return { status: 'valid', alumno: { id, nombre, nivel, nivelActual, estado, fechaGraduacion } };
  } catch {
    return unavailable;
  }
}
