const loginMessages = {
  'auth/network-request-failed': 'Revisa tu conexión a internet y vuelve a intentarlo.',
  'auth/too-many-requests': 'Hubo varios intentos. Espera unos minutos antes de volver a entrar.',
  'auth/invalid-email': 'Revisa el formato del correo electrónico.',
};

// Dar la misma respuesta tanto si la cuenta existe como si no.
export function loginMessage(code) {
  return Object.hasOwn(loginMessages, code) ? loginMessages[code]
    : 'No pudimos iniciar sesión. Revisa tu correo y contraseña e inténtalo de nuevo.';
}

// Solo se conservan destinos internos conocidos, nunca parámetros privados.
const destinations = new Set(['/', '/expediente', '/calendario', '/calificaciones',
  '/graduacion', '/inscripcion', '/admin']);
export const afterLogin = path => destinations.has(path) ? path : '/';

export function initialTheme() {
  try {
    const saved = window.localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Navegadores sin almacenamiento persistente.
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme) {
  const classes = document.documentElement.classList;
  classes.toggle('dark', theme === 'dark');
  classes.toggle('light', theme !== 'dark');
}
