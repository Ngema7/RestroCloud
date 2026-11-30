import { useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';

export default function DashboardHome() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-soft px-5">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <h1 className="text-2xl font-extrabold">You’re logged in</h1>
        <p className="mt-2 text-sm text-slate-brand">{user?.email}</p>
        <p className="mt-4 text-sm">The restaurant dashboard will be built here next.</p>
        <Button variant="outline" className="mt-6" onClick={logout}>Log out</Button>
      </div>
    </main>
  );
}