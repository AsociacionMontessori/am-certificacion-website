import { useState } from 'react';
import { formatearValorCalificacion, resumirCalificaciones, normalizarTexto, resolverNivelNota } from '../utils/calificaciones';

const mostrarPromedio = valor => valor === null ? 'Sin promedio' : valor.toFixed(2);

function agrupar(registros, niveles) {
  const grupos = new Map();
  for (const registro of registros) {
    const { id, nombre } = resolverNivelNota(registro, niveles);
    const clave = id ? 'id:' + id : 'nombre:' + normalizarTexto(nombre);
    if (!grupos.has(clave)) {
      const iguales = niveles.filter(n => n && normalizarTexto(n.nombre) === normalizarTexto(nombre));
      const indice = iguales.findIndex(n => n.id === id);
      let titulo = nombre || 'Sin nivel asignado';
      if (iguales.length > 1) {
        titulo += indice === -1 ? ' · Sin inscripción identificada' : ' · Inscripción ' + (indice + 1);
      }
      grupos.set(clave, { clave, titulo, registros: [] });
    }
    grupos.get(clave).registros.push(registro);
  }
  return [...grupos.values()].sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));
}

function Nota({ valor }) {
  const nota = formatearValorCalificacion(valor);
  if (typeof nota === 'number') {
    return <span className="text-xl font-bold tabular-nums text-slate-900 dark:text-white">{nota}</span>;
  }
  const estilo = nota === 'Cursando'
    ? 'bg-sky-100 text-sky-900 dark:bg-sky-900/60 dark:text-sky-100'
    : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200';
  return <span className={'rounded-full px-3 py-1 text-sm font-semibold ' + estilo}>{nota}</span>;
}

function BloqueNivel({ grupo, mostrarMedia }) {
  const periodos = new Map();
  for (const registro of grupo.registros) {
    const periodo = String(registro.periodo ?? '').trim();
    if (!periodos.has(periodo)) periodos.set(periodo, []);
    periodos.get(periodo).push(registro);
  }
  return (
    <section className="dashboard-panel p-4 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-xl font-bold">{grupo.titulo}</h2>
        {mostrarMedia && <p className="font-semibold">Promedio del nivel: {mostrarPromedio(resumirCalificaciones(grupo.registros).promedio)}</p>}
      </div>
      {[...periodos].sort(([a], [b]) => b.localeCompare(a, 'es', { numeric: true })).map(([periodo, filas]) => (
        <div key={periodo} className="mt-3">
          {(periodo || periodos.size > 1) && (
            <div className="flex flex-wrap justify-between gap-2 py-2 text-sm text-slate-600 dark:text-slate-300">
              <h3 className="text-sm font-semibold">{periodo || 'Sin período asignado'}</h3>
              <p>Promedio del período: {mostrarPromedio(resumirCalificaciones(filas).promedio)}</p>
            </div>
          )}
          <ul className="divide-y divide-slate-200 border-t border-slate-200 dark:divide-white/10 dark:border-white/10">
            {filas.sort((a, b) => String(a.materia).localeCompare(String(b.materia), 'es')).map(fila => (
              <li key={fila.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <span className="font-medium">{fila.materia || 'Materia sin nombre'}</span>
                <Nota valor={fila.calificacion} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

export default function ResumenAcademico({ registros, niveles }) {
  const [filtro, setFiltro] = useState('');
  const grupos = agrupar(registros, Array.isArray(niveles) ? niveles : []);
  const seleccionado = grupos.find(g => g.clave === filtro);
  const { promedio, evaluadas, cursando, pendientes } = resumirCalificaciones(seleccionado?.registros || registros);

  return (
    <div className="student-page space-y-6 [overflow-wrap:anywhere]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1>Calificaciones</h1>
        {grupos.length > 1 && (
          <select aria-label="Filtrar por nivel" value={filtro} onChange={e => setFiltro(e.target.value)}
            className="min-h-11 max-w-full rounded-2xl border border-slate-300 px-4 dark:bg-slate-900">
            <option value="">Todos los niveles</option>
            {grupos.map(g => <option key={g.clave} value={g.clave}>{g.titulo}</option>)}
          </select>
        )}
      </div>
      {!registros.length ? <p className="dashboard-panel p-6">Aún no hay calificaciones registradas.</p> : (
        <>
          <section aria-live="polite" className="dashboard-panel p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <h2 className="text-base font-semibold">{seleccionado ? 'Promedio del nivel' : 'Promedio general'}</h2>
                <p className="mt-1 text-3xl font-bold tabular-nums text-cyan-800 dark:text-sky-300">
                  {mostrarPromedio(promedio)}
                  {promedio !== null && <span className="text-base font-medium text-slate-500 dark:text-slate-300"> / 10</span>}
                </p>
              </div>
              <dl className="grid w-full grid-cols-3 gap-3 text-center sm:w-auto sm:gap-8">
                {[['Evaluadas', evaluadas], ['Cursando', cursando], ['Por cursar', pendientes]].map(([label, total]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">{label}</dt>
                    <dd className="text-2xl font-bold tabular-nums">{total}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <p className="mt-4 border-t border-slate-200 pt-4 text-sm text-slate-600 dark:border-white/10 dark:text-slate-300">
              Solo cuentan las materias evaluadas. Los estados «Por cursar» (0) y «Cursando» (1) no afectan tu promedio.
            </p>
          </section>
          {(seleccionado ? [seleccionado] : grupos).map(grupo => (
            <BloqueNivel key={grupo.clave} grupo={grupo} mostrarMedia={!seleccionado && grupos.length > 1} />
          ))}
        </>
      )}
    </div>
  );
}
