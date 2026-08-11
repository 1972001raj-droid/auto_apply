import React, { useEffect, useState } from 'react';
import { db } from '@/db/schema';
import { useJobStore } from '@/store/jobStore';
import type { FollowUp, ApplicationRecord } from '@/types/application';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Bell, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { nanoid } from '@/utils/nanoid';

function daysUntil(dateStr: string): number {
  const due = new Date(dateStr).getTime();
  const now = Date.now();
  return Math.ceil((due - now) / (1000 * 60 * 60 * 24));
}

export const FollowUps: React.FC = () => {
  const { jobs } = useJobStore();
  const [records, setRecords] = useState<ApplicationRecord[]>([]);
  const [followUps, setFollowUps] = useState<FollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const recs = await db.applicationRecords.toArray();
      const fups = await db.followUps.toArray();
      setRecords(recs);
      setFollowUps(fups);
      setLoading(false);
    };
    load();
  }, []);

  const handleConfirmApplication = async (jobId: string) => {
    const job = jobs.find((j) => j.id === jobId);
    if (!job) return;

    const now = new Date().toISOString();
    const appliedAt = new Date();

    // Create follow-up reminders for 5 and 7 days
    const fup5: FollowUp = {
      id: nanoid(), applicationId: jobId,
      dueDate: new Date(appliedAt.getTime() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      label: '5-day follow-up',
      notes: `Follow up on your application for ${job.title} at ${job.company}`,
      completed: false,
      alarmId: `followup_${jobId}_5day`,
    };
    const fup7: FollowUp = {
      id: nanoid(), applicationId: jobId,
      dueDate: new Date(appliedAt.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      label: '7-day follow-up',
      notes: `Second follow-up on your application for ${job.title} at ${job.company}`,
      completed: false,
      alarmId: `followup_${jobId}_7day`,
    };

    const record: ApplicationRecord = {
      id: nanoid(), jobId,
      status: 'Applied',
      appliedAt: now,
      followUps: [fup5, fup7],
      notes: '',
      timeline: [{ id: nanoid(), applicationId: jobId, timestamp: now, event: 'Application submitted', toStatus: 'Applied' }],
      savedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    await db.applicationRecords.put(record);
    await db.followUps.bulkPut([fup5, fup7]);
    await db.jobs.update(jobId, { status: 'Applied', updatedAt: now });

    // Create Chrome alarms (5 days = 7200 minutes, 7 days = 10080 minutes)
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'CREATE_ALARM', alarmName: fup5.alarmId, delayInMinutes: 7200, label: fup5.label });
      chrome.runtime.sendMessage({ type: 'CREATE_ALARM', alarmName: fup7.alarmId, delayInMinutes: 10080, label: fup7.label });
    }

    setRecords((prev) => [...prev, record]);
    setFollowUps((prev) => [...prev, fup5, fup7]);
  };

  const handleCompleteFollowUp = async (id: string) => {
    const now = new Date().toISOString();
    await db.followUps.update(id, { completed: true, completedAt: now });
    setFollowUps((prev) => prev.map((f) => f.id === id ? { ...f, completed: true, completedAt: now } : f));
  };

  const appliedJobs = jobs.filter((j) => j.status === 'Applied' || j.status === 'Interview');
  const untracked = appliedJobs.filter((j) => !records.some((r) => r.jobId === j.id));
  const pendingFollowUps = followUps.filter((f) => !f.completed).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const overdueFollowUps = pendingFollowUps.filter((f) => daysUntil(f.dueDate) < 0);
  const upcomingFollowUps = pendingFollowUps.filter((f) => daysUntil(f.dueDate) >= 0);
  const doneFollowUps = followUps.filter((f) => f.completed);

  if (loading) return <div className="page-loading"><div className="spinner" /></div>;

  return (
    <div className="page followups-page">
      {/* Unconfirmed Applied jobs */}
      {untracked.length > 0 && (
        <Card>
          <CardHeader
            title="Confirm Application Submissions"
            subtitle="Did you manually apply to these jobs on Naukri?"
          />
          <CardBody>
            {untracked.map((job) => (
              <div key={job.id} className="confirm-row">
                <div>
                  <p className="confirm-title">{job.title}</p>
                  <p className="confirm-company">{job.company}</p>
                </div>
                <Button
                  variant="success"
                  size="sm"
                  icon={<CheckCircle size={14} />}
                  onClick={() => handleConfirmApplication(job.id)}
                >
                  Yes, I Applied
                </Button>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Overdue */}
      {overdueFollowUps.length > 0 && (
        <Card>
          <CardHeader
            title="Overdue Follow-ups"
            subtitle="These reminders are past their due date"
            action={<Badge variant="danger" dot>{overdueFollowUps.length}</Badge>}
          />
          <CardBody>
            {overdueFollowUps.map((fup) => {
              const job = jobs.find((j) => j.id === fup.applicationId);
              const days = Math.abs(daysUntil(fup.dueDate));
              return (
                <div key={fup.id} className="followup-row followup-overdue">
                  <div className="followup-info">
                    <AlertCircle size={16} className="followup-icon-overdue" />
                    <div>
                      <p className="followup-label">{fup.label}</p>
                      <p className="followup-job">{job?.title ?? 'Unknown'} · {job?.company}</p>
                      <p className="followup-date">{days} day{days !== 1 ? 's' : ''} overdue</p>
                    </div>
                  </div>
                  <Button variant="success" size="sm" onClick={() => handleCompleteFollowUp(fup.id)} icon={<CheckCircle size={14} />}>
                    Done
                  </Button>
                </div>
              );
            })}
          </CardBody>
        </Card>
      )}

      {/* Upcoming */}
      {upcomingFollowUps.length > 0 && (
        <Card>
          <CardHeader title="Upcoming Follow-ups" action={<Badge variant="warning">{upcomingFollowUps.length}</Badge>} />
          <CardBody>
            {upcomingFollowUps.map((fup) => {
              const job = jobs.find((j) => j.id === fup.applicationId);
              const days = daysUntil(fup.dueDate);
              return (
                <div key={fup.id} className="followup-row">
                  <div className="followup-info">
                    <Clock size={16} className="followup-icon" />
                    <div>
                      <p className="followup-label">{fup.label}</p>
                      <p className="followup-job">{job?.title ?? 'Unknown'} · {job?.company}</p>
                      <p className="followup-date">
                        {days === 0 ? 'Due today' : `In ${days} day${days !== 1 ? 's' : ''}`}
                      </p>
                    </div>
                  </div>
                  <Button variant="success" size="sm" onClick={() => handleCompleteFollowUp(fup.id)} icon={<CheckCircle size={14} />}>
                    Done
                  </Button>
                </div>
              );
            })}
          </CardBody>
        </Card>
      )}

      {/* Empty state */}
      {pendingFollowUps.length === 0 && untracked.length === 0 && (
        <Card>
          <CardBody>
            <div className="empty-state">
              <Bell size={48} />
              <h3>No Follow-ups Yet</h3>
              <p>After you apply to a job on Naukri, confirm it here. The extension will automatically set 5-day and 7-day follow-up reminders.</p>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Completed */}
      {doneFollowUps.length > 0 && (
        <Card>
          <CardHeader title="Completed Follow-ups" subtitle="Nice work!" />
          <CardBody>
            {doneFollowUps.map((fup) => {
              const job = jobs.find((j) => j.id === fup.applicationId);
              return (
                <div key={fup.id} className="followup-row followup-done">
                  <CheckCircle size={16} className="followup-icon-done" />
                  <div>
                    <p className="followup-label">{fup.label}</p>
                    <p className="followup-job">{job?.title ?? 'Unknown'} · {job?.company}</p>
                  </div>
                </div>
              );
            })}
          </CardBody>
        </Card>
      )}
    </div>
  );
};
