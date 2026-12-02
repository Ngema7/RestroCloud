import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext(null);
const CACHE_KEY = 'rc_info_v1';
const EMPTY = { userId: null, isAdmin: false, profile: null };

// Display-only cache for this tab, so pages open instantly.
// The database still enforces every rule, so a tampered cache cannot expose any data.
const readCache = () => {
  try { return JSON.parse(sessionStorage.getItem(CACHE_KEY)); } catch { return null; }
};
const writeCache = (v) => {
  try { sessionStorage.setItem(CACHE_KEY, JSON.stringify(v)); } catch { /* ignore */ }
};
const clearCache = () => {
  try { sessionStorage.removeItem(CACHE_KEY); } catch { /* ignore */ }
};

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [info, setInfoState] = useState(() => readCache() || EMPTY);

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
      if (!nextSession) {
        clearCache();
        setInfoState(EMPTY);
      }
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // 2) Role + profile from the database (always re-checked in the background)
  const userId = session?.user?.id ?? null;
  useEffect(() => {
    if (!supabase || !userId) return undefined;
    let cancelled = false;
    Promise.all([
      supabase.from('platform_admins').select('user_id').eq('user_id', userId).maybeSingle(),
      supabase.from('profiles').select('full_name, profile_completed_at').eq('id', userId).maybeSingle(),
    ]).then(([adminRes, profileRes]) => {
      if (cancelled) return;
      const next = {
        userId,
        isAdmin: !adminRes.error && Boolean(adminRes.data),
        profile: profileRes.error ? null : profileRes.data,
      };
      writeCache(next);
      setInfoState(next);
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
    setInfoState((prev) => {
      const next = { ...prev, profile: data };
      writeCache(next);
      return next;
    });
  }, [userId]);

  const signOut = useCallback(async () => {
    clearCache();
    setInfoState(EMPTY);
    return supabase.auth.signOut();
  }, []);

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
      signOut,
    }),
    [session, isAdmin, profile, profileCompleted, loading, refreshProfile, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}