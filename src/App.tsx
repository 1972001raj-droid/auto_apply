import React, { useEffect } from 'react';
import { HashRouter } from 'react-router-dom';
import { AppRouter } from './router';
import { useVaultStore } from '@/store/vaultStore';
import { useUIStore } from '@/store/uiStore';

export const App: React.FC = () => {
  const { initialize } = useVaultStore();
  const { theme } = useUIStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.setAttribute('data-theme', isDark ? 'dark' : 'light');
    } else {
      root.setAttribute('data-theme', theme);
    }
  }, [theme]);

  return (
    <HashRouter>
      <AppRouter />
    </HashRouter>
  );
};
