import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../contexts/NotificationContext';
import { completarCodigosAusentes } from '../../utils/regenerarCodigosVerificacion';

export default function RegenerarCodigos() {
  const { confirm } = useNotifications();
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState('');

  async function complete() {
    if (running || !await confirm(
      'Se añadirán códigos únicamente a los expedientes que tengan folio y no tengan código de verificación. No se reemplazarán los códigos actuales.',
      { title: 'Completar códigos faltantes', type: 'warning', confirmText: 'Completar', cancelText: 'Cancelar' },
    )) return;

    setRunning(true);
    setResult('');
    try {
      const { actualizados, conservados, sinFolio, errores } = await completarCodigosAusentes();
      setResult(`Códigos añadidos: ${actualizados}. Conservados: ${conservados}. Sin folio: ${sinFolio}. Errores: ${errores}.`);
    } catch {
      setResult('No se pudo consultar el registro. Revisa tu conexión y tus permisos.');
    } finally {
      setRunning(false);
    }
  }

  return (
    <section className="mx-auto max-w-2xl space-y-5 rounded-2xl bg-white p-6 text-slate-900 dark:bg-slate-800 dark:text-white">
      <Link to="/admin" className="font-semibold underline">Volver al panel</Link>
      <h1 className="text-2xl font-bold">Códigos de verificación</h1>
      <p>Completa los códigos faltantes de alumnos con folio asignado. Los QR que ya se entregaron se conservan. Este proceso no emite folios nuevos.</p>
      <button type="button" onClick={complete} disabled={running}
        className="min-h-12 rounded-xl bg-[#006579] px-5 font-semibold text-white disabled:opacity-60">
        {running ? 'Completando códigos…' : 'Completar códigos faltantes'}
      </button>
      <p role="status">{result}</p>
    </section>
  );
}
