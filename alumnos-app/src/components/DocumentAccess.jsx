import { useParams } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// This is only the display guard. Firestore independently enforces access.
export default function DocumentAccess({ children, verification }) {
  const { id } = useParams();
  const { currentUser, userData } = useAuth();
  const role = userData?.rol;
  const allowed = currentUser && userData && (
    currentUser.uid === id || ['admin', 'directivo', 'catedratico'].includes(role) ||
    (role === 'grupos' && Array.isArray(userData.alumnosAsignados) && userData.alumnosAsignados.includes(id))
  );
  return allowed ? children : verification;
}
