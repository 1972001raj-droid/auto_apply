import React from 'react';
import type { NaukriJob } from '@/types/job';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusBadge } from '@/components/tracker/StatusBadge';
import { ScoreBar } from './ScoreBar';
import {
  Building2,
  MapPin,
  Briefcase,
  DollarSign,
  Clock,
  ExternalLink,
  Trash2,
  Package,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface JobCardProps {
  job: NaukriJob;
  onDelete: (id: string) => void;
  onOpenTab: (url: string) => void;
  onGeneratePack: (jobId: string) => void;
  onStatusChange: (id: string, status: NaukriJob['status']) => void;
  selected?: boolean;
  onSelect?: (id: string, selected: boolean) => void;
}

function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return 'Not disclosed';
  if (min && max) return `₹${min}–${max}L`;
  if (min) return `₹${min}L+`;
  return `Up to ₹${max}L`;
}

function formatExp(min?: number, max?: number): string {
  if (!min && !max) return 'Not specified';
  if (min !== undefined && max !== undefined) return `${min}–${max} yrs`;
  if (min !== undefined) return `${min}+ yrs`;
  return `Up to ${max} yrs`;
}

export const JobCard: React.FC<JobCardProps> = ({
  job,
  onDelete,
  onOpenTab,
  onGeneratePack,
  selected = false,
  onSelect,
}) => {
  const [expanded, setExpanded] = React.useState(false);

  const handleOpenTab = () => {
    // Only opens after explicit user click — no automation
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: job.url, active: true });
    } else {
      window.open(job.url, '_blank', 'noopener,noreferrer');
    }
    onOpenTab(job.url);
  };

  return (
    <Card
      variant={selected ? 'bordered' : 'default'}
      className={`job-card ${selected ? 'job-card-selected' : ''}`}
    >
      <CardBody>
        {/* Header row */}
        <div className="job-card-header">
          {onSelect && (
            <input
              type="checkbox"
              className="job-card-check"
              checked={selected}
              onChange={(e) => onSelect(job.id, e.target.checked)}
              aria-label={`Select ${job.title}`}
            />
          )}
          <div className="job-card-titles">
            <h3 className="job-card-title">{job.title}</h3>
            <div className="job-card-meta">
              <span className="job-card-meta-item">
                <Building2 size={13} />
                {job.company}
              </span>
              {job.location && (
                <span className="job-card-meta-item">
                  <MapPin size={13} />
                  {job.location}
                </span>
              )}
              <span className="job-card-meta-item">
                <Briefcase size={13} />
                {job.workMode}
              </span>
            </div>
          </div>
          <div className="job-card-badges">
            <StatusBadge status={job.status} size="sm" />
            {job.source === 'csv' && <Badge variant="info" size="sm">CSV</Badge>}
          </div>
        </div>

        {/* Quick stats */}
        <div className="job-card-stats">
          <span className="job-stat">
            <DollarSign size={13} />
            {formatSalary(job.salaryMin, job.salaryMax)}
          </span>
          <span className="job-stat">
            <Clock size={13} />
            {formatExp(job.experienceMin, job.experienceMax)}
          </span>
          {job.deadline && (
            <span className="job-stat job-stat-deadline">
              Deadline: {new Date(job.deadline).toLocaleDateString('en-IN')}
            </span>
          )}
        </div>

        {/* Score bar */}
        {job.matchScore && (
          <div className="job-card-score">
            <ScoreBar score={job.matchScore} compact />
          </div>
        )}

        {/* Skills */}
        {job.requiredSkills.length > 0 && (
          <div className="job-card-skills">
            {job.requiredSkills.slice(0, 5).map((skill) => (
              <span key={skill} className="skill-tag">{skill}</span>
            ))}
            {job.requiredSkills.length > 5 && (
              <span className="skill-tag skill-tag-more">
                +{job.requiredSkills.length - 5} more
              </span>
            )}
          </div>
        )}

        {/* Expandable description */}
        {job.description && (
          <div className="job-card-desc-wrap">
            <button
              className="job-card-desc-toggle"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              {expanded ? 'Hide' : 'Show'} description
            </button>
            {expanded && (
              <p className="job-card-desc">{job.description.slice(0, 600)}{job.description.length > 600 ? '…' : ''}</p>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="job-card-actions">
          <Button
            variant="primary"
            size="sm"
            icon={<ExternalLink size={14} />}
            onClick={handleOpenTab}
          >
            Open on Naukri
          </Button>
          <Button
            variant="secondary"
            size="sm"
            icon={<Package size={14} />}
            onClick={() => onGeneratePack(job.id)}
          >
            Application Pack
          </Button>
          <Button
            variant="ghost"
            size="sm"
            icon={<Trash2 size={14} />}
            onClick={() => onDelete(job.id)}
            aria-label={`Delete ${job.title}`}
          />
        </div>
      </CardBody>
    </Card>
  );
};
