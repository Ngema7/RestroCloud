import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Wait until the saved session has been checked
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-teal" aria-label="Loading" />
      </div>
    );
  }

  // Not logged in: send to /login and remember where they wanted to go
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

  return children;
}