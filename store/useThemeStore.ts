import { create } from 'zustand';

export type ThemeMode = 'light' | 'dark';

interface ThemeState {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

const useThemeStore = create<ThemeState>((set) => ({
  theme: 'light',

  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'light' ? 'dark' : 'light',
    })),

  setTheme: (theme) => set({ theme }),
}));

export interface ThemeColors {
  background: string;
  surface: string;
  text: string;
  subtext: string;
  primary: string;
  danger: string;
  border: string;
}

export const themeColors: Record<ThemeMode, ThemeColors> = {
  light: {
    background: '#F5F5F5',
    surface: '#FFFFFF',
    text: '#1A1A1A',
    subtext: '#666666',
    primary: '#4F46E5',
    danger: '#EF4444',
    border: '#E0E0E0',
  },
  dark: {
    background: '#121212',
    surface: '#1E1E1E',
    text: '#F5F5F5',
    subtext: '#AAAAAA',
    primary: '#818CF8',
    danger: '#F87171',
    border: '#333333',
  },
};

export default useThemeStore;