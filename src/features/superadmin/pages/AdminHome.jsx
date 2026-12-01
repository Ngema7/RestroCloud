import { useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import Button from '@/components/common/Button';
import { useAuth } from '@/context/AuthContext';

export default function AdminHome() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <main className="grid min-h-screen place-items-center bg-navy px-5">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 text-center shadow-lift">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-teal-light text-teal-dark">
          <ShieldCheck size={26} />
        </span>
        <h1 className="mt-4 text-2xl font-extrabold">Super Admin</h1>
        <p className="mt-2 text-sm text-slate-brand">{user?.email}</p>
        <p className="mt-4 text-sm">The platform admin dashboard will be built here.</p>
        <Button variant="outline" className="mt-6" onClick={logout}>Log out</Button>
      </div>
    </main>
  );
}