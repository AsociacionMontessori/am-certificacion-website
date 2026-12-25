/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { loginMessage } from '../utils/session';
import LoadingSpinner from '../components/LoadingSpinner';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
};

const empty = { currentUser: null, userData: null, loading: false };

async function login(email, password) {
  try {
    const { user } = await signInWithEmailAndPassword(auth, email.trim(), password);
    return { success: true, user };
  } catch (error) {
    return { success: false, error: loginMessage(error.code) };
  }
}

async function logout() {
  try {
    await signOut(auth);
    return { success: true };
  } catch {
    return { success: false, error: 'No se pudo cerrar la sesión. Inténtalo de nuevo.' };
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ ...empty, loading: true });

  useEffect(() => {
    let generation = 0;
    const unsubscribe = onAuthStateChanged(auth, async user => {
      const request = ++generation;
      if (!user) {
        setSession(empty);
        return;
      }
      // Descartar lecturas que terminen después de salir o cambiar de usuario.
      const isCurrent = () => request === generation && auth.currentUser?.uid === user.uid;
      setSession({ ...empty, loading: true });
      let userData = null;
      try {
        const { loadProfile } = await import('../services/sessionProfile');
        userData = await loadProfile(user, isCurrent);
      } catch {
        // Nunca entrar a una vista privada con un perfil sin verificar.
      }
      if (isCurrent()) setSession({ currentUser: user, userData, loading: false });
    });
    return () => {
      generation++;
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ ...session, login, logout }}>
      {session.loading
        ? <LoadingSpinner fullScreen message="Preparando tu portal…" />
        : children}
    </AuthContext.Provider>
  );
}
