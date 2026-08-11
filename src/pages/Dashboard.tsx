import React, { useEffect, useMemo } from 'react';
import {
  Briefcase, CheckCircle, Star, TrendingUp, Bell,
  Trophy, XCircle, Archive, Plus, ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useJobStore } from '@/store/jobStore';
import { StatCard } from '@/components/dashboard/StatCard';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { StatusBadge } from '@/components/tracker/StatusBadge';
import { Progress } from '@/components/ui/Progress';
import type { DashboardStats } from '@/types/application';

export const Dashboard: React.FC = () => {
  const { jobs, loadJobs, loading } = useJobStore();
  const navigate = useNavigate();

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const stats = useMemo<DashboardStats>(() => {
    const followUpsDue = 0; // Would come from applicationRecords in full impl
    return {
      totalImported: jobs.length,
      bestMatches: jobs.filter((j) => (j.matchScore?.total ?? 0) >= 70).length,
      preparing: jobs.filter((j) => j.status === 'Preparing').length,
      readyToApply: jobs.filter((j) => j.status === 'Ready to Apply').length,
      applied: jobs.filter((j) => j.status === 'Applied').length,
      interviews: jobs.filter((j) => j.status === 'Interview').length,
      offers: jobs.filter((j) => j.status === 'Offer').length,
      rejected: jobs.filter((j) => j.status === 'Rejected').length,
      followUpsDue,
      followUpsOverdue: 0,
    };
  }, [jobs]);

  const topMatches = useMemo(
    () =>
      [...jobs]
        .filter((j) => j.matchScore)
        .sort((a, b) => (b.matchScore?.total ?? 0) - (a.matchScore?.total ?? 0))
        .slice(0, 5),
    [jobs],
  );

  const recentJobs = useMemo(
    () => [...jobs].sort((a, b) => b.importedAt.localeCompare(a.importedAt)).slice(0, 5),
    [jobs],
  );

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <p>Loading your dashboard…</p>
      </div>
    );
  }

  return (
    <div className="page dashboard-page">
      {/* Hero */}
      <div className="dashboard-hero">
        <h2 className="dashboard-welcome">
          Welcome to <span className="text-accent">Naukri Copilot</span>
        </h2>
        <p className="dashboard-subtitle">
          Your private, encrypted job application assistant. All data stays on your device.
        </p>
        {jobs.length === 0 && (
          <Button
            variant="primary"
            size="lg"
            icon={<Plus size={18} />}
            onClick={() => navigate('/jobs')}
          >
            Import Your First Jobs
          </Button>
        )}
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        <StatCard label="Jobs Imported" value={stats.totalImported} icon={<Briefcase size={22} />} color="primary" />
        <StatCard label="Best Matches (≥70)" value={stats.bestMatches} icon={<Star size={22} />} color="success" highlight={stats.bestMatches > 0} />
        <StatCard label="Applied" value={stats.applied} icon={<CheckCircle size={22} />} color="primary" />
        <StatCard label="Interviews" value={stats.interviews} icon={<TrendingUp size={22} />} color="warning" />
        <StatCard label="Offers" value={stats.offers} icon={<Trophy size={22} />} color="success" highlight={stats.offers > 0} />
        <StatCard label="Follow-ups Due" value={stats.followUpsDue} icon={<Bell size={22} />} color="warning" />
        <StatCard label="Rejected" value={stats.rejected} icon={<XCircle size={22} />} color="danger" />
        <StatCard label="Archived" value={jobs.filter((j) => j.status === 'Archived').length} icon={<Archive size={22} />} color="primary" />
      </div>

      {/* Application Pipeline */}
      <div className="dashboard-pipeline">
        <Card>
          <CardHeader title="Application Pipeline" />
          <CardBody>
            {[
              { label: 'Saved', count: jobs.filter((j) => j.status === 'Saved').length, color: '#6b7280' },
              { label: 'Preparing', count: stats.preparing, color: '#3b82f6' },
              { label: 'Ready to Apply', count: stats.readyToApply, color: '#8b5cf6' },
              { label: 'Applied', count: stats.applied, color: '#0ea5e9' },
              { label: 'Interview', count: stats.interviews, color: '#f59e0b' },
              { label: 'Offer', count: stats.offers, color: '#10b981' },
            ].map(({ label, count, color }) => (
              <div key={label} className="pipeline-row">
                <span className="pipeline-label">{label}</span>
                <div className="pipeline-bar-wrap">
                  <div
                    className="pipeline-bar"
                    style={{
                      width: jobs.length > 0 ? `${(count / jobs.length) * 100}%` : '0%',
                      backgroundColor: color,
                    }}
                    role="img"
                    aria-label={`${count} jobs in ${label}`}
                  />
                </div>
                <span className="pipeline-count">{count}</span>
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Top Matches */}
        {topMatches.length > 0 && (
          <Card>
            <CardHeader
              title="Top Matches"
              subtitle="Highest scoring jobs"
              action={
                <Button variant="ghost" size="sm" onClick={() => navigate('/jobs')}
                  icon={<ArrowRight size={14} />} iconPosition="right">
                  All Jobs
                </Button>
              }
            />
            <CardBody>
              {topMatches.map((job) => (
                <div key={job.id} className="match-row">
                  <div className="match-info">
                    <p className="match-title">{job.title}</p>
                    <p className="match-company">{job.company}</p>
                  </div>
                  <div className="match-score">
                    <Progress value={job.matchScore?.total ?? 0} size="sm" />
                    <span className="match-score-num">{job.matchScore?.total ?? 0}</span>
                  </div>
                  <StatusBadge status={job.status} size="sm" />
                </div>
              ))}
            </CardBody>
          </Card>
        )}
      </div>

      {/* Recent activity */}
      {recentJobs.length > 0 && (
        <Card>
          <CardHeader
            title="Recently Added"
            action={
              <Button variant="ghost" size="sm" onClick={() => navigate('/jobs')}
                icon={<ArrowRight size={14} />} iconPosition="right">
                View All
              </Button>
            }
          />
          <CardBody>
            <div className="recent-list">
              {recentJobs.map((job) => (
                <div key={job.id} className="recent-item">
                  <div>
                    <p className="recent-title">{job.title}</p>
                    <p className="recent-meta">{job.company} · {new Date(job.importedAt).toLocaleDateString('en-IN')}</p>
                  </div>
                  <StatusBadge status={job.status} size="sm" />
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
};
