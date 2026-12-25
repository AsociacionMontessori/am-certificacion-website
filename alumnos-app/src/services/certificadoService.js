import { notasDelNivel, resumirCalificaciones } from '../utils/calificaciones';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

/**
 * Genera un hash simple compatible con navegador
 */
const hashString = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash).toString(16).toUpperCase();
};

/**
 * Genera un folio único para el certificado
 */
export const generarFolio = (alumnoId) => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  const idSegment = (alumnoId || 'ALM')
    .toString()
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .slice(-4)
    .padStart(4, '0');
  return `CERT-${timestamp.toString(36).toUpperCase().substring(0, 6)}-${random}-${idSegment}`;
};

/**
 * Genera un código de verificación único (determinístico)
 */
export const generarCodigoVerificacion = (alumnoId, folio) => {
  const data = `${alumnoId}-${folio}`;
  const hash = hashString(data);
  // Asegurar que siempre tenga 16 caracteres
  let codigo = hash.substring(0, 16).toUpperCase();
  if (codigo.length < 16) {
    codigo = codigo.padEnd(16, '0');
  }
  return codigo;
};

/**
 * Calcula el promedio final del alumno
 */
export const calcularPromedioFinal = async (alumnoId, nivel, historial) => {
  try {
    const calificacionesQuery = query(
      collection(db, 'calificaciones'),
      where('alumnoId', '==', alumnoId)
    );
    const querySnapshot = await getDocs(calificacionesQuery);

    const registros = querySnapshot.docs.map(doc => doc.data());
    return resumirCalificaciones(notasDelNivel(registros, nivel, historial)).promedio;
  } catch (error) {
    console.error('Error al calcular promedio:', error);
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

    // Si ya tiene folio, usar ese
    let folio = alumnoData.folioCertificado;
    let codigoVerificacion = alumnoData.codigoVerificacion;
    // Si no tiene folio, generar uno nuevo
    if (!folio) {
      folio = generarFolio(alumnoId);
      // Generar código para el nuevo folio
      codigoVerificacion = generarCodigoVerificacion(alumnoId, folio);
    } else {
      // Si tiene folio, validar que el código sea correcto (determinístico)
      const codigoEsperado = generarCodigoVerificacion(alumnoId, folio);
      const codigoActual = codigoVerificacion?.trim().toUpperCase();

      // Si el código no existe o no coincide con el determinístico, regenerarlo
      if (!codigoVerificacion || codigoActual !== codigoEsperado) {
        codigoVerificacion = codigoEsperado;
      }
    }

    // Solo intentar guardar si hay cambios y el usuario está autenticado
    // Para usuarios no autenticados, simplemente usar los valores existentes o generados
    const necesitaGuardarFolio = !alumnoData.folioCertificado;
    const codigoActual = alumnoData.codigoVerificacion?.trim().toUpperCase();
    const codigoEsperado = codigoVerificacion.trim().toUpperCase();
    const necesitaGuardarCodigo = !alumnoData.codigoVerificacion || codigoActual !== codigoEsperado;

    // Verificar si hay usuario autenticado
    const auth = getAuth();
    const usuarioAutenticado = auth.currentUser != null;

    if ((necesitaGuardarFolio || necesitaGuardarCodigo) && usuarioAutenticado) {
      const updateData = {};
      if (necesitaGuardarFolio) {
        updateData.folioCertificado = folio;
        updateData.fechaEmisionCertificado = serverTimestamp();
      }
      if (necesitaGuardarCodigo) {
        updateData.codigoVerificacion = codigoVerificacion;
        updateData.fechaActualizacionCodigo = serverTimestamp();
      }

      // Guardar en Firestore solo si el usuario está autenticado
      try {
        await updateDoc(doc(db, 'alumnos', alumnoId), updateData);
      } catch (error) {
        console.warn('⚠️ No se pudo guardar código de verificación (usuario no autenticado o sin permisos):', error);
        // No es crítico si no se puede guardar para usuarios no autenticados
        // Los valores generados se usarán para mostrar el certificado
      }
    } else if (necesitaGuardarFolio || necesitaGuardarCodigo) {
      // Si necesita guardar pero no hay usuario autenticado, solo loguear
      console.warn('⚠️ Certificado necesita actualización pero el usuario no está autenticado. Usando valores generados.');
    }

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
  } catch (error) {
    console.error('Error al obtener certificado:', error);
    return null;
  }
};

const VERIFICAR_CERTIFICADO_URL =
  import.meta.env.VITE_VERIFICAR_CERTIFICADO_URL ||
  'https://us-central1-certificacionmontessori.cloudfunctions.net/verificarCertificadoPublico';

/**
 * F-01 — Verificación pública vía Cloud Function. Se usa por defecto.
 * Si la Function no responde (red caída, 404 mientras está desplegándose,
 * 5xx), `verificarCertificado` cae al método legacy de getDocs/Firestore
 * para no romper la verificación durante la transición.
 */
const verificarCertificadoViaFunction = async (folio, codigo) => {
  const response = await fetch(VERIFICAR_CERTIFICADO_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ folio, codigoVerificacion: codigo }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 429) {
      return { valido: false, error: 'Demasiadas verificaciones. Intenta en unos minutos.' };
    }
    // 5xx o estructura inesperada: caemos al legacy
    const err = new Error(data?.error || `Function devolvió ${response.status}`);
    err.fallbackEligible = response.status >= 500 || response.status === 404;
    throw err;
  }
  return data;
};

/**
 * Verifica un certificado usando el folio y código
 */
export const verificarCertificado = async (folio, codigoVerificacion) => {
  try {
    // Normalizar parámetros
    const folioNormalizado = folio?.trim().toUpperCase();
    const codigoNormalizado = codigoVerificacion?.trim().toUpperCase();

    if (!folioNormalizado || !codigoNormalizado) {
      console.error('❌ Parámetros inválidos en verificación de certificado');
      return { valido: false, error: 'Folio o código de verificación inválido' };
    }

    // Intento 1: Cloud Function pública (F-01).
    try {
      const result = await verificarCertificadoViaFunction(folioNormalizado, codigoNormalizado);
      if (result && (result.valido === true || result.valido === false)) {
        return result;
      }
    } catch (fnErr) {
      // Solo cae al legacy si el error sugiere indisponibilidad temporal de la Function.
      // Errores de validación (folio/código inválido) ya vinieron como respuesta válida.
      if (!fnErr.fallbackEligible && fnErr.name !== 'TypeError') {
        console.warn('verificarCertificado: Function devolvió error no-fallback:', fnErr.message);
        return { valido: false, error: fnErr.message || 'Error al verificar el certificado' };
      }
      console.warn('verificarCertificado: cae a legacy por:', fnErr.message);
    }

    // Intento 2 (legacy): consulta directa Firestore. Funciona mientras
    // `firestore.rules` siga teniendo `allow list: if true` en `alumnos`.
    // Se eliminará cuando F-01 quede cerrado en producción.
    const alumnosQuery = query(
      collection(db, 'alumnos'),
      where('folioCertificado', '==', folioNormalizado)
    );

    const querySnapshot = await getDocs(alumnosQuery);

    if (querySnapshot.empty) {
      console.error('❌ No se encontró certificado con ese folio:', folioNormalizado);
      return { valido: false, error: 'No se encontró un certificado con ese folio' };
    }

    // Verificar que el código coincida
    const alumnoDoc = querySnapshot.docs[0];
    const alumnoData = alumnoDoc.data();
    const codigoGuardado = alumnoData.codigoVerificacion?.trim().toUpperCase();

    if (!codigoGuardado) {
      console.error('❌ El documento no tiene código de verificación guardado');
      return { valido: false, error: 'El certificado no tiene código de verificación. Contacte al administrador.' };
    }

    if (codigoGuardado !== codigoNormalizado) {
      console.error('❌ Los códigos no coinciden en verificación');
      return { valido: false, error: 'El código de verificación no coincide con el folio proporcionado' };
    }
    const graduacionDoc = await getDoc(doc(db, 'graduacion', alumnoDoc.id));
    const graduacionDataRaw = graduacionDoc.exists() ? graduacionDoc.data() : null;
    const graduacionCompleta = Boolean(graduacionDataRaw?.progresoCompleto);
    const nivelGraduacion = graduacionDataRaw?.nivelGraduacion || alumnoData.nivel || null;

    return {
      valido: true,
      alumno: {
        id: alumnoDoc.id,
        nombre: alumnoData.nombre,
        nivel: graduacionCompleta ? nivelGraduacion : alumnoData.nivel,
        nivelActual: alumnoData.nivel,
        nivelGraduacion,
        fechaIngreso: graduacionCompleta
          ? ensureDate(graduacionDataRaw?.fechaIngresoNivel) || ensureDate(alumnoData.fechaIngreso)
          : ensureDate(alumnoData.fechaIngreso),
        fechaEgreso: graduacionCompleta
          ? ensureDate(graduacionDataRaw?.fechaEgresoNivel) || ensureDate(alumnoData.fechaEgresoEstimada || alumnoData.fechaEgreso)
          : ensureDate(alumnoData.fechaEgresoEstimada || alumnoData.fechaEgreso),
        estado: graduacionCompleta ? 'Graduado' : alumnoData.estado || 'Activo',
        fechaGraduacion: ensureDate(graduacionDataRaw?.fechaGraduacion)
      }
    };
  } catch (error) {
    console.error('❌ Error al verificar certificado:', error);
    console.error('Detalles del error:', {
      code: error.code,
      message: error.message,
      stack: error.stack
    });

    // Proporcionar mensajes de error más específicos
    let mensajeError = 'Error al verificar el certificado';
    if (error.code === 'permission-denied') {
      mensajeError = 'No tienes permisos para verificar este certificado. Por favor, contacta al administrador.';
    } else if (error.code === 'unavailable') {
      mensajeError = 'El servicio no está disponible en este momento. Por favor, intenta más tarde.';
    } else {
      mensajeError = error.message || 'Error desconocido al verificar el certificado';
    }

    return { valido: false, error: mensajeError };
  }
};

