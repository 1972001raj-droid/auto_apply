import React, { useEffect, useState } from 'react';
import { useJobStore } from '@/store/jobStore';
import { useProfileStore } from '@/store/profileStore';
import { db } from '@/db/schema';
import { generateApplicationPack } from '@/ai/drafts';
import type { ApplicationPack, ApplicationPackItem } from '@/types/job';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import {
  Package, FileText, MessageSquare, BarChart2, ClipboardList,
  AlertTriangle, RefreshCw, CheckCircle, ExternalLink,
} from 'lucide-react';

const ITEM_TYPE_CONFIG = {
  resume_suggestion: { icon: <FileText size={16} />, label: 'Resume Suggestions', color: 'primary' as const },
  cover_letter: { icon: <MessageSquare size={16} />, label: 'Cover Letter', color: 'purple' as const },
  question_answer: { icon: <MessageSquare size={16} />, label: 'Interview Q&A', color: 'info' as const },
  match_explanation: { icon: <BarChart2 size={16} />, label: 'Match Analysis', color: 'default' as const },
  checklist: { icon: <ClipboardList size={16} />, label: 'Checklist', color: 'success' as const },
};

export const ApplicationPackPage: React.FC = () => {
  const { jobs } = useJobStore();
  const { profile } = useProfileStore();

  const [selectedJobId, setSelectedJobId] = useState('');
  const [pack, setPack] = useState<ApplicationPack | null>(null);
  const [activeItem, setActiveItem] = useState<ApplicationPackItem | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (jobs.length > 0 && !selectedJobId) {
      setSelectedJobId(jobs[0].id);
    }
  }, [jobs, selectedJobId]);

  useEffect(() => {
    if (!selectedJobId) return;
    // Load existing pack from DB
    db.applicationPacks.where('jobId').equals(selectedJobId).first().then((existing: ApplicationPack | undefined) => {
      if (existing) {
        setPack(existing);
        setActiveItem(existing.items[0] ?? null);
      } else {
        setPack(null);
        setActiveItem(null);
      }
    });
  }, [selectedJobId]);

  const handleGenerate = async () => {
    const job = jobs.find((j) => j.id === selectedJobId);
    if (!job || !profile) return;

    setGenerating(true);
    try {
      const newPack = generateApplicationPack(job, profile);

      // Delete existing pack for this job
      await db.applicationPacks.where('jobId').equals(selectedJobId).delete();
      await db.applicationPacks.put(newPack);

      setPack(newPack);
      setActiveItem(newPack.items[0] ?? null);

      // Update job with pack reference
      await db.jobs.update(selectedJobId, { applicationPackId: newPack.id, status: 'Preparing' });
    } finally {
      setGenerating(false);
    }
  };

  const handleVerifyItem = async (itemId: string) => {
    if (!pack) return;
    const updated = {
      ...pack,
      items: pack.items.map((i) =>
        i.id === itemId ? { ...i, userVerified: true, updatedAt: new Date().toISOString() } : i,
      ),
      updatedAt: new Date().toISOString(),
    };
    await db.applicationPacks.put(updated);
    setPack(updated);
    if (activeItem?.id === itemId) setActiveItem(updated.items.find((i) => i.id === itemId) ?? null);
  };

  const selectedJob = jobs.find((j) => j.id === selectedJobId);

  const jobOptions = jobs.map((j) => ({
    value: j.id,
    label: `${j.title} — ${j.company}`,
  }));

  const allVerified = pack?.items.filter((i) => i.isDraft).every((i) => i.userVerified) ?? false;

  const handleOpenNaukri = () => {
    if (!selectedJob) return;
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      chrome.tabs.create({ url: selectedJob.url, active: true });
    } else {
      window.open(selectedJob.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <div className="page pack-page">
      {/* Job selector */}
      <Card>
        <CardBody>
          <div className="pack-selector">
            <Select
              label="Select Job"
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              options={[{ value: '', label: 'Choose a job…' }, ...jobOptions]}
              fullWidth={false}
            />
            <Button
              variant="primary"
              icon={<RefreshCw size={15} />}
              onClick={handleGenerate}
              loading={generating}
              disabled={!selectedJobId || !profile}
              title={!profile ? 'Complete your profile first' : 'Generate or re-generate the application pack'}
            >
              {pack ? 'Regenerate Pack' : 'Generate Pack'}
            </Button>
            {selectedJob && (
              <Button
                variant="secondary"
                icon={<ExternalLink size={15} />}
                onClick={handleOpenNaukri}
              >
                Open Job on Naukri
              </Button>
            )}
          </div>
          {!profile && (
            <div className="alert alert-warning">
              <AlertTriangle size={16} />
              <span>Complete your Profile Vault to generate an application pack.</span>
            </div>
          )}
        </CardBody>
      </Card>

      {!pack && selectedJobId && (
        <div className="empty-state">
          <Package size={48} />
          <h3>No Application Pack Yet</h3>
          <p>Click "Generate Pack" to create resume suggestions, a cover letter draft, interview Q&A, and a pre-application checklist.</p>
        </div>
      )}

      {pack && (
        <div className="pack-layout">
          {/* Left: item list */}
          <div className="pack-sidebar">
            {pack.items.map((item) => {
              const cfg = ITEM_TYPE_CONFIG[item.type];
              return (
                <button
                  key={item.id}
                  className={`pack-item-btn ${activeItem?.id === item.id ? 'pack-item-active' : ''}`}
                  onClick={() => setActiveItem(item)}
                >
                  <span className="pack-item-icon" aria-hidden="true">{cfg.icon}</span>
                  <span className="pack-item-label">{cfg.label}</span>
                  <div className="pack-item-badges">
                    {item.isDraft && <Badge variant="warning" size="sm">Draft</Badge>}
                    {item.userVerified && <CheckCircle size={14} className="verified-icon" />}
                  </div>
                </button>
              );
            })}

            {allVerified && (
              <div className="pack-ready">
                <CheckCircle size={16} />
                <p>All items reviewed! You're ready to apply.</p>
                <Button variant="success" size="sm" icon={<ExternalLink size={14} />} onClick={handleOpenNaukri}>
                  Open on Naukri & Apply
                </Button>
              </div>
            )}
          </div>

          {/* Right: item content */}
          {activeItem && (
            <Card className="pack-content">
              <CardHeader
                title={ITEM_TYPE_CONFIG[activeItem.type].label}
                subtitle={activeItem.isDraft ? '⚠️ Draft — review every word before using' : undefined}
                action={
                  activeItem.isDraft && !activeItem.userVerified ? (
                    <Button
                      variant="success"
                      size="sm"
                      icon={<CheckCircle size={14} />}
                      onClick={() => handleVerifyItem(activeItem.id)}
                    >
                      Mark Reviewed
                    </Button>
                  ) : activeItem.userVerified ? (
                    <Badge variant="success">Reviewed ✓</Badge>
                  ) : null
                }
              />
              <CardBody>
                {activeItem.isDraft && !activeItem.userVerified && (
                  <div className="draft-notice">
                    <AlertTriangle size={16} />
                    <p>
                      <strong>This is a draft.</strong> Review every section carefully.
                      Replace placeholder text. Verify all claims are truthful.
                      Click "Mark Reviewed" only after thorough review.
                    </p>
                  </div>
                )}
                <pre className="pack-content-text">{activeItem.content}</pre>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
