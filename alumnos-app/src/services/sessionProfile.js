import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from '../config/data';

// La prioridad reproduce la administración del portal. No usar perfiles
// en caché ni confiar en el rol que pueda venir dentro del documento.
const roles = [
  ['admins', 'admin'],
  ['directivos', 'directivo'],
  ['catedraticos', 'catedratico'],
  ['grupos', 'grupos'],
  ['alumnos', 'alumno'],
];

export async function loadProfile(user, isCurrent) {
  for (const [collection, rol] of roles) {
    if (!isCurrent()) return null;
    const record = await getDocFromServer(doc(db, collection, user.uid));
    if (!record.exists()) continue;
    const data = record.data();
    if (rol !== 'alumno' && Object.hasOwn(data, 'activo') && data.activo !== true) return null;
    return { ...data, id: record.id, rol };
  }
  return null;
}
