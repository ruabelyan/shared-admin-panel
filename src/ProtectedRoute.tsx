import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from './store';
import { usePermissions, ROUTE_PERMISSION_MAP } from './hooks/usePermissions';

export const ProtectedRoute: React.FC = () => {
  const isAuthenticated = useAppSelector(state => state.auth.isAuthenticated);
  const location = useLocation();
  const { canAccessRoute } = usePermissions();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check route-level permission
  const basePath = '/' + location.pathname.split('/')[1]; // e.g. /users/123 → /users
  if (ROUTE_PERMISSION_MAP[basePath] && !canAccessRoute(basePath)) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
