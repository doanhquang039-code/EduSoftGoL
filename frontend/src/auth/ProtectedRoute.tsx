import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import type { ReactNode } from 'react';

type ProtectedRouteProps = {
  children: ReactNode;
  permission?: string;
};

export default function ProtectedRoute({ children, permission }: ProtectedRouteProps) {
  const { token, role, loading, hasPermission } = useAuth();

  if (loading) {
    return (
      <div className="auth-container">
        <p className="auth-subtitle">Loading...</p>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (role === 'OAuthGuest' && window.location.pathname !== '/complete-profile') {
    return <Navigate to="/complete-profile" replace />;
  }

  if (permission && !hasPermission(permission)) {
    return (
      <div className="auth-container">
        <h2 className="auth-title">Forbidden</h2>
        <p className="auth-subtitle">You do not have permission to access this page.</p>
      </div>
    );
  }

  return <>{children}</>;
}
