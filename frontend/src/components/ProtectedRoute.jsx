import { Navigate } from 'react-router-dom';

// Este componente recibe la "pantalla" que el usuario quiere ver (children)
// y los roles que tienen permiso de verla (allowedRoles).
export const ProtectedRoute = ({ children, allowedRoles, userRole }) => {
  
  // 1. Si no hay usuario logueado, lo mandamos al Login
  if (!userRole) {
    return <Navigate to="/login" replace />;
  }

  // 2. Si el rol del usuario no está en la lista de permitidos, lo regresamos a su área de trabajo
  if (!allowedRoles.includes(userRole)) {
    // Si es cajero, lo mandamos a cobrar. Si no, al inicio.
    return <Navigate to={userRole === 'Cajero' ? '/caja' : '/'} replace />;
  }

  // 3. Si pasa los filtros de seguridad, le mostramos la pantalla
  return children;
};