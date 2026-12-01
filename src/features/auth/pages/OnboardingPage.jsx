import { useMemo, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { CheckCircle2, Loader2, Phone, User, CalendarDays } from 'lucide-react';
import Logo from '@/components/common/Logo';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const MIN_AGE = 16;
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const NEPAL_MOBILE = /^9[678]\d{8}$/; // 10 digits, starts 96 / 97 / 98

const field =
  'w-full rounded-xl border bg-white px-4 py-3 text-sm outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/30';
const pad = (n) => String(n).padStart(2, '0');
const daysIn = (month, year) => (month ? new Date(Number(year) || 2000, Number(month), 0).getDate() : 31);

function Label({ htmlFor, icon: Icon, children, ok }) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-2 text-sm font-semibold">
      <Icon size={15} className="text-teal-dark" />
      {children}
      {ok && <CheckCircle2 size={15} className="ml-auto text-teal" aria-label="Looks good" />}
    </label>
  );
}

export default function OnboardingPage() {
  const { user, profile, profileCompleted, refreshProfile, signOut } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(
    profile?.full_name || user?.user_metadata?.full_name || user?.user_metadata?.name || ''
  );
  const [phone, setPhone] = useState('');
  const [day, setDay] = useState('');
  const [month, setMonth] = useState('');
  const [year, setYear] = useState('');
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  const years = useMemo(() => {
    const latest = new Date().getFullYear() - MIN_AGE;
    return Array.from({ length: latest - 1919 }, (_, i) => latest - i);
  }, []);

  if (!user) return <Navigate to="/login" replace />;
  if (profileCompleted) return <Navigate to="/after-login" replace />;

  const maxDay = daysIn(month, year);
  const dobISO = day && month && year ? `${year}-${pad(month)}-${pad(day)}` : '';
  const limit = new Date();
  limit.setFullYear(limit.getFullYear() - MIN_AGE);

  const nameOk = fullName.trim().length >= 2;
  const phoneOk = NEPAL_MOBILE.test(phone);
  const dobOk = Boolean(dobISO) && new Date(dobISO) <= limit;
  const formOk = nameOk && phoneOk && dobOk;

  const touch = (k) => setTouched((t) => ({ ...t, [k]: true }));
  const border = (ok, key) => (touched[key] && !ok ? 'border-red-400' : 'border-line');

  const onPhone = (e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
  const onMonth = (e) => {
    const m = e.target.value;
    setMonth(m);
    if (day && Number(day) > daysIn(m, year)) setDay('');
  };
  const onYear = (e) => {
    const y = e.target.value;
    setYear(y);
    if (day && Number(day) > daysIn(month, y)) setDay('');
  };

  const phoneHint = () => {
    if (!phone) return 'Nepal mobile number, 10 digits.';
    if (phone.length < 10) return `${10 - phone.length} more digit${10 - phone.length === 1 ? '' : 's'} needed.`;
    if (!phoneOk) return 'Number should start with 96, 97 or 98.';
    return 'Looks good.';
  };

  const onSubmit = async (ev) => {
    ev.preventDefault();
    setTouched({ name: true, phone: true, dob: true });
    setFormError('');
    if (!formOk) return;

    setBusy(true);
    const { error } = await supabase.rpc('complete_profile', {
      p_full_name: fullName.trim(),
      p_phone: phone,
      p_date_of_birth: dobISO,
    });
    if (error) {
      setFormError(error.message || 'Could not save your details. Try again.');
      setBusy(false);
      return;
    }
    await refreshProfile();
    navigate('/after-login', { replace: true });
  };

  const logout = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  const avatar = user.user_metadata?.avatar_url || user.user_metadata?.picture;
  const firstName = fullName.trim().split(' ')[0];

  return (
    <main className="grid min-h-screen place-items-center bg-soft px-4 py-10">
      <div className="w-full max-w-lg">
        <div className="mb-6 flex justify-center"><Logo /></div>

        <div className="overflow-hidden rounded-3xl border border-line bg-white shadow-lift">
          {/* Header */}
          <div className="relative overflow-hidden bg-navy px-7 py-6 text-white sm:px-8">
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-teal/25 blur-3xl" aria-hidden="true" />
            <div className="relative flex items-center gap-4">
              {avatar ? (
                <img src={avatar} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-full border-2 border-teal object-cover" />
              ) : (
                <span className="grid h-14 w-14 place-items-center rounded-full bg-teal text-xl font-extrabold">
                  {(firstName || user.email || 'R').charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <h1 className="text-xl font-extrabold sm:text-2xl">
                  Welcome{firstName ? `, ${firstName}` : ''}!
                </h1>
                <p className="truncate text-sm text-slate-300">{user.email}</p>
              </div>
            </div>
            <p className="relative mt-4 text-sm text-slate-300">
              Just a few details to set up your owner account. It takes under a minute.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} noValidate className="space-y-5 p-7 sm:p-8">
            <div>
              <Label htmlFor="fullName" icon={User} ok={nameOk}>Full name</Label>
              <input
                id="fullName"
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                onBlur={() => touch('name')}
                aria-invalid={touched.name && !nameOk}
                className={`${field} ${border(nameOk, 'name')}`}
              />
              {touched.name && !nameOk && <p className="mt-1 text-xs text-red-600">Enter your full name.</p>}
            </div>

            <div>
              <Label htmlFor="phone" icon={Phone} ok={phoneOk}>Mobile number</Label>
              <div className={`flex overflow-hidden rounded-xl border bg-white transition focus-within:border-teal focus-within:ring-2 focus-within:ring-teal/30 ${border(phoneOk, 'phone')}`}>
                <span className="flex items-center gap-1.5 border-r border-line bg-soft px-3.5 text-sm font-semibold text-navy">
                  <span aria-hidden="true">🇳🇵</span> +977
                </span>
                <input
                  id="phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="98XXXXXXXX"
                  maxLength={10}
                  value={phone}
                  onChange={onPhone}
                  onBlur={() => touch('phone')}
                  aria-invalid={touched.phone && !phoneOk}
                  aria-describedby="phone-hint"
                  className="w-full bg-transparent px-4 py-3 text-sm tracking-wide outline-none"
                />
                <span className={`flex items-center px-3 text-xs font-semibold ${phoneOk ? 'text-teal-dark' : 'text-slate-brand'}`}>
                  {phone.length}/10
                </span>
              </div>
              <p id="phone-hint" className={`mt-1 text-xs ${phoneOk ? 'text-teal-dark' : touched.phone && phone ? 'text-red-600' : 'text-slate-brand'}`}>
                {phoneHint()}
              </p>
            </div>

            <fieldset>
              <legend className="mb-1.5 flex w-full items-center gap-2 text-sm font-semibold">
                <CalendarDays size={15} className="text-teal-dark" />
                Date of birth
                {dobOk && <CheckCircle2 size={15} className="ml-auto text-teal" aria-label="Looks good" />}
              </legend>
              <div className="grid grid-cols-[0.8fr_1.4fr_1fr] gap-2.5">
                <select aria-label="Day" value={day} onChange={(e) => setDay(e.target.value)} onBlur={() => touch('dob')} className={`${field} ${border(dobOk, 'dob')}`}>
                  <option value="">Day</option>
                  {Array.from({ length: maxDay }, (_, i) => i + 1).map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <select aria-label="Month" value={month} onChange={onMonth} onBlur={() => touch('dob')} className={`${field} ${border(dobOk, 'dob')}`}>
                  <option value="">Month</option>
                  {MONTHS.map((m, i) => (
                    <option key={m} value={i + 1}>{m}</option>
                  ))}
                </select>
                <select aria-label="Year" value={year} onChange={onYear} onBlur={() => touch('dob')} className={`${field} ${border(dobOk, 'dob')}`}>
                  <option value="">Year</option>
                  {years.map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </select>
              </div>
              <p className={`mt-1 text-xs ${touched.dob && !dobOk ? 'text-red-600' : 'text-slate-brand'}`}>
                {touched.dob && !dobOk ? 'Select your full date of birth.' : `You must be at least ${MIN_AGE} years old. Tip: focus a box and type to jump (for example 1995).`}
              </p>
            </fieldset>

            {formError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}

            <button
              type="submit"
              disabled={!formOk || busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-teal px-6 py-3.5 text-base font-semibold text-white shadow-teal transition hover:bg-teal-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
            >
              {busy && <Loader2 size={18} className="animate-spin" />}
              {busy ? 'Saving…' : 'Continue'}
            </button>
            {!formOk && (
              <p className="-mt-2 text-center text-xs text-slate-brand">Fill in all the details to continue.</p>
            )}
          </form>
        </div>

        <button type="button" onClick={logout} className="mt-5 w-full text-center text-sm text-slate-brand hover:text-navy">
          Use a different account
        </button>
      </div>
    </main>
  );
}