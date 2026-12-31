import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export function ProtectedRoute({ children }) {
  const { admin, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-np-ivory px-6">
        <div className="text-center">
          <div className="mx-auto mb-3 h-1 w-16 bg-np-yellow" />
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-np-muted">
            Verifying session…
          </p>
        </div>
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
