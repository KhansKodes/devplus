import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { configured, supabase } from '../lib/supabaseClient';

export const AuthContext = createContext(null);
export const DEFAULT_TOPICS = ['react', 'ai', 'cloud', 'cybersecurity'];

function readOfflineSession() {
  try {
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i);
      if (key && /^sb-[a-z0-9-]+-auth-token$/i.test(key)) {
        const parsed = JSON.parse(localStorage.getItem(key) || 'null');
        if (parsed?.user?.id) return parsed;
      }
    }
  } catch {
    /* private storage might be unavailable */
  }
  return null;
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(configured);
  const [topics, setTopics] = useState(DEFAULT_TOPICS);
  const [displayName, setDisplayName] = useState('');
  const user = session?.user ?? null;

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const syncSession = () => {
      supabase.auth
        .getSession()
        .then(({ data }) => {
          if (!active) return;
          if (data.session) {
            setSession(data.session);
          } else if (!navigator.onLine) {
            setSession(readOfflineSession());
          } else {
            setSession(null);
          }
          setLoading(false);
        })
        .catch(() => {
          if (!active) return;
          if (!navigator.onLine) setSession(readOfflineSession());
          setLoading(false);
        });
    };

    syncSession();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) {
        setSession(next || (!navigator.onLine ? readOfflineSession() : null));
        setLoading(false);
      }
    });
    window.addEventListener('online', syncSession);
    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener('online', syncSession);
    };
  }, []);

  useEffect(() => {
    if (!user?.id) {
      setTopics(DEFAULT_TOPICS);
      setDisplayName('');
      return;
    }
    let active = true;
    const key = `devpulse:topics:${user.id}`;
    setDisplayName(user.user_metadata?.full_name || '');
    setTopics(DEFAULT_TOPICS);
    try {
      const cached = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(cached) && cached.length) setTopics(cached);
    } catch {
      /* private storage might be unavailable */
    }
    if (navigator.onLine)
      supabase
        .from('profiles')
        .select('display_name,topic_preferences')
        .eq('id', user.id)
        .maybeSingle()
        .then(({ data, error }) => {
          if (!active || error || !data) return;
          if (data.display_name) setDisplayName(data.display_name);
          if (data.topic_preferences?.length) {
            setTopics(data.topic_preferences);
            try {
              localStorage.setItem(key, JSON.stringify(data.topic_preferences));
            } catch {
              /* optional */
            }
          }
        })
        .catch(() => {});
    return () => {
      active = false;
    };
  }, [user?.id]);

  const updateTopics = useCallback(
    async (next) => {
      if (!user || !navigator.onLine || !supabase)
        throw new Error('You must be online and signed in.');
      if (!Array.isArray(next) || next.length < 1 || next.length > 6)
        throw new Error('Choose between 1 and 6 topics.');
      const { error } = await supabase
        .from('profiles')
        .update({ topic_preferences: next })
        .eq('id', user.id);
      if (error) throw error;
      setTopics(next);
      try {
        localStorage.setItem(`devpulse:topics:${user.id}`, JSON.stringify(next));
      } catch {
        /* optional */
      }
    },
    [user?.id],
  );

  const logout = useCallback(async () => {
    if (!supabase) return;
    if (!navigator.onLine) throw new Error('Connect to the internet before signing out.');
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    setSession(null);
  }, []);
  const value = useMemo(
    () => ({ user, session, loading, topics, displayName, updateTopics, logout }),
    [user, session, loading, topics, displayName, updateTopics, logout],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
