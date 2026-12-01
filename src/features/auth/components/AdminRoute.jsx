import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AdminRoute({ children }) {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();

  // Wait until session and admin check are done
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-teal" aria-label="Loading" />
      </div>
    );
  }

  // Not logged in: go to login
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  // Logged in but not a platform admin: go to the restaurant dashboard
  if (!isAdmin) return <Navigate to="/app" replace />;

  return children;
}