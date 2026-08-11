import React from 'react';
import { useLocation } from 'react-router-dom';
import { Shield, Lock, Unlock } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useVaultStore } from '@/store/vaultStore';
import { Badge } from '@/components/ui/Badge';

const ROUTE_TITLES: Record<string, { title: string; description: string }> = {
  '/': { title: 'Dashboard', description: 'Your job search at a glance' },
  '/profile': { title: 'Profile Vault', description: 'Your encrypted career profile' },
  '/resumes': { title: 'Resumes', description: 'Manage resume versions' },
  '/jobs': { title: 'Naukri Jobs', description: 'Import and rank Naukri job listings' },
  '/pack': { title: 'Application Pack', description: 'Prepare tailored application materials' },
  '/followups': { title: 'Follow-ups', description: 'Track and manage reminders' },
  '/settings': { title: 'Settings', description: 'Extension preferences and scoring weights' },
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { state: vaultState } = useVaultStore();

  const routeInfo = ROUTE_TITLES[location.pathname] ?? {
    title: 'Naukri Copilot',
    description: '',
  };

  return (
    <header className="header">
      <div className="header-left">
        <h1 className="header-title">{routeInfo.title}</h1>
        {routeInfo.description && (
          <p className="header-description">{routeInfo.description}</p>
        )}
      </div>
      <div className="header-right">
        <Badge
          variant={vaultState === 'unlocked' ? 'success' : 'warning'}
          size="sm"
          dot
        >
          {vaultState === 'unlocked' ? (
            <><Unlock size={12} style={{ marginRight: 4 }} /> Vault Unlocked</>
          ) : vaultState === 'locked' ? (
            <><Lock size={12} style={{ marginRight: 4 }} /> Vault Locked</>
          ) : (
            <><Shield size={12} style={{ marginRight: 4 }} /> No Vault</>
          )}
        </Badge>
        <ThemeToggle />
      </div>
    </header>
  );
};
