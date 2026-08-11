import React from 'react';
import type { JobStatus } from '@/types/job';
import { Badge } from '@/components/ui/Badge';
import type { BadgeVariant } from '@/components/ui/Badge';

const STATUS_CONFIG: Record<JobStatus, { variant: string; label: string; dot?: boolean }> = {
  Saved: { variant: 'default', label: 'Saved' },
  Preparing: { variant: 'info', label: 'Preparing' },
  'Ready to Apply': { variant: 'purple', label: 'Ready' },
  Applied: { variant: 'primary', label: 'Applied', dot: true },
  Interview: { variant: 'warning', label: 'Interview', dot: true },
  Rejected: { variant: 'danger', label: 'Rejected' },
  Offer: { variant: 'success', label: 'Offer 🎉', dot: true },
  Archived: { variant: 'default', label: 'Archived' },
};

interface StatusBadgeProps {
  status: JobStatus;
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const config = STATUS_CONFIG[status];
  return (
    <Badge variant={config.variant as BadgeVariant} size={size} dot={config.dot}>
      {config.label}
    </Badge>
  );
};

// Re-export for use in Select options
export const STATUS_OPTIONS: Array<{ value: JobStatus; label: string }> = [
  { value: 'Saved', label: 'Saved' },
  { value: 'Preparing', label: 'Preparing' },
  { value: 'Ready to Apply', label: 'Ready to Apply' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Archived', label: 'Archived' },
];
