import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const AdminRoute = ({ children, allowedRoles }) => {
  const { currentUser, userData, loading } = useAuth();

  const rolesPermitidos = allowedRoles || ['admin', 'directivo', 'grupos', 'catedratico'];

  const { pathname } = useLocation();
  if (loading) {
    return (
      <LoadingSpinner 
        fullScreen 
        size="xl" 
        variant="montessori"
        message="Verificando permisos de administrador..."
      />
    );
  }

  if (!currentUser || !userData) {
    return <Navigate to="/login" state={{ from: pathname }} replace />;
  }

  if (!rolesPermitidos.includes(userData?.rol)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default AdminRoute;

