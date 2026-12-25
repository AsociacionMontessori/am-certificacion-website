import { deleteApp, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  inMemoryPersistence,
  initializeAuth,
  updateProfile,
} from 'firebase/auth';
import { collection, doc, getDocFromServer, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { getMateriasPorNivel } from '../data/materiasPorNivel';
import { buildNivelEntry } from '../utils/alumnos';
import { generarFolio, generarCodigoVerificacion } from './certificadoService';

const perfiles = {
  alumno: 'alumnos',
  directivo: 'directivos',
  catedratico: 'catedraticos',
  grupos: 'grupos',
};

function prepararAlumno(batch, user, { nombre, email, ...datosAdicionales }) {
  const fechaIngresoFirestore = datosAdicionales.fechaIngreso
    ? new Date(datosAdicionales.fechaIngreso)
    : serverTimestamp();
  const fechaIngresoNivel = datosAdicionales.fechaIngreso
    ? new Date(datosAdicionales.fechaIngreso)
    : new Date();

  // 3. Crear documento en Firestore en la colección 'alumnos'
  const alumnoData = {
    nombre: nombre || '',
    email: email,
    matricula: datosAdicionales.matricula || null,
    emailContacto: datosAdicionales.emailContacto || null,
    telefono: datosAdicionales.telefono || null,
    nivel: datosAdicionales.nivel || null,
    nivelActualId: null,
    niveles: [],
    fechaIngreso: fechaIngresoFirestore,
    fechaEgresoEstimada: datosAdicionales.fechaEgresoEstimada ? new Date(datosAdicionales.fechaEgresoEstimada) : null,
    estado: datosAdicionales.estado || 'Activo',
    mailClassroom: datosAdicionales.mailClassroom || null,
    fechaCreacion: serverTimestamp(),
    creadoPor: auth.currentUser.uid,
  };

  // Emitir folio y código de verificación desde la creación: sin ellos las
  // reglas de Firestore bloquean el acceso público a certificado/constancia
  const folioCertificado = generarFolio(user.uid);
  alumnoData.folioCertificado = folioCertificado;
  alumnoData.codigoVerificacion = generarCodigoVerificacion(user.uid, folioCertificado);
  alumnoData.fechaEmisionCertificado = serverTimestamp();

  if (datosAdicionales.nivel) {
    const nivelInicial = buildNivelEntry({
      nombre: datosAdicionales.nivel,
      estado: 'activo',
      fechaInicio: fechaIngresoNivel
    });
    alumnoData.nivelActualId = nivelInicial.id;
    alumnoData.niveles = [nivelInicial];
  }

  batch.set(doc(db, 'alumnos', user.uid), alumnoData);
  if (!datosAdicionales.nivel) return;
  for (const materia of getMateriasPorNivel(datosAdicionales.nivel)) {
    batch.set(doc(collection(db, 'materias')), {
      alumnoId: user.uid, nombre: materia, nivel: datosAdicionales.nivel,
      fechaInicio: null, fechaFin: null, profesor: null, aula: null, horario: null,
      estado: 'Pendiente', fechaCreacion: serverTimestamp(), fechaActualizacion: serverTimestamp(),
    });
  }
}

// La identidad temporal no sustituye la sesión del operador. Firestore conserva
// el usuario administrador y valida el lote; no se persisten contraseñas.
async function crearCuenta(rol, datos) {
  const operador = auth.currentUser;
  const denegado = { success: false, error: 'Se necesita una sesión de administrador activa.' };
  if (!operador || !Object.hasOwn(perfiles, rol)) return denegado;
  let app;
  let creada = false;
  try {
    const perfil = await getDocFromServer(doc(db, 'admins', operador.uid));
    if (!perfil.exists() || perfil.data().activo === false || auth.currentUser !== operador) return denegado;
    app = initializeApp(auth.app.options, 'alta-' + crypto.randomUUID());
    const temporal = initializeAuth(app, { persistence: inMemoryPersistence });
    const email = datos.email.trim();
    const nombre = datos.nombre?.trim() || '';
    const { user } = await createUserWithEmailAndPassword(temporal, email, datos.password);
    creada = true;
    if (nombre) await updateProfile(user, { displayName: nombre });
    if (auth.currentUser !== operador) throw new Error('Sesión cambiada');
    const batch = writeBatch(db);
    if (rol === 'alumno') {
      prepararAlumno(batch, user, { ...datos, email, nombre });
    } else {
      batch.set(doc(db, perfiles[rol], user.uid), {
        nombre, email, rol, activo: true, fechaCreacion: serverTimestamp(),
        ...(rol === 'grupos' ? { alumnosAsignados: [] } : {}),
      });
    }
    await batch.commit();
    return { success: true, uid: user.uid };
  } catch (error) {
    if (creada) {
      // Auth y Firestore no comparten transacción. No repetir un alta incierta.
      return { success: false, error: 'La cuenta existe, pero no se confirmó el perfil. Revisa el alta antes de volver a intentarlo.' };
    }
    const mensaje = {
      'auth/email-already-in-use': 'Ya existe una cuenta con ese correo. Revisa la ficha antes de continuar.',
      'auth/invalid-email': 'Revisa el formato del correo.',
      'auth/weak-password': 'Usa una contraseña más larga.',
      'auth/network-request-failed': 'No pudimos confirmar el alta. Revisa tu conexión y comprueba si ya existe la cuenta.',
    }[error.code];
    return { success: false, error: mensaje || 'No se pudo confirmar el alta. Verifica el estado de la cuenta.' };
  } finally {
    if (app) await deleteApp(app);
  }
}

export const crearUsuarioAlumno = datos => crearCuenta('alumno', datos);
export const crearUsuarioDirectivo = datos => crearCuenta('directivo', datos);
export const crearUsuarioCatedratico = datos => crearCuenta('catedratico', datos);
export const crearUsuarioGrupos = datos => crearCuenta('grupos', datos);
