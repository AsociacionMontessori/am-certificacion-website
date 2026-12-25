import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../../config/data';

// A stored verification code is not derivable from a profile. Check whether
// it is present; never recompute it or display it in a roster.
export default function DiagnosticoCodigos() {
  const [result, setResult] = useState(null);
  useEffect(() => {
    let active = true;
    getDocs(collection(db, 'alumnos')).then(snapshot => {
      if (!active) return;
      const missing = [];
      let noFolio = 0;
      snapshot.forEach(record => {
        const data = record.data();
        if (!data.folioCertificado) noFolio++;
        else if (!data.codigoVerificacion) missing.push({ id: record.id, name: data.nombre || 'Sin nombre' });
      });
      setResult({ total: snapshot.size, noFolio, missing });
    }).catch(() => { if (active) setResult({ error: true }); });
    return () => { active = false; };
  }, []);

  return (
    <section className="mx-auto max-w-2xl space-y-4 rounded-2xl bg-white p-6 text-slate-900 dark:bg-slate-800 dark:text-white">
      <Link className="underline" to="/admin">Volver al panel</Link>
      <h1 className="text-2xl font-bold">Estado de los códigos de verificación</h1>
      {!result ? <p role="status">Consultando…</p> : result.error ? (
        <p role="alert">No se pudo consultar el registro. Inténtalo de nuevo.</p>
      ) : (
        <>
          <p>Expedientes: {result.total}. Sin folio: {result.noFolio}. Con folio y sin código: {result.missing.length}.</p>
          <ul className="divide-y">
            {result.missing.map(item => (
              <li key={item.id} className="py-3">
                <Link className="underline" to={'/admin/alumno/' + encodeURIComponent(item.id)}>{item.name}</Link>
              </li>
            ))}
          </ul>
          {result.missing.length > 0 && <Link className="font-semibold underline" to="/admin/regenerar-codigos">Completar códigos faltantes</Link>}
        </>
      )}
    </section>
  );
}
