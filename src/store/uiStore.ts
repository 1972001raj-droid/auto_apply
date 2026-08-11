import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings } from '@/types/application';
import type { ScoringWeights } from '@/types/job';
import { DEFAULT_SCORING_WEIGHTS } from '@/types/job';

interface UIStore {
  theme: 'light' | 'dark' | 'system';
  sidebarCollapsed: boolean;
  settings: AppSettings;

  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  toggleSidebar: () => void;
  updateSettings: (partial: Partial<AppSettings>) => void;
  updateScoringWeights: (weights: ScoringWeights) => void;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  aiApiEnabled: false,
  notifications: true,
  defaultScoringWeights: DEFAULT_SCORING_WEIGHTS,
  version: '1.0.0',
};

export const useUIStore = create<UIStore>()(
  persist(
    (set) => ({
      theme: 'dark',
      sidebarCollapsed: false,
      settings: DEFAULT_SETTINGS,

      setTheme: (theme) => {
        set((s) => ({ theme, settings: { ...s.settings, theme } }));
        applyTheme(theme);
      },

      toggleSidebar: () =>
        set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),

      updateSettings: (partial) =>
        set((s) => ({ settings: { ...s.settings, ...partial } })),

      updateScoringWeights: (weights) =>
        set((s) => ({
          settings: { ...s.settings, defaultScoringWeights: weights },
        })),
    }),
    {
      name: 'naukri-copilot-ui',
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
        settings: state.settings,
      }),
    },
  ),
);

function applyTheme(theme: 'light' | 'dark' | 'system') {
  const root = document.documentElement;
  if (theme === 'system') {
    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } else {
    root.setAttribute('data-theme', theme);
  }
}
