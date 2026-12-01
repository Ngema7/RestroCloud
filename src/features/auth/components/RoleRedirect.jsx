import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function RoleRedirect() {
  const { user, isAdmin, profileCompleted, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center">
        <Loader2 className="animate-spin text-teal" aria-label="Loading" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!profileCompleted) return <Navigate to="/onboarding" replace />;
  return <Navigate to={isAdmin ? '/admin' : '/app'} replace />;
}