import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import LoadingSpinner from '../components/LoadingSpinner';
import ResumenAcademico from '../components/ResumenAcademico';

const Calificaciones = () => {
  const { currentUser, userData } = useAuth();
  const uid = currentUser?.uid;
  const [resultado, setResultado] = useState(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!uid) return;
    let vigente = true;
    const consulta = query(collection(db, 'calificaciones'), where('alumnoId', '==', uid));
    getDocs(consulta).then(snapshot => {
      if (!vigente) return;
      const registros = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setResultado({ uid, registros });
    }).catch(() => {
      if (vigente) setResultado({ uid, error: true });
    });
    return () => { vigente = false; };
  }, [uid, intento]);

  if (!uid || resultado?.uid !== uid) {
    return <LoadingSpinner size="lg" variant="montessori" message="Cargando calificaciones…" className="h-64" />;
  }

  if (resultado.error) {
    return (
      <div role="alert" className="dashboard-panel p-6">
        <p>No se pudieron cargar tus calificaciones. Revisa tu conexión e inténtalo de nuevo.</p>
        <button type="button" className="mt-4 min-h-11 rounded-xl bg-blue px-4 font-semibold text-white"
          onClick={() => { setResultado(null); setIntento(n => n + 1); }}>
          Reintentar
        </button>
      </div>
    );
  }

  return <ResumenAcademico key={uid} registros={resultado.registros} niveles={userData?.niveles} />;
};

export default Calificaciones;
