import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Shield,
  FileText,
  Briefcase,
  Package,
  Bell,
  Settings,
  Lock,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { useUIStore } from '@/store/uiStore';
import { useVaultStore } from '@/store/vaultStore';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/profile', icon: <Shield size={18} />, label: 'Profile Vault' },
  { to: '/resumes', icon: <FileText size={18} />, label: 'Resumes' },
  { to: '/jobs', icon: <Briefcase size={18} />, label: 'Naukri Jobs' },
  { to: '/pack', icon: <Package size={18} />, label: 'Application Pack' },
  { to: '/followups', icon: <Bell size={18} />, label: 'Follow-ups' },
  { to: '/settings', icon: <Settings size={18} />, label: 'Settings' },
];

export const Sidebar: React.FC = () => {
  const { sidebarCollapsed, toggleSidebar } = useUIStore();
  const { state: vaultState, lock } = useVaultStore();

  return (
    <aside
      className={`sidebar ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}
      aria-label="Main navigation"
    >
      {/* Brand */}
      <div className="sidebar-brand">
        {!sidebarCollapsed && (
          <div className="sidebar-logo">
            <span className="sidebar-logo-icon">🎯</span>
            <div className="sidebar-logo-text">
              <span className="sidebar-logo-name">Naukri</span>
              <span className="sidebar-logo-sub">Copilot</span>
            </div>
          </div>
        )}
        <button
          className="sidebar-toggle"
          onClick={toggleSidebar}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav" aria-label="App navigation">
        <ul role="list">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? 'sidebar-link-active' : ''}`
                }
                title={sidebarCollapsed ? item.label : undefined}
              >
                <span className="sidebar-link-icon" aria-hidden="true">
                  {item.icon}
                </span>
                {!sidebarCollapsed && (
                  <span className="sidebar-link-label">{item.label}</span>
                )}
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="sidebar-badge" aria-label={`${item.badge} notifications`}>
                    {item.badge}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer actions */}
      <div className="sidebar-footer">
        {vaultState === 'unlocked' && (
          <button
            className="sidebar-link sidebar-lock"
            onClick={lock}
            title="Lock vault"
          >
            <span className="sidebar-link-icon" aria-hidden="true">
              <Lock size={18} />
            </span>
            {!sidebarCollapsed && <span className="sidebar-link-label">Lock Vault</span>}
          </button>
        )}
        <a
          href="/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          className="sidebar-link sidebar-privacy"
          title="Privacy Policy"
        >
          <span className="sidebar-link-icon" aria-hidden="true">
            <ExternalLink size={16} />
          </span>
          {!sidebarCollapsed && <span className="sidebar-link-label">Privacy Policy</span>}
        </a>
      </div>
    </aside>
  );
};
