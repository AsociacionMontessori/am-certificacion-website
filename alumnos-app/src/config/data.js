// Se importa al resolver un perfil o una vista que necesita datos; no en /login.
import { getFirestore } from 'firebase/firestore';
import app from './firebase';
export { auth } from './firebase';

export const db = getFirestore(app);
