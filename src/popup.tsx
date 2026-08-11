import React, { useEffect } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { useVaultStore } from '@/store/vaultStore';
import { useJobStore } from '@/store/jobStore';
import { useUIStore } from '@/store/uiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import {
  LayoutDashboard, Briefcase, Bell, Shield, ExternalLink, Lock,
} from 'lucide-react';

const PopupApp: React.FC = () => {
  const { state: vaultState, lock } = useVaultStore();
  const { jobs } = useJobStore();
  const { theme } = useUIStore();

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme === 'system' ? 'dark' : theme);
  }, [theme]);

  const openFullApp = () => {
    chrome.tabs.create({ url: chrome.runtime.getURL('index.html') });
  };

  const stats = {
    total: jobs.length,
    bestMatches: jobs.filter((j) => (j.matchScore?.total ?? 0) >= 70).length,
    applied: jobs.filter((j) => j.status === 'Applied').length,
    interviews: jobs.filter((j) => j.status === 'Interview').length,
  };

  return (
    <div className="popup-shell">
      {/* Header */}
      <div className="popup-header">
        <div className="popup-brand">
          <span className="popup-logo">🎯</span>
          <div>
            <p className="popup-title">Naukri Copilot</p>
            <p className="popup-subtitle">Job Application Assistant</p>
          </div>
        </div>
        <Badge
          variant={vaultState === 'unlocked' ? 'success' : 'warning'}
          size="sm"
          dot
        >
          {vaultState === 'unlocked' ? 'Unlocked' : 'Locked'}
        </Badge>
      </div>

      {/* Quick Stats */}
      <div className="popup-stats">
        <div className="popup-stat">
          <Briefcase size={16} />
          <span className="popup-stat-num">{stats.total}</span>
          <span className="popup-stat-label">Jobs</span>
        </div>
        <div className="popup-stat">
          <Shield size={16} />
          <span className="popup-stat-num">{stats.bestMatches}</span>
          <span className="popup-stat-label">Matches</span>
        </div>
        <div className="popup-stat">
          <Bell size={16} />
          <span className="popup-stat-num">{stats.applied}</span>
          <span className="popup-stat-label">Applied</span>
        </div>
        <div className="popup-stat">
          <LayoutDashboard size={16} />
          <span className="popup-stat-num">{stats.interviews}</span>
          <span className="popup-stat-label">Interviews</span>
        </div>
      </div>

      {/* Actions */}
      <div className="popup-actions">
        <Button
          variant="primary"
          fullWidth
          icon={<ExternalLink size={15} />}
          onClick={openFullApp}
        >
          Open Full App
        </Button>
        {vaultState === 'unlocked' && (
          <Button
            variant="ghost"
            fullWidth
            icon={<Lock size={15} />}
            onClick={lock}
          >
            Lock Vault
          </Button>
        )}
      </div>

      {/* Notice */}
      <p className="popup-notice">
        All data encrypted and stored locally on your device.
      </p>
    </div>
  );
};

ReactDOM.createRoot(document.getElementById('popup-root')!).render(
  <React.StrictMode>
    <PopupApp />
  </React.StrictMode>,
);
