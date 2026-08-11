import React from 'react';

interface ProgressProps {
  value: number;       // 0–100
  max?: number;
  label?: string;
  showLabel?: boolean;
  variant?: 'default' | 'success' | 'warning' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  animated?: boolean;
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({
  value,
  max = 100,
  label,
  showLabel = false,
  variant,
  size = 'md',
  animated = false,
  className = '',
}) => {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  const autoVariant =
    variant ??
    (pct >= 75 ? 'success' : pct >= 50 ? 'default' : pct >= 25 ? 'warning' : 'danger');

  return (
    <div className={`progress-container ${className}`}>
      {(label || showLabel) && (
        <div className="progress-header">
          {label && <span className="progress-label">{label}</span>}
          {showLabel && (
            <span className="progress-value">{Math.round(pct)}%</span>
          )}
        </div>
      )}
      <div
        className={`progress-track progress-${size}`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <div
          className={`progress-fill progress-fill-${autoVariant} ${animated ? 'progress-animated' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
