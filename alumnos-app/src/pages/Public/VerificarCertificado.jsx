import { useState, useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { verificarCertificado } from '../../services/verification';
import { formatearFechaLarga } from '../../utils/formatearFecha';
import { ShieldCheckIcon } from '@heroicons/react/24/outline';

const VerificarCertificado = () => {
  const { folio, codigo, id } = useParams();
  const [query] = useSearchParams();
  const [manual, setManual] = useState(null);
  // Keep existing QR paths and old printed query-string URLs working.
  // Manually entered data stays in this view and out of browser history.
  const folioParam = manual?.folio || folio || query.get('folio');
  const codigoParam = manual?.codigo || codigo || query.get('t');
  const ready = Boolean(folioParam && codigoParam);
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!ready) return;
    let active = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    verificarCertificado(folioParam, codigoParam, controller.signal).then(value => {
      clearTimeout(timer);
      if (active) setResult({ folioParam, codigoParam, attempt, value });
    });
    return () => {
      active = false;
      clearTimeout(timer);
      controller.abort();
    };
  }, [folioParam, codigoParam, ready, attempt]);

  const resultado = result?.folioParam === folioParam && result?.codigoParam === codigoParam &&
    result?.attempt === attempt ? result.value : null;

  return (
    <main className="verification-sheet min-h-screen bg-slate-50 px-4 py-8 text-slate-900 dark:bg-gray-900 dark:text-slate-100 sm:py-14">
      <div className="mx-auto max-w-xl overflow-hidden rounded-3xl bg-white shadow-lg">
        <header className="bg-[#006579] px-6 py-8 text-center text-white">
          <h1 className="text-2xl font-bold">Verificación de certificado</h1>
          <p className="mt-2 text-sm">Asociación Montessori de México A.C.</p>
        </header>
        <div className="p-6 text-center sm:p-9" aria-live="polite">
          {!ready ? (
            <form className="space-y-5 text-left" onSubmit={event => {
              event.preventDefault();
              const values = new FormData(event.currentTarget);
              const reference = values.get('folio').trim();
              const code = values.get('codigo').trim();
              if (reference && code) setManual({ folio: reference, codigo: code });
            }}>
              <p>Escanea el QR o escribe los datos impresos en el documento. Las calificaciones y el expediente solo se muestran en el portal con acceso autorizado.</p>
              <label className="block font-semibold">Folio
                <input required name="folio" maxLength={100} autoComplete="off" defaultValue={folioParam || ''}
                  className="mt-1 block min-h-12 w-full rounded-xl border border-slate-500 bg-white px-3 dark:text-white" />
              </label>
              <label className="block font-semibold">Código de verificación
                <input required name="codigo" maxLength={128} autoComplete="off" autoCapitalize="characters"
                  className="mt-1 block min-h-12 w-full rounded-xl border border-slate-500 bg-white px-3 dark:text-white" />
              </label>
              <button className="min-h-12 w-full rounded-xl bg-[#006579] px-5 font-semibold text-white">Verificar documento</button>
              <Link className="inline-flex min-h-11 items-center font-semibold underline" to="/login">Entrar al portal de alumnos</Link>
            </form>
          ) : !resultado ? (
            <p role="status">Consultando el certificado…</p>
          ) : resultado.status === 'valid' && (!id || resultado.alumno.id === id) ? (
            <div className="space-y-6">
              <ShieldCheckIcon className="mx-auto h-14 w-14 text-emerald-800 dark:text-emerald-300" aria-hidden="true" />
              <h2 className="text-2xl font-bold text-emerald-800 dark:text-emerald-300">Certificado válido</h2>
              <dl className="space-y-4 break-words rounded-2xl bg-gray-50 p-6 text-left">
                  <div>
                    <dt className="text-sm font-medium text-gray-600">Nombre completo</dt>
                    <dd className="text-lg font-semibold text-gray-900 mt-1">
                      {resultado.alumno.nombre}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-600">Nivel</dt>
                    <dd className="text-lg text-gray-900 mt-1">{resultado.alumno.nivel}</dd>
                  </div>
                  {resultado.alumno.fechaGraduacion && (
                    <div>
                      <dt className="text-sm font-medium text-gray-600">Fecha de graduación</dt>
                      <dd className="text-sm text-gray-900 mt-1">
                        {formatearFechaLarga(resultado.alumno.fechaGraduacion)}
                      </dd>
                    </div>
                  )}
                  {resultado.alumno.nivelActual && resultado.alumno.nivelActual !== resultado.alumno.nivel && (
                    <div>
                      <dt className="text-sm font-medium text-gray-600">Nivel actual</dt>
                      <dd className="text-sm text-gray-900 mt-1">{resultado.alumno.nivelActual}</dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-sm font-medium text-gray-600">Estado</dt>
                    <dd className="mt-1">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        resultado.alumno.estado === 'Graduado'
                          ? 'bg-emerald-100 text-emerald-900'
                          : 'bg-[#006579] text-white'
                      }`}>
                        {resultado.alumno.estado}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm font-medium text-gray-600">Folio</dt>
                    <dd className="text-sm font-mono text-gray-900 mt-1">{folioParam}</dd>
                  </div>
              </dl>
              <button type="button" onClick={() => window.print()}
                className="inline-flex min-h-12 items-center rounded-xl bg-[#006579] px-5 font-semibold text-white print:hidden">
                Imprimir verificación
              </button>
            </div>
          ) : resultado.status === 'retry' ? (
            <div className="space-y-4">
              <h2 className="text-xl font-bold">Verificación pendiente</h2>
              <p>{resultado.message}</p>
              <button type="button" onClick={() => setAttempt(value => value + 1)}
                className="min-h-12 rounded-xl bg-[#006579] px-6 font-semibold text-white">Reintentar</button>
            </div>
          ) : (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-rose-800 dark:text-rose-300">Certificado no verificado</h2>
              <p>El folio y el código no corresponden a un certificado vigente. Verifica el enlace o vuelve a escanear el código QR original.</p>
            </div>
          )}
          {ready && (
            <div className="mt-5 print:hidden">
              {manual ? (
                <button type="button" className="min-h-11 font-semibold underline" onClick={() => {
                  setManual(null);
                  setResult(null);
                }}>Verificar otro documento</button>
              ) : (
                <Link to="/verificar" className="inline-flex min-h-11 items-center font-semibold underline">Verificar otro documento</Link>
              )}
            </div>
          )}
        </div>
        <footer className="border-t p-4 text-center">
          <a className="inline-flex min-h-11 items-center font-semibold text-[#006579] dark:text-cyan-200 underline"
            href="https://certificacionmontessori.com/contact/">Contactar a la Asociación</a>
        </footer>
      </div>
    </main>
  );
};

export default VerificarCertificado;
