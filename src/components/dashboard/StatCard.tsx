import React from 'react';
import { TrendingUp } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
  highlight?: boolean;
  color?: 'primary' | 'success' | 'warning' | 'danger' | 'purple';
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  description,
  trend,
  highlight = false,
  color = 'primary',
}) => {
  return (
    <Card
      variant={highlight ? 'bordered' : 'default'}
      className={`stat-card stat-card-${color} ${highlight ? 'stat-card-highlight' : ''}`}
    >
      <CardBody>
        <div className="stat-card-inner">
          <div className="stat-icon-wrap" aria-hidden="true">
            {icon}
          </div>
          <div className="stat-content">
            <p className="stat-label">{label}</p>
            <p className="stat-value">{value}</p>
            {description && <p className="stat-desc">{description}</p>}
          </div>
          {trend && (
            <div className={`stat-trend stat-trend-${trend}`} aria-label={`Trending ${trend}`}>
              <TrendingUp size={16} />
            </div>
          )}
        </div>
      </CardBody>
    </Card>
  );
};
