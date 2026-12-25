import { notasDelNivel, resumirCalificaciones } from '../utils/calificaciones';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../config/data';
import { collection, query, where, getDocs } from 'firebase/firestore';

// Solo para altas o emisiones expresas. No recalcular códigos ya emitidos:
// tanto el QR como la verificación remota usan los valores guardados.
function randomHex(bytes) {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return Array.from(data, n => n.toString(16).padStart(2, '0')).join('').toUpperCase();
}

export const generarFolio = () => 'CERT-' + randomHex(3) + '-' + randomHex(3) + '-' + randomHex(2);
export const generarCodigoVerificacion = () => randomHex(16);

export const calcularPromedioFinal = async (alumnoId, nivel, historial) => {
  try {
    const calificacionesQuery = query(
      collection(db, 'calificaciones'),
      where('alumnoId', '==', alumnoId)
    );
    const querySnapshot = await getDocs(calificacionesQuery);

    const registros = querySnapshot.docs.map(doc => doc.data());
    return resumirCalificaciones(notasDelNivel(registros, nivel, historial)).promedio;
  } catch {
    return null;
  }
};

const ensureDate = (value) => {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    return value;
  }
  if (typeof value?.toDate === 'function') {
    return value.toDate();
  }
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return null;
  }
  return parsed;
};

/**
 * Obtiene o genera el certificado del alumno
 * @param {string} alumnoId - ID del alumno
 * @param {string} [nivelId] - ID del nivel específico (opcional, para certificados/constancias por nivel)
 */
export const obtenerCertificado = async (alumnoId, nivelId) => {
  try {
    const alumnoDoc = await getDoc(doc(db, 'alumnos', alumnoId));

    if (!alumnoDoc.exists()) {
      return null;
    }

    const alumnoData = alumnoDoc.data();

    // Consultar un documento no debe emitir ni cambiar su identificador.
    const { folioCertificado: folio, codigoVerificacion } = alumnoData;
    if (!folio || !codigoVerificacion) return null;

    const graduacionDoc = await getDoc(doc(db, 'graduacion', alumnoId));
    const graduacionDataRaw = graduacionDoc.exists() ? graduacionDoc.data() : null;
    let graduacionCompleta = Boolean(graduacionDataRaw?.progresoCompleto);
    let nivelGraduacion = graduacionDataRaw?.nivelGraduacion || alumnoData.nivel || null;
    const programaGraduacion = graduacionDataRaw?.programaGraduacion || alumnoData.programa || null;
    let fechaGraduacion = ensureDate(graduacionDataRaw?.fechaGraduacion);
    let fechaIngresoNivelGraduacion = ensureDate(graduacionDataRaw?.fechaIngresoNivel);
    let fechaEgresoNivelGraduacion = ensureDate(graduacionDataRaw?.fechaEgresoNivel);
    let fechaIngresoActual = ensureDate(alumnoData.fechaIngreso);
    let fechaEgresoActual = ensureDate(alumnoData.fechaEgresoEstimada || alumnoData.fechaEgreso);
    let nivelActual = alumnoData.nivel || null;
    const estadoActual = alumnoData.estado || 'Activo';
    let estadoParaDocumento = graduacionCompleta ? 'Graduado' : estadoActual;

    // Obtener historial de niveles del alumno
    const historialNiveles = Array.isArray(alumnoData.niveles) ? alumnoData.niveles : [];

    // Si se especificó un nivel específico, buscar en el historial y sobreescribir datos
    let nivelEspecifico = null;
    if (nivelId) {
      nivelEspecifico = historialNiveles.find(n => n.id === nivelId);
      if (nivelEspecifico) {
        // Un alumno graduado ya no tiene inscripción vigente: su nivel actual se
        // trata como completado aunque el historial (dato legado) lo marque activo
        const esNivelVigenteGraduado = estadoActual === 'Graduado' &&
          nivelEspecifico.nombre === alumnoData.nivel;
        const esCompletado = nivelEspecifico.estado === 'completado' || esNivelVigenteGraduado;

        // Si la entrada del historial no tiene fechaFin pero es el nivel vigente
        // del alumno, usar la fecha estimada de egreso del documento principal
        const esNivelVigente = nivelEspecifico.nombre === alumnoData.nivel;
        const fechaFinNivel = ensureDate(nivelEspecifico.fechaFin) ||
          (esNivelVigente ? ensureDate(alumnoData.fechaEgresoEstimada || alumnoData.fechaEgreso) : null);

        // Sobreescribir datos del nivel para el certificado/constancia
        nivelActual = nivelEspecifico.nombre;
        fechaIngresoActual = ensureDate(nivelEspecifico.fechaInicio);
        fechaEgresoActual = fechaFinNivel;

        if (esCompletado) {
          // Nivel completado: tratar como graduado de ese nivel
          graduacionCompleta = true;
          nivelGraduacion = nivelEspecifico.nombre;
          fechaGraduacion = ensureDate(nivelEspecifico.fechaFin) || fechaGraduacion;
          fechaIngresoNivelGraduacion = ensureDate(nivelEspecifico.fechaInicio);
          fechaEgresoNivelGraduacion = fechaFinNivel;
          estadoParaDocumento = 'Graduado';
        } else {
          // Nivel activo: tratar como constancia
          graduacionCompleta = false;
          fechaGraduacion = null;
          estadoParaDocumento = estadoActual;
        }
      }
    }

    const nombreDocumento = graduacionCompleta ? nivelGraduacion : nivelActual;
    const candidatos = historialNiveles.filter(n => n?.nombre === nombreDocumento);
    const nivelDocumento = nivelEspecifico || (candidatos.length === 1 ? candidatos[0] : { nombre: nombreDocumento });
    const promedio = await calcularPromedioFinal(alumnoId, nivelDocumento, historialNiveles);

    // Determinar si el alumno tiene múltiples niveles
    // Caso 1: Tiene más de un nivel en el historial
    const tieneMultiplesNivelesHistorial = historialNiveles.length > 1;

    // Caso 2: Tiene un nivel completado en el historial y un nivel actual diferente
    const nivelCompletado = historialNiveles.find(n => n.estado === 'completado');
    const tieneNivelCompletadoYActual = nivelCompletado &&
      alumnoData.nivelActualId &&
      nivelCompletado.id !== alumnoData.nivelActualId &&
      alumnoData.nivel &&
      nivelCompletado.nombre !== alumnoData.nivel;

    // Caso 3: Está graduado y el nivel de graduación es diferente al nivel actual
    const tieneNivelGraduacionDiferente = graduacionCompleta &&
      nivelGraduacion &&
      (alumnoData.nivel || null) &&
      nivelGraduacion !== alumnoData.nivel;

    // Caso 4: Tiene un nivel completado en historial y un nivel activo actual (sin nivelActualId)
    const tieneNivelCompletadoYActivoSinId = nivelCompletado &&
      !alumnoData.nivelActualId &&
      alumnoData.nivel &&
      nivelCompletado.nombre !== alumnoData.nivel;

    const tieneMultiplesNiveles = tieneMultiplesNivelesHistorial ||
      tieneNivelCompletadoYActual ||
      tieneNivelGraduacionDiferente ||
      tieneNivelCompletadoYActivoSinId;

    return {
      folio,
      codigoVerificacion,
      promedio,
      nivelEspecifico: nivelEspecifico ? {
        id: nivelEspecifico.id,
        nombre: nivelEspecifico.nombre,
        estado: nivelEspecifico.estado
      } : null,
      graduacion: {
        completa: graduacionCompleta,
        nivel: nivelGraduacion,
        programa: programaGraduacion,
        fechaGraduacion,
        fechaIngresoNivel: fechaIngresoNivelGraduacion || fechaIngresoActual,
        fechaEgresoNivel: fechaEgresoNivelGraduacion || fechaEgresoActual
      },
      alumno: {
        id: alumnoDoc.id,
        nombreCompleto: alumnoData.nombre,
        nivel: graduacionCompleta ? nivelGraduacion : nivelActual,
        nivelActual,
        nivelGraduacion,
        programa: graduacionCompleta ? programaGraduacion : alumnoData.programa || null,
        programaActual: alumnoData.programa || null,
        fechaIngreso: graduacionCompleta ? (fechaIngresoNivelGraduacion || fechaIngresoActual) : fechaIngresoActual,
        fechaEgreso: graduacionCompleta ? (fechaEgresoNivelGraduacion || fechaEgresoActual) : fechaEgresoActual,
        fechaIngresoActual,
        fechaEgresoEstimadaActual: fechaEgresoActual,
        estado: estadoParaDocumento,
        estadoActual,
        fechaGraduacion,
        tieneMultiplesNiveles,
        historialNiveles
      }
    };
  } catch {
    return null;
  }
};
