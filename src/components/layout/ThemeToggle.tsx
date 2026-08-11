import React from 'react';
import { Sun, Moon, Monitor } from 'lucide-react';
import { useUIStore } from '@/store/uiStore';

export const ThemeToggle: React.FC = () => {
  const { theme, setTheme } = useUIStore();

  const themes = [
    { value: 'light' as const, icon: <Sun size={15} />, label: 'Light' },
    { value: 'dark' as const, icon: <Moon size={15} />, label: 'Dark' },
    { value: 'system' as const, icon: <Monitor size={15} />, label: 'System' },
  ];

  return (
    <div className="theme-toggle" role="group" aria-label="Choose color theme">
      {themes.map(({ value, icon, label }) => (
        <button
          key={value}
          className={`theme-btn ${theme === value ? 'theme-btn-active' : ''}`}
          onClick={() => setTheme(value)}
          aria-pressed={theme === value}
          title={label}
        >
          {icon}
          <span className="sr-only">{label} mode</span>
        </button>
      ))}
    </div>
  );
};
