import { create } from 'zustand';
import { Todo } from './types';
import { supabase } from '../lib/supabase';

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;

  fetchTodos: () => Promise<void>;
  addTodo: (text: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<void>;
  removeTodo: (id: string) => Promise<void>;
  reset: () => void; 
  getRemainingCount: () => number;
}

const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  loading: false,
  error: null,

  fetchTodos: async () => {
    set({ loading: true, error: null });

    const { data, error } = await supabase
      .from('todos')
      .select('id, text, done')
      .order('created_at', { ascending: false });

    if (error) {
      set({ loading: false, error: error.message });
      return;
    }

    set({ todos: (data ?? []) as Todo[], loading: false });
  },

  addTodo: async (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const newTodo: Todo = {
      id: Date.now().toString(),
      text: trimmed,
      done: false,
    };

    set((state) => ({ todos: [newTodo, ...state.todos] }));

    const { error } = await supabase.from('todos').insert({
      id: newTodo.id,
      user_id: user.id,
      text: newTodo.text,
      done: newTodo.done,
    });

    if (error) {
      set((state) => ({
        todos: state.todos.filter((t) => t.id !== newTodo.id),
        error: error.message,
      }));
    }
  },

  toggleTodo: async (id) => {
    const previous = get().todos;
    const target = previous.find((t) => t.id === id);
    if (!target) return;

    set((state) => ({
      todos: state.todos.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    }));

    const { error } = await supabase
      .from('todos')
      .update({ done: !target.done })
      .eq('id', id);

    if (error) {
      set({ todos: previous, error: error.message }); // rollback
    }
  },

  removeTodo: async (id) => {
    const previous = get().todos;

    set((state) => ({ todos: state.todos.filter((t) => t.id !== id) }));

    const { error } = await supabase.from('todos').delete().eq('id', id);

    if (error) {
      set({ todos: previous, error: error.message }); // rollback
    }
  },

  reset: () => set({ todos: [], loading: false, error: null }),

  getRemainingCount: () => get().todos.filter((t) => !t.done).length,
}));

export default useTodoStore;