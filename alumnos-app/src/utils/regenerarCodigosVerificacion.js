import { collection, getDocs, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/data';
import { generarCodigoVerificacion } from '../services/certificadoService';

// Mantenimiento explícito por un administrador. No reemplazar códigos de QR
// existentes, incluso si dos operadores abren el panel al mismo tiempo.
export async function completarCodigosAusentes() {
  const records = await getDocs(collection(db, 'alumnos'));
  const counts = { actualizados: 0, sinFolio: 0, conservados: 0, errores: 0 };
  for (const record of records.docs) {
    const data = record.data();
    if (!data.folioCertificado) {
      counts.sinFolio++;
    } else if (data.codigoVerificacion) {
      counts.conservados++;
    } else {
      try {
        const outcome = await runTransaction(db, async transaction => {
          const fresh = await transaction.get(record.ref);
          if (!fresh.exists() || !fresh.data().folioCertificado) return 'sinFolio';
          if (fresh.data().codigoVerificacion) return 'conservados';
          transaction.update(record.ref, {
            codigoVerificacion: generarCodigoVerificacion(),
            fechaActualizacionCodigo: serverTimestamp(),
          });
          return 'actualizados';
        });
        counts[outcome]++;
      } catch {
        counts.errores++;
      }
    }
  }
  return counts;
}
