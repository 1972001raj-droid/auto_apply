import React, { useEffect, useState } from 'react';
import { useJobStore } from '@/store/jobStore';
import { useProfileStore } from '@/store/profileStore';
import { useUIStore } from '@/store/uiStore';
import { JobCard } from '@/components/jobs/JobCard';
import { JobImporter } from '@/components/jobs/JobImporter';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardBody } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import {
  Plus, Search, RefreshCw, AlertCircle,
} from 'lucide-react';
import type { JobStatus } from '@/types/job';
import type { NaukriJob } from '@/types/job';
import { computeMatchScore } from '@/scoring/matchScore';

const STATUS_FILTER_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'Saved', label: 'Saved' },
  { value: 'Preparing', label: 'Preparing' },
  { value: 'Ready to Apply', label: 'Ready to Apply' },
  { value: 'Applied', label: 'Applied' },
  { value: 'Interview', label: 'Interview' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Offer', label: 'Offer' },
  { value: 'Archived', label: 'Archived' },
];

const SORT_OPTIONS = [
  { value: 'score', label: 'Match Score (High → Low)' },
  { value: 'date', label: 'Date Added (Newest)' },
  { value: 'title', label: 'Title (A–Z)' },
  { value: 'company', label: 'Company (A–Z)' },
];

export const NaukriJobs: React.FC = () => {
  const { jobs, loadJobs, addJob, updateJob, deleteJob, importFromCsv, loading, error, clearError } =
    useJobStore();
  const { profile } = useProfileStore();
  const { settings } = useUIStore();

  const [importOpen, setImportOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | ''>('');
  const [sortBy, setSortBy] = useState('score');
  const [rescoring, setRescoring] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<NaukriJob | null>(null);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const filteredJobs = React.useMemo(() => {
    let result = [...jobs];
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (j) =>
          j.title.toLowerCase().includes(q) ||
          j.company.toLowerCase().includes(q) ||
          j.location.toLowerCase().includes(q),
      );
    }
    if (statusFilter) {
      result = result.filter((j) => j.status === statusFilter);
    }
    result.sort((a, b) => {
      if (sortBy === 'score') return (b.matchScore?.total ?? 0) - (a.matchScore?.total ?? 0);
      if (sortBy === 'date') return b.importedAt.localeCompare(a.importedAt);
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'company') return a.company.localeCompare(b.company);
      return 0;
    });
    return result;
  }, [jobs, search, statusFilter, sortBy]);

  const handleRescore = async () => {
    if (!profile) return;
    setRescoring(true);
    try {
      const weights = settings.defaultScoringWeights;
      for (const job of jobs) {
        const matchScore = computeMatchScore(job, profile, weights);
        await updateJob(job.id, { matchScore });
      }
      await loadJobs();
    } finally {
      setRescoring(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    await deleteJob(deleteConfirm.id);
    setDeleteConfirm(null);
  };

  return (
    <div className="page jobs-page">
      {/* Toolbar */}
      <div className="jobs-toolbar">
        <div className="jobs-toolbar-left">
          <Input
            placeholder="Search jobs, companies…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            leadingIcon={<Search size={16} />}
            fullWidth={false}
            className="jobs-search"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as JobStatus | '')}
            options={STATUS_FILTER_OPTIONS}
            fullWidth={false}
          />
          <Select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={SORT_OPTIONS}
            fullWidth={false}
          />
        </div>
        <div className="jobs-toolbar-right">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw size={15} />}
            onClick={handleRescore}
            loading={rescoring}
            disabled={!profile}
            title={!profile ? 'Complete your profile to enable scoring' : 'Re-score all jobs'}
          >
            Re-score All
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Plus size={15} />}
            onClick={() => setImportOpen(true)}
          >
            Add Jobs
          </Button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={clearError}>×</button>
        </div>
      )}

      {/* No profile warning */}
      {!profile && jobs.length > 0 && (
        <div className="alert alert-warning">
          <AlertCircle size={16} />
          <span>Complete your Profile Vault to enable match scoring.</span>
        </div>
      )}

      {/* Job count */}
      <p className="jobs-count">
        Showing <strong>{filteredJobs.length}</strong> of <strong>{jobs.length}</strong> jobs
      </p>

      {/* Jobs Grid */}
      {loading ? (
        <div className="page-loading"><div className="spinner" /></div>
      ) : filteredJobs.length === 0 ? (
        <Card className="jobs-empty">
          <CardBody>
            <div className="empty-state">
              <span className="empty-icon">📋</span>
              <h3>No jobs yet</h3>
              <p>Import Naukri jobs manually, via CSV, or from a Naukri tab to get started.</p>
              <Button variant="primary" icon={<Plus size={16} />} onClick={() => setImportOpen(true)}>
                Add Your First Job
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="jobs-grid">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onDelete={(id) => setDeleteConfirm(jobs.find((j) => j.id === id) ?? null)}
              onOpenTab={(url) => console.log('Opened:', url)}
              onGeneratePack={(jobId) => console.log('Generate pack for:', jobId)}
              onStatusChange={(id, status) => updateJob(id, { status })}
            />
          ))}
        </div>
      )}

      {/* Import Modal */}
      <JobImporter
        isOpen={importOpen}
        onClose={() => setImportOpen(false)}
        onAddJob={addJob}
        onImportCsv={importFromCsv}
      />

      {/* Delete Confirm Modal */}
      <Modal
        isOpen={!!deleteConfirm}
        onClose={() => setDeleteConfirm(null)}
        title="Delete Job"
        size="sm"
        footer={
          <div className="modal-footer-btns">
            <Button variant="ghost" onClick={() => setDeleteConfirm(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </div>
        }
      >
        <p>
          Are you sure you want to delete <strong>{deleteConfirm?.title}</strong> at{' '}
          <strong>{deleteConfirm?.company}</strong>? This cannot be undone.
        </p>
      </Modal>
    </div>
  );
};
