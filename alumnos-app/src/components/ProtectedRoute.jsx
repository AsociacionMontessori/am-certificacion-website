import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoadingSpinner from './LoadingSpinner';

const ProtectedRoute = ({ children }) => {
  const { currentUser, userData, loading } = useAuth();

  const { pathname } = useLocation();
  if (loading) {
    return (
      <LoadingSpinner 
        fullScreen 
        size="xl" 
        variant="montessori"
        message="Verificando acceso..."
      />
    );
  }

  if (!currentUser || !userData) {
    return <Navigate to="/login" state={{ from: pathname }} replace />;
  }

  return children;
};

export default ProtectedRoute;

