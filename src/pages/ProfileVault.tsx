import React, { useEffect, useState } from 'react';
import { useProfileStore } from '@/store/profileStore';
import { useVaultStore } from '@/store/vaultStore';
import { LockScreen } from '@/components/vault/LockScreen';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Badge } from '@/components/ui/Badge';
import {
  Save, Download, Trash2, Plus, X,
  User, Briefcase, GraduationCap, Award, Settings,
  AlertCircle, CheckCircle,
} from 'lucide-react';
import { Tabs, TabPanel } from '@/components/ui/Tabs';
import type { UserProfile, WorkExperience, Education, Certification } from '@/types/profile';
import { nanoid } from '@/utils/nanoid';
import { exportVault, deleteAllData } from '@/crypto/vault';
import { Modal } from '@/components/ui/Modal';

const PROFILE_TABS = [
  { id: 'basic', label: 'Basic Info', icon: <User size={15} /> },
  { id: 'experience', label: 'Experience', icon: <Briefcase size={15} /> },
  { id: 'education', label: 'Education', icon: <GraduationCap size={15} /> },
  { id: 'certifications', label: 'Certifications', icon: <Award size={15} /> },
  { id: 'preferences', label: 'Preferences', icon: <Settings size={15} /> },
];

const EMPTY_PROFILE: UserProfile = {
  id: 'primary',
  fullName: '', currentTitle: '', currentCompany: '', email: '',
  phone: '', location: '', linkedinUrl: '', portfolioUrl: '',
  totalExperienceYears: 0,
  primarySkills: [], secondarySkills: [],
  certifications: [], workExperience: [], education: [],
  resumes: [], savedAnswers: [],
  preferences: {
    preferredLocations: [], preferredWorkModes: [],
    preferredIndustries: [], preferredEmploymentTypes: [],
    excludedKeywords: [],
  },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export const ProfileVault: React.FC = () => {
  const { state: vaultState } = useVaultStore();
  const { profile, loadProfile, saveProfile } = useProfileStore();

  const [form, setForm] = useState<UserProfile>(EMPTY_PROFILE);
  const [activeTab, setActiveTab] = useState('basic');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [secSkillInput, setSecSkillInput] = useState('');

  useEffect(() => {
    if (vaultState === 'unlocked') loadProfile();
  }, [vaultState, loadProfile]);

  useEffect(() => {
    if (profile) setForm(profile);
  }, [profile]);

  if (vaultState !== 'unlocked') return <LockScreen />;

  const update = (field: keyof UserProfile, value: unknown) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const updatePref = (field: keyof UserProfile['preferences'], value: unknown) => {
    setForm((prev) => ({ ...prev, preferences: { ...prev.preferences, [field]: value } }));
  };

  const addSkill = (skill: string, field: 'primarySkills' | 'secondarySkills') => {
    const trimmed = skill.trim();
    if (!trimmed || form[field].includes(trimmed)) return;
    update(field, [...form[field], trimmed]);
    if (field === 'primarySkills') setSkillInput('');
    else setSecSkillInput('');
  };

  const removeSkill = (skill: string, field: 'primarySkills' | 'secondarySkills') => {
    update(field, form[field].filter((s) => s !== skill));
  };

  const handleSave = async () => {
    if (!form.fullName.trim() || !form.email.trim()) {
      setMessage({ type: 'error', text: 'Full name and email are required.' });
      return;
    }
    setSaving(true);
    try {
      await saveProfile(form);
      setMessage({ type: 'success', text: 'Profile saved and encrypted successfully.' });
    } catch (e) {
      setMessage({ type: 'error', text: String(e) });
    } finally {
      setSaving(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await exportVault();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `naukri-copilot-vault-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      setMessage({ type: 'error', text: String(e) });
    }
  };

  const handleDeleteAll = async () => {
    await deleteAllData();
    setDeleteModalOpen(false);
    window.location.reload();
  };

  const addExp = () => {
    const exp: WorkExperience = {
      id: nanoid(), company: '', title: '', startDate: '', isCurrent: false,
      description: '', skills: [], location: '',
    };
    update('workExperience', [...form.workExperience, exp]);
  };

  const updateExp = (idx: number, field: keyof WorkExperience, value: unknown) => {
    const updated = form.workExperience.map((e, i) =>
      i === idx ? { ...e, [field]: value } : e,
    );
    update('workExperience', updated);
  };

  const removeExp = (idx: number) => {
    update('workExperience', form.workExperience.filter((_, i) => i !== idx));
  };

  const addEdu = () => {
    const edu: Education = {
      id: nanoid(), institution: '', degree: '',
      fieldOfStudy: '', startYear: new Date().getFullYear(),
    };
    update('education', [...form.education, edu]);
  };

  const updateEdu = (idx: number, field: keyof Education, value: unknown) => {
    const updated = form.education.map((e, i) =>
      i === idx ? { ...e, [field]: value } : e,
    );
    update('education', updated);
  };

  const removeEdu = (idx: number) => {
    update('education', form.education.filter((_, i) => i !== idx));
  };

  return (
    <div className="page profile-page">
      {/* Action bar */}
      <div className="profile-actions">
        <Button variant="primary" icon={<Save size={15} />} onClick={handleSave} loading={saving}>
          Save Profile
        </Button>
        <Button variant="secondary" icon={<Download size={15} />} onClick={handleExport}>
          Export Vault
        </Button>
        <Button variant="danger" icon={<Trash2 size={15} />} onClick={() => setDeleteModalOpen(true)}>
          Delete All Data
        </Button>
      </div>

      {/* Message */}
      {message && (
        <div className={`alert alert-${message.type}`}>
          {message.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{message.text}</span>
          <button onClick={() => setMessage(null)} aria-label="Dismiss">×</button>
        </div>
      )}

      {/* Tabs */}
      <Tabs tabs={PROFILE_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Basic Info */}
      <TabPanel tabId="basic" activeTab={activeTab}>
        <Card>
          <CardHeader title="Personal Information" subtitle="Your contact and professional details" />
          <CardBody>
            <div className="form-grid">
              <Input label="Full Name" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} required placeholder="Rahul Sharma" />
              <Input label="Current Job Title" value={form.currentTitle} onChange={(e) => update('currentTitle', e.target.value)} placeholder="Senior Software Engineer" />
              <Input label="Current Company" value={form.currentCompany ?? ''} onChange={(e) => update('currentCompany', e.target.value)} placeholder="Infosys" />
              <Input label="Email" type="email" value={form.email} onChange={(e) => update('email', e.target.value)} required placeholder="rahul@example.com" />
              <Input label="Phone" type="tel" value={form.phone ?? ''} onChange={(e) => update('phone', e.target.value)} placeholder="+91 9876543210" />
              <Input label="Location" value={form.location} onChange={(e) => update('location', e.target.value)} placeholder="Bangalore, Karnataka" />
              <Input label="Total Experience (years)" type="number" value={String(form.totalExperienceYears)} onChange={(e) => update('totalExperienceYears', Number(e.target.value))} />
              <Input label="LinkedIn URL" type="url" value={form.linkedinUrl ?? ''} onChange={(e) => update('linkedinUrl', e.target.value)} placeholder="https://linkedin.com/in/..." />
              <Input label="Portfolio / GitHub URL" type="url" value={form.portfolioUrl ?? ''} onChange={(e) => update('portfolioUrl', e.target.value)} placeholder="https://github.com/..." />
            </div>

            {/* Primary Skills */}
            <div className="skill-section">
              <h4 className="skill-section-title">Primary Skills</h4>
              <div className="skill-input-row">
                <Input
                  placeholder="Add skill (press Enter)"
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(skillInput, 'primarySkills'); } }}
                  fullWidth={false}
                />
                <Button variant="secondary" size="sm" onClick={() => addSkill(skillInput, 'primarySkills')} icon={<Plus size={14} />}>Add</Button>
              </div>
              <div className="skill-tags">
                {form.primarySkills.map((s) => (
                  <span key={s} className="skill-tag skill-tag-primary">
                    {s}
                    <button onClick={() => removeSkill(s, 'primarySkills')} aria-label={`Remove ${s}`}><X size={12} /></button>
                  </span>
                ))}
              </div>
            </div>

            {/* Secondary Skills */}
            <div className="skill-section">
              <h4 className="skill-section-title">Secondary Skills</h4>
              <div className="skill-input-row">
                <Input
                  placeholder="Add secondary skill"
                  value={secSkillInput}
                  onChange={(e) => setSecSkillInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(secSkillInput, 'secondarySkills'); } }}
                  fullWidth={false}
                />
                <Button variant="secondary" size="sm" onClick={() => addSkill(secSkillInput, 'secondarySkills')} icon={<Plus size={14} />}>Add</Button>
              </div>
              <div className="skill-tags">
                {form.secondarySkills.map((s) => (
                  <span key={s} className="skill-tag skill-tag-secondary">
                    {s}
                    <button onClick={() => removeSkill(s, 'secondarySkills')} aria-label={`Remove ${s}`}><X size={12} /></button>
                  </span>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </TabPanel>

      {/* Experience */}
      <TabPanel tabId="experience" activeTab={activeTab}>
        <Card>
          <CardHeader
            title="Work Experience"
            action={<Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={addExp}>Add</Button>}
          />
          <CardBody>
            {form.workExperience.length === 0 && (
              <p className="empty-msg">No work experience added yet.</p>
            )}
            {form.workExperience.map((exp, idx) => (
              <div key={exp.id} className="exp-entry">
                <div className="exp-entry-header">
                  <Badge variant="primary" size="sm">#{idx + 1}</Badge>
                  <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => removeExp(idx)} aria-label="Remove" />
                </div>
                <div className="form-grid">
                  <Input label="Company" value={exp.company} onChange={(e) => updateExp(idx, 'company', e.target.value)} />
                  <Input label="Job Title" value={exp.title} onChange={(e) => updateExp(idx, 'title', e.target.value)} />
                  <Input label="Start Date (YYYY-MM)" value={exp.startDate} onChange={(e) => updateExp(idx, 'startDate', e.target.value)} placeholder="2020-06" />
                  <Input label="End Date" value={exp.endDate ?? ''} onChange={(e) => updateExp(idx, 'endDate', e.target.value)} placeholder="2022-12 or leave blank if current" disabled={exp.isCurrent} />
                  <Input label="Location" value={exp.location ?? ''} onChange={(e) => updateExp(idx, 'location', e.target.value)} />
                </div>
                <Textarea label="Description" value={exp.description} onChange={(e) => updateExp(idx, 'description', e.target.value)} rows={3} placeholder="Describe your role and achievements..." />
              </div>
            ))}
          </CardBody>
        </Card>
      </TabPanel>

      {/* Education */}
      <TabPanel tabId="education" activeTab={activeTab}>
        <Card>
          <CardHeader
            title="Education"
            action={<Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={addEdu}>Add</Button>}
          />
          <CardBody>
            {form.education.length === 0 && <p className="empty-msg">No education added yet.</p>}
            {form.education.map((edu, idx) => (
              <div key={edu.id} className="exp-entry">
                <div className="exp-entry-header">
                  <Badge variant="info" size="sm">#{idx + 1}</Badge>
                  <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => removeEdu(idx)} aria-label="Remove" />
                </div>
                <div className="form-grid">
                  <Input label="Institution" value={edu.institution} onChange={(e) => updateEdu(idx, 'institution', e.target.value)} />
                  <Input label="Degree" value={edu.degree} onChange={(e) => updateEdu(idx, 'degree', e.target.value)} placeholder="B.Tech, M.Sc, MBA..." />
                  <Input label="Field of Study" value={edu.fieldOfStudy} onChange={(e) => updateEdu(idx, 'fieldOfStudy', e.target.value)} />
                  <Input label="Start Year" type="number" value={String(edu.startYear)} onChange={(e) => updateEdu(idx, 'startYear', Number(e.target.value))} />
                  <Input label="End Year" type="number" value={String(edu.endYear ?? '')} onChange={(e) => updateEdu(idx, 'endYear', Number(e.target.value) || undefined)} placeholder="Leave blank if ongoing" />
                  <Input label="Grade / CGPA" value={edu.grade ?? ''} onChange={(e) => updateEdu(idx, 'grade', e.target.value)} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </TabPanel>

      {/* Certifications */}
      <TabPanel tabId="certifications" activeTab={activeTab}>
        <Card>
          <CardHeader
            title="Certifications"
            action={
              <Button variant="secondary" size="sm" icon={<Plus size={14} />} onClick={() => {
                const cert: Certification = { id: nanoid(), name: '', issuer: '' };
                update('certifications', [...form.certifications, cert]);
              }}>Add</Button>
            }
          />
          <CardBody>
            {form.certifications.length === 0 && <p className="empty-msg">No certifications added yet.</p>}
            {form.certifications.map((cert, idx) => (
              <div key={cert.id} className="exp-entry">
                <div className="exp-entry-header">
                  <Badge variant="success" size="sm">#{idx + 1}</Badge>
                  <Button variant="ghost" size="sm" icon={<Trash2 size={14} />} onClick={() => update('certifications', form.certifications.filter((_, i) => i !== idx))} />
                </div>
                <div className="form-grid">
                  <Input label="Certification Name" value={cert.name} onChange={(e) => { const c = [...form.certifications]; c[idx] = { ...c[idx], name: e.target.value }; update('certifications', c); }} />
                  <Input label="Issuing Organization" value={cert.issuer} onChange={(e) => { const c = [...form.certifications]; c[idx] = { ...c[idx], issuer: e.target.value }; update('certifications', c); }} />
                  <Input label="Issue Date (YYYY-MM)" value={cert.issueDate ?? ''} onChange={(e) => { const c = [...form.certifications]; c[idx] = { ...c[idx], issueDate: e.target.value }; update('certifications', c); }} />
                  <Input label="Credential URL" type="url" value={cert.url ?? ''} onChange={(e) => { const c = [...form.certifications]; c[idx] = { ...c[idx], url: e.target.value }; update('certifications', c); }} />
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      </TabPanel>

      {/* Preferences */}
      <TabPanel tabId="preferences" activeTab={activeTab}>
        <Card>
          <CardHeader title="Job Preferences" subtitle="Used for match scoring and filtering" />
          <CardBody>
            <div className="form-grid">
              <Input
                label="Preferred Locations (comma-separated)"
                value={form.preferences.preferredLocations.join(', ')}
                onChange={(e) => updatePref('preferredLocations', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                placeholder="Bangalore, Mumbai, Hyderabad"
              />
              <Input
                label="Target Salary Min (LPA)"
                type="number"
                value={String(form.preferences.targetSalaryMin ?? '')}
                onChange={(e) => updatePref('targetSalaryMin', Number(e.target.value) || undefined)}
              />
              <Input
                label="Target Salary Max (LPA)"
                type="number"
                value={String(form.preferences.targetSalaryMax ?? '')}
                onChange={(e) => updatePref('targetSalaryMax', Number(e.target.value) || undefined)}
              />
              <Input
                label="Notice Period (days)"
                type="number"
                value={String(form.preferences.noticePeriodDays ?? '')}
                onChange={(e) => updatePref('noticePeriodDays', Number(e.target.value) || undefined)}
              />
              <Input
                label="Excluded Keywords (comma-separated)"
                value={form.preferences.excludedKeywords.join(', ')}
                onChange={(e) => updatePref('excludedKeywords', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
                hint="Jobs matching these words will score 0"
                placeholder="unpaid, commission-only"
              />
              <Input
                label="Preferred Industries (comma-separated)"
                value={form.preferences.preferredIndustries.join(', ')}
                onChange={(e) => updatePref('preferredIndustries', e.target.value.split(',').map((s) => s.trim()).filter(Boolean))}
              />
            </div>
          </CardBody>
        </Card>
      </TabPanel>

      {/* Delete All Confirmation */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete All Data"
        size="sm"
        footer={
          <div className="modal-footer-btns">
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDeleteAll}>Yes, Delete Everything</Button>
          </div>
        }
      >
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <p>This will permanently delete <strong>all your data</strong> — profile, jobs, applications, and settings. This action cannot be undone.</p>
        </div>
      </Modal>
    </div>
  );
};
