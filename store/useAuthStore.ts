import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

interface AuthState {
  session: Session | null;
  user: User | null;
  loading: boolean; 
  authLoading: boolean; 
  error: string | null;

  init: () => () => void; 

  signUp: (email: string, password: string) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const useAuthStore = create<AuthState>((set, get) => ({
  session: null,
  user: null,
  loading: true,
  authLoading: false,
  error: null,

  init: () => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      set({ session, user: session?.user ?? null, loading: false });
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        set({ session, user: session?.user ?? null, loading: false });
      }
    );

    return () => listener.subscription.unsubscribe();
  },

  signUp: async (email, password) => {
    set({ authLoading: true, error: null });

    const { error } = await supabase.auth.signUp({ email, password });

    if (error) {
      set({ authLoading: false, error: error.message });
      return false;
    }

    set({ authLoading: false });
    return true;
  },

  signIn: async (email, password) => {
    set({ authLoading: true, error: null });

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      set({ authLoading: false, error: error.message });
      return false;
    }

    set({ authLoading: false });
    return true;
  },

  signOut: async () => {
    set({ authLoading: true, error: null });
    await supabase.auth.signOut();
    set({ authLoading: false });
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;