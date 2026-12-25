import InstallApp from '../components/InstallApp';
import { useState } from 'react';
import { EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { Navigate, useLocation } from 'react-router-dom';
import { afterLogin } from '../utils/session';
import { useAuth } from '../contexts/AuthContext';
import classroomImage from '../assets/login-montessori-classroom.webp';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, logout, currentUser, userData } = useAuth();
  const { state } = useLocation();

  if (currentUser && userData) return <Navigate to={afterLogin(state?.from)} replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return;
    setError('');
    setLoading(true);

    const result = await login(email, password);
    // AuthProvider espera al perfil antes de entrar en el destino.
    if (result.success) return;
    setShowPassword(false);

    setError(result.error || 'Error al iniciar sesión');
    setLoading(false);
  };

  return (
    <main className="login-screen min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-white">
      <section className="login-brand-panel" aria-labelledby="portal-title">
        <div className="login-brand-copy">
          <img
            src="/images/lasc.png"
            width="112" height="112" alt="Asociación Montessori de México"
            className="h-[4.5rem] w-[4.5rem] object-contain min-[900px]:h-28 min-[900px]:w-28"
          />
          <div>
            <h1 id="portal-title" className="text-3xl font-bold tracking-[-0.035em] text-slate-900 dark:text-white min-[900px]:text-5xl">
              Portal de alumnos
            </h1>
            <p className="mt-1 text-xl font-bold tracking-[-0.025em] text-[#006b80] dark:text-cyan-300 min-[900px]:mt-2 min-[900px]:text-3xl">
              Certificación Montessori
            </p>
            <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300 min-[900px]:mt-3 min-[900px]:text-lg">
              Asociación Montessori de México A.C.
            </p>
          </div>
        </div>
        <picture>
          <source media="(min-width: 900px)" srcSet={classroomImage} />
          <img
            alt="" className="login-classroom-image"
            src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
            fetchPriority="high"
          />
        </picture>
      </section>

      <section className="login-form-panel" aria-labelledby="login-title">
        {currentUser ? (
          <div className="login-form-surface">
            <h2 id="login-title" className="text-2xl font-bold">No pudimos abrir tu perfil</h2>
            <p className="my-4" role="alert">Revisa tu conexión e inténtalo de nuevo. Si continúa el problema, solicita ayuda a la Asociación.</p>
            <div className="flex flex-wrap gap-4">
              <button type="button" className="min-h-12 rounded-xl bg-[#006b80] px-5 font-semibold text-white" onClick={() => window.location.reload()}>Reintentar</button>
              <button type="button" className="min-h-12 underline" onClick={async () => {
                const result = await logout();
                if (!result.success) setError(result.error);
              }}>Cerrar sesión</button>
            </div>
            {error && <p role="alert">{error}</p>}
          </div>
        ) : (
        <form className="login-form-surface" onSubmit={handleSubmit} aria-busy={loading}>
          <h2 id="login-title" className="text-3xl font-bold tracking-[-0.03em] text-slate-900 dark:text-white sm:text-4xl">
            Inicia sesión
          </h2>

          {error && (
            <div id="login-error" className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-900" role="alert">
              {error}
            </div>
          )}

          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100">
                Correo electrónico
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username" inputMode="email" autoCapitalize="none" spellCheck={false}
                aria-describedby={error ? 'login-error' : undefined}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="apple-input"
                placeholder="tu@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-slate-800 dark:text-slate-100">
                Contraseña
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-describedby={error ? 'login-error' : undefined}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="apple-input pr-14"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  className="apple-press absolute inset-y-1 right-1 flex w-11 items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                  aria-controls="password" aria-pressed={showPassword}
                  aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                >
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="apple-press mt-7 flex min-h-12 w-full items-center justify-center rounded-2xl bg-[#006b80] px-5 text-base font-bold text-white shadow-[0_10px_28px_rgba(0,151,178,0.2)] hover:bg-[#005366] disabled:cursor-wait disabled:opacity-60"
          >
            {loading ? 'Iniciando sesión…' : 'Iniciar sesión'}
          </button>
          <a href="https://certificacionmontessori.com/contact/" target="_blank" rel="noopener noreferrer"
            className="mt-3 flex min-h-11 items-center justify-center text-center text-sm font-semibold text-[#006b80] underline underline-offset-4 dark:text-cyan-300">
            ¿Necesitas ayuda para entrar?
          </a>
        </form>
        )}

        <div className="mt-6 text-center"><InstallApp /></div>

        <p className="mt-5 text-center text-xs font-medium text-slate-600 dark:text-slate-400">
          <a href="https://certificacionmontessori.com/privacy/" className="underline">Aviso de privacidad</a> · © {new Date().getFullYear()} AMMAC
        </p>
      </section>
    </main>
  );
};

export default Login;
