import { Link, useNavigate } from 'react-router-dom';
import Button from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';

export default function DashboardHome() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-soft px-5">
      <div className="w-full max-w-md rounded-3xl border border-line bg-white p-8 text-center shadow-card">
        <h1 className="text-2xl font-extrabold">Welcome{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}!</h1>
        <p className="mt-1 text-sm text-slate-brand">{user?.email}</p>
        <p className="mt-4 text-sm">Choose a plan to create your restaurant.</p>
        <Link to="/app/subscribe" className="mt-5 inline-flex rounded-full bg-teal px-6 py-3 text-sm font-semibold text-white shadow-teal hover:bg-teal-dark">
          Choose a plan
        </Link>
        <div className="mt-4">
          <Button variant="outline" onClick={logout}>Log out</Button>
        </div>
      </div>
    </main>
  );
}