import React, { useState } from 'react';
import { useProfileStore } from '@/store/profileStore';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Textarea } from '@/components/ui/Textarea';
import { nanoid } from '@/utils/nanoid';
import { FileText, Plus, Trash2, Edit, Eye } from 'lucide-react';
import type { Resume } from '@/types/profile';

export const Resumes: React.FC = () => {
  const { profile, saveProfile } = useProfileStore();
  const [editResume, setEditResume] = useState<Resume | null>(null);
  const [viewResume, setViewResume] = useState<Resume | null>(null);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const [targetRoles, setTargetRoles] = useState('');
  const [saving, setSaving] = useState(false);

  const resumes = profile?.resumes ?? [];

  const openEdit = (resume?: Resume) => {
    if (resume) {
      setEditResume(resume);
      setName(resume.name);
      setContent(resume.content);
      setTargetRoles(resume.targetRoles.join(', '));
    } else {
      setEditResume({ id: nanoid(), name: '', content: '', targetRoles: [], targetSkills: [], createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
      setName('');
      setContent('');
      setTargetRoles('');
    }
  };

  const handleSave = async () => {
    if (!profile || !editResume) return;
    setSaving(true);
    const now = new Date().toISOString();
    const updated: Resume = {
      ...editResume,
      name: name.trim() || 'Untitled',
      content,
      targetRoles: targetRoles.split(',').map((s) => s.trim()).filter(Boolean),
      updatedAt: now,
    };

    const existingIdx = profile.resumes.findIndex((r) => r.id === updated.id);
    let newResumes: Resume[];
    if (existingIdx >= 0) {
      newResumes = profile.resumes.map((r) => (r.id === updated.id ? updated : r));
    } else {
      newResumes = [...profile.resumes, updated];
    }

    await saveProfile({ ...profile, resumes: newResumes });
    setEditResume(null);
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    if (!profile) return;
    await saveProfile({ ...profile, resumes: profile.resumes.filter((r) => r.id !== id) });
  };

  return (
    <div className="page resumes-page">
      <div className="page-actions">
        <Button variant="primary" icon={<Plus size={15} />} onClick={() => openEdit()}>
          New Resume Version
        </Button>
      </div>

      {resumes.length === 0 ? (
        <Card>
          <CardBody>
            <div className="empty-state">
              <FileText size={48} />
              <h3>No Resume Versions</h3>
              <p>Create multiple resume versions targeting different roles. Store them encrypted in your vault.</p>
              <Button variant="primary" icon={<Plus size={16} />} onClick={() => openEdit()}>
                Create Your First Resume
              </Button>
            </div>
          </CardBody>
        </Card>
      ) : (
        <div className="resumes-grid">
          {resumes.map((resume) => (
            <Card key={resume.id} variant="default">
              <CardHeader
                title={resume.name}
                subtitle={`Target: ${resume.targetRoles.join(', ') || 'General'}`}
                action={
                  <div className="card-actions">
                    <Button variant="ghost" size="sm" icon={<Eye size={14} />} onClick={() => setViewResume(resume)} />
                    <Button variant="ghost" size="sm" icon={<Edit size={14} />} onClick={() => openEdit(resume)} />
                    <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => handleDelete(resume.id)} />
                  </div>
                }
              />
              <CardBody>
                <p className="resume-preview">{resume.content.slice(0, 200)}{resume.content.length > 200 ? '…' : ''}</p>
                <p className="resume-updated">
                  Updated: {new Date(resume.updatedAt).toLocaleDateString('en-IN')}
                </p>
              </CardBody>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Modal */}
      <Modal
        isOpen={!!editResume}
        onClose={() => setEditResume(null)}
        title={editResume && profile?.resumes.some((r) => r.id === editResume.id) ? 'Edit Resume' : 'New Resume Version'}
        size="lg"
        footer={
          <div className="modal-footer-btns">
            <Button variant="ghost" onClick={() => setEditResume(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>Save Resume</Button>
          </div>
        }
      >
        <div className="form-grid">
          <div>
            <label className="input-label">Resume Name</label>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Backend-focused, General, Senior roles" />
          </div>
          <div>
            <label className="input-label">Target Roles (comma-separated)</label>
            <input className="input-field" value={targetRoles} onChange={(e) => setTargetRoles(e.target.value)} placeholder="Senior Engineer, Tech Lead, Architect" />
          </div>
        </div>
        <Textarea
          label="Resume Content (plain text or markdown)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={15}
          placeholder="Paste your resume content here..."
          showCount
          maxLength={10000}
        />
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={!!viewResume}
        onClose={() => setViewResume(null)}
        title={viewResume?.name ?? 'Resume'}
        size="lg"
      >
        <pre className="resume-view-content">{viewResume?.content}</pre>
      </Modal>
    </div>
  );
};
