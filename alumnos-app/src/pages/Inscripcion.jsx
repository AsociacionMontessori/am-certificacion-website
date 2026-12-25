import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { DocumentTextIcon } from '@heroicons/react/24/outline';
import { useAuth } from '../contexts/AuthContext';
import { useNotifications } from '../contexts/NotificationContext';

const Inscripcion = () => {
  const navigate = useNavigate();
  const { currentUser, userData } = useAuth();
  const [submitted, setSubmitted] = useState(false);
  const { success, error: showError } = useNotifications();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nombreCompleto: '',
    email: '',
    telefono: '',
    nivel: '',
    fechaIngreso: '',
    fechaEgresoEstimada: '',
    mailClassroom: '',
  });

  const niveles = [
    'Propedéutico',
    'Nido & Comunidad infantil',
    'Casa de Niños',
    'Taller',
    'Neuroeducación'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!currentUser || !userData || submitted || loading) return;
    if (!formData.nombreCompleto.trim() || !formData.telefono.trim()) {
      showError('Revisa tu nombre y teléfono.');
      return;
    }
    setLoading(true);

    try {
      // Crear documento en Firestore
      const inscripcionData = {
        creadoPor: currentUser.uid,
        nombre: formData.nombreCompleto.trim(),
        email: formData.email.trim(),
        telefono: formData.telefono.trim(),
        nivel: formData.nivel,
        fechaIngreso: formData.fechaIngreso ? new Date(formData.fechaIngreso) : null,
        fechaEgresoEstimada: formData.fechaEgresoEstimada ? new Date(formData.fechaEgresoEstimada) : null,
        mailClassroom: formData.mailClassroom || null,
        estadoInscripcion: 'Pendiente',
        fechaInscripcion: new Date(),
      };

      const [{ collection, addDoc }, { db }] = await Promise.all([
        import('firebase/firestore'), import('../config/data'),
      ]);
      await addDoc(collection(db, 'inscripciones'), inscripcionData);

      success('¡Inscripción enviada exitosamente! Te contactaremos pronto.');
      setSubmitted(true);
    } catch {
      showError('Error al enviar la inscripción. Por favor, intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 sm:p-8">
          <div className="mb-6">
            <DocumentTextIcon className="mb-4 h-8 w-8 text-[#007084] dark:text-cyan-300" aria-hidden="true" />
            <h1 className="text-2xl font-bold sm:text-3xl">
              {submitted ? 'Solicitud enviada' : userData ? 'Solicitud de inscripción' : 'Inscripción al diplomado'}
            </h1>
          </div>
          {!userData ? (
            <div className="space-y-5 text-base leading-relaxed">
              <p>Si ya tienes cuenta del portal, inicia sesión para enviar tu solicitud. No necesitas compartir tu contraseña de Classroom.</p>
              <Link to="/login" state={{ from: '/inscripcion' }}
                className="inline-flex min-h-12 items-center rounded-xl bg-[#006b80] px-5 font-semibold text-white">
                Iniciar sesión
              </Link>
              <h2 className="text-lg font-bold">¿Es tu primera inscripción?</h2>
              <p>Consulta los programas, precios y formas de pago en la página de la Asociación.</p>
              <a className="inline-flex min-h-11 items-center font-semibold text-[#006b80] underline dark:text-cyan-300"
                href="https://certificacionmontessori.com/diplomados/">Ver diplomados y precios →</a>
            </div>
          ) : submitted ? (
            <div role="status">
              <p>Recibimos tu solicitud. No hace falta que vuelvas a enviarla.</p>
              <Link className="mt-4 inline-flex min-h-11 items-center underline" to="/">Volver al portal</Link>
            </div>
          ) : (
          <form onSubmit={handleSubmit} aria-busy={loading} className="space-y-6">
            <p>Los campos marcados con * son obligatorios.</p>
            {/* Nombre Completo */}
            <div>
              <label htmlFor="nombreCompleto" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nombre y apellidos completos *
              </label>
              <input
                type="text"
                id="nombreCompleto" name="nombreCompleto" autoComplete="name"
                required
                value={formData.nombreCompleto}
                onChange={handleChange}
                placeholder="Ej: Juan Pérez García"
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              />
              <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                ⚠️ Escribe tu nombre y apellidos completos con cuidado: aparecerán en tu diploma
                exactamente como los escribas aquí (mayúsculas, acentos y orden incluidos).
              </p>
            </div>

            {/* Email */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Correo de contacto *
              </label>
              <input
                type="email"
                id="email" name="email" autoComplete="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="ejemplo@correo.com"
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              />
            </div>

            {/* Teléfono */}
            <div>
              <label htmlFor="telefono" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Teléfono de contacto *
              </label>
              <input
                type="tel"
                id="telefono" name="telefono" autoComplete="tel"
                required
                value={formData.telefono}
                onChange={handleChange}
                placeholder="Ej: 5512345678"
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              />
            </div>

            {/* Nivel */}
            <div>
              <label htmlFor="nivel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Nivel *
              </label>
              <select
                id="nivel" name="nivel"
                required
                value={formData.nivel}
                onChange={handleChange}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              >
                <option value="">Selecciona un nivel</option>
                {niveles.map((nivel) => (
                  <option key={nivel} value={nivel}>
                    {nivel}
                  </option>
                ))}
              </select>
            </div>

            {/* Fecha de ingreso */}
            <div>
              <label htmlFor="fechaIngreso" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fecha de ingreso *
              </label>
              <input
                type="date"
                id="fechaIngreso" name="fechaIngreso"
                required
                value={formData.fechaIngreso}
                onChange={handleChange}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              />
            </div>

            {/* Fecha estimada de egreso */}
            <div>
              <label htmlFor="fechaEgresoEstimada" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Fecha estimada de egreso *
              </label>
              <input
                type="date"
                id="fechaEgresoEstimada" name="fechaEgresoEstimada" min={formData.fechaIngreso || undefined}
                required
                value={formData.fechaEgresoEstimada}
                onChange={handleChange}
                className="w-full px-4 py-2.5 sm:py-3 text-sm sm:text-base border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue focus:border-blue transition-all duration-200"
              />
            </div>

            <div>
              <label htmlFor="mailClassroom" className="mb-2 block text-sm font-medium">Correo de Classroom (opcional)</label>
              <input id="mailClassroom" type="email" name="mailClassroom" autoComplete="off"
                value={formData.mailClassroom} onChange={handleChange} className="apple-input" />
              <p className="mt-2 text-sm">No compartas tu contraseña. Consulta el <a className="underline" href="https://certificacionmontessori.com/privacy/" target="_blank" rel="noopener noreferrer">aviso de privacidad</a>.</p>
            </div>

            {/* Botones */}
            <div className="flex flex-col sm:flex-row justify-end gap-3 sm:gap-4 pt-4">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-6 py-2.5 sm:py-3 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-sm sm:text-base font-medium"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 sm:py-3 bg-[#006b80] text-white rounded-lg hover:bg-[#005469] disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm sm:text-base font-medium shadow-sm hover:shadow-md"
              >
                {loading ? 'Enviando...' : 'Enviar Inscripción'}
              </button>
            </div>
          </form>
          )}
        </div>
      </div>
    </main>
  );
};

export default Inscripcion;
