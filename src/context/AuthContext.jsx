import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  // Role + profile for one user, tagged with that user's id
  const [info, setInfo] = useState({ userId: null, isAdmin: false, profile: null });

  // 1) Session: restore on load, stay in sync on login/logout
  useEffect(() => {
    if (!supabase) {
      setSessionLoading(false);
      return undefined;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2) Role + profile, always read from the database (never decided by email)
  const userId = session?.user?.id ?? null;
  useEffect(() => {
    if (!supabase || !userId) return undefined;
    let cancelled = false;
    Promise.all([
      supabase.from('platform_admins').select('user_id').eq('user_id', userId).maybeSingle(),
      supabase.from('profiles').select('full_name, profile_completed_at').eq('id', userId).maybeSingle(),
    ]).then(([adminRes, profileRes]) => {
      if (cancelled) return;
      setInfo({
        userId,
        isAdmin: !adminRes.error && Boolean(adminRes.data),
        profile: profileRes.error ? null : profileRes.data,
      });
    });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const refreshProfile = useCallback(async () => {
    if (!supabase || !userId) return;
    const { data } = await supabase
      .from('profiles')
      .select('full_name, profile_completed_at')
      .eq('id', userId)
      .maybeSingle();
    setInfo((prev) => ({ ...prev, profile: data }));
  }, [userId]);

  // Derived synchronously: no render where a user exists but the checks haven't started
  const infoResolved = !userId || info.userId === userId;
  const isAdmin = Boolean(userId) && info.userId === userId && info.isAdmin;
  const profile = userId && info.userId === userId ? info.profile : null;
  const profileCompleted = Boolean(profile?.profile_completed_at);
  const loading = sessionLoading || !infoResolved;

  const value = useMemo(
    () => ({
      session,
      user: session?.user ?? null,
      isAdmin,
      profile,
      profileCompleted,
      loading,
      refreshProfile,
      signInWithGoogle: () =>
        supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}/after-login`,
            queryParams: { prompt: 'select_account' },
          },
        }),
      signOut: () => supabase.auth.signOut(),
    }),
    [session, isAdmin, profile, profileCompleted, loading, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}