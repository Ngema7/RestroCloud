import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

/**
 * Loads the signed-in user's subscription and restaurant membership.
 * `stage` tells the dashboard which screen to show.
 * This is for display only: the database enforces every rule.
 */
export default function useWorkspace() {
  const { user } = useAuth();
  const [data, setData] = useState({ loading: true, error: '', subscription: null, membership: null });

  const reload = useCallback(async () => {
    const [subRes, memRes] = await Promise.all([
      supabase
        .from('subscriptions')
        .select('id, status, billing_cycle, amount, ends_at, review_note, plans(name, max_staff)')
        .eq('owner_id', user.id)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('restaurant_members')
        .select('role, restaurants(id, name, slug, status, plans(name, max_staff))')
        .eq('user_id', user.id)
        .limit(1)
        .maybeSingle(),
    ]);

    if (subRes.error || memRes.error) {
      setData({ loading: false, error: 'Could not load your workspace. Refresh and try again.', subscription: null, membership: null });
      return;
    }
    setData({ loading: false, error: '', subscription: subRes.data, membership: memRes.data });
  }, [user.id]);

  useEffect(() => { reload(); }, [reload]);

  const { subscription, membership } = data;
  const restaurant = membership?.restaurants || null;
  const role = membership?.role || null;
  const isOwner = role === 'owner';
  const subActive = subscription?.status === 'active' && new Date(subscription.ends_at) > new Date();

  let stage = 'choose';
  if (restaurant) stage = 'restaurant';
  else if (subActive) stage = 'create';
  else if (subscription?.status === 'pending') stage = 'pending';

  return { ...data, restaurant, role, isOwner, subActive, stage, reload };
}