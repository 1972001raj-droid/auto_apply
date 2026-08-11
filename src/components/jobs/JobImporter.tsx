import React, { useState, useRef } from 'react';
import { Upload, Link, FileText, AlertCircle, CheckCircle, X } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Select } from '@/components/ui/Select';
import { Tabs, TabPanel } from '@/components/ui/Tabs';
import type { NaukriJob } from '@/types/job';
import type { ImportResult } from '@/types/application';
import { CSV_TEMPLATE_HEADERS } from '@/scoring/matchScore';

interface JobImporterProps {
  isOpen: boolean;
  onClose: () => void;
  onAddJob: (job: Omit<NaukriJob, 'id' | 'importedAt' | 'updatedAt'>) => Promise<NaukriJob>;
  onImportCsv: (csvText: string) => Promise<ImportResult>;
}

const IMPORT_TABS = [
  { id: 'manual', label: 'Manual Entry', icon: <FileText size={15} /> },
  { id: 'csv', label: 'CSV Import', icon: <Upload size={15} /> },
  { id: 'tab', label: 'Current Tab', icon: <Link size={15} /> },
];

const WORK_MODE_OPTIONS = [
  { value: 'On-site', label: 'On-site' },
  { value: 'Remote', label: 'Remote' },
  { value: 'Hybrid', label: 'Hybrid' },
];

const EMP_TYPE_OPTIONS = [
  { value: 'Full-time', label: 'Full-time' },
  { value: 'Part-time', label: 'Part-time' },
  { value: 'Contract', label: 'Contract' },
  { value: 'Internship', label: 'Internship' },
  { value: 'Freelance', label: 'Freelance' },
];

interface ManualForm {
  title: string;
  company: string;
  url: string;
  description: string;
  location: string;
  workMode: string;
  salaryMin: string;
  salaryMax: string;
  experienceMin: string;
  experienceMax: string;
  skills: string;
  industry: string;
  employmentType: string;
  deadline: string;
  notes: string;
}

const EMPTY_FORM: ManualForm = {
  title: '', company: '', url: '', description: '', location: '',
  workMode: 'On-site', salaryMin: '', salaryMax: '', experienceMin: '',
  experienceMax: '', skills: '', industry: '', employmentType: 'Full-time',
  deadline: '', notes: '',
};

export const JobImporter: React.FC<JobImporterProps> = ({
  isOpen, onClose, onAddJob, onImportCsv,
}) => {
  const [activeTab, setActiveTab] = useState('manual');
  const [form, setForm] = useState<ManualForm>(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState<Partial<ManualForm>>({});
  const [csvText, setCsvText] = useState('');
  const [csvResult, setCsvResult] = useState<ImportResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const updateForm = (field: keyof ManualForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateManual = (): boolean => {
    const errs: Partial<ManualForm> = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.url.trim()) errs.url = 'URL is required';
    if (form.url.trim()) {
      try { new URL(form.url); } catch { errs.url = 'Invalid URL format'; }
    }
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateManual()) return;
    setLoading(true);
    setError('');
    try {
      await onAddJob({
        title: form.title.trim(),
        company: form.company.trim(),
        url: form.url.trim(),
        description: form.description.trim(),
        location: form.location.trim(),
        workMode: form.workMode as NaukriJob['workMode'],
        salaryMin: form.salaryMin ? Number(form.salaryMin) : undefined,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : undefined,
        experienceMin: form.experienceMin ? Number(form.experienceMin) : undefined,
        experienceMax: form.experienceMax ? Number(form.experienceMax) : undefined,
        requiredSkills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        industry: form.industry.trim() || undefined,
        employmentType: form.employmentType as NaukriJob['employmentType'],
        deadline: form.deadline || undefined,
        notes: form.notes.trim(),
        status: 'Saved',
        source: 'manual',
      });
      setSuccess(`"${form.title}" added successfully.`);
      setForm(EMPTY_FORM);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleCsvFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setCsvText(ev.target?.result as string ?? '');
    reader.readAsText(file);
  };

  const handleCsvImport = async () => {
    if (!csvText.trim()) { setError('Please paste or upload CSV content first.'); return; }
    setLoading(true);
    setError('');
    try {
      const result = await onImportCsv(csvText);
      setCsvResult(result);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE_HEADERS + '\n'], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'naukri-jobs-template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleAddCurrentTab = async () => {
    setLoading(true);
    setError('');
    try {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (!tab?.url || !tab.url.includes('naukri.com')) {
          setError('Please navigate to a Naukri job page first, then click this button.');
          setLoading(false);
          return;
        }
        await onAddJob({
          title: tab.title ?? 'Naukri Job',
          company: '',
          url: tab.url,
          description: '',
          location: '',
          workMode: 'On-site',
          requiredSkills: [],
          employmentType: 'Full-time',
          notes: '',
          status: 'Saved',
          source: 'tab',
        });
        setSuccess('Current tab added. Please fill in the job details.');
      } else {
        setError('This feature requires the Chrome extension environment.');
      }
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm(EMPTY_FORM);
    setFormErrors({});
    setCsvText('');
    setCsvResult(null);
    setSuccess('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Add Naukri Job"
      description="Import job listings manually, via CSV, or from the current Naukri tab."
      size="lg"
    >
      <Tabs tabs={IMPORT_TABS} activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Alerts */}
      {success && (
        <div className="alert alert-success">
          <CheckCircle size={16} />
          <span>{success}</span>
          <button onClick={() => setSuccess('')} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}
      {error && (
        <div className="alert alert-error">
          <AlertCircle size={16} />
          <span>{error}</span>
          <button onClick={() => setError('')} aria-label="Dismiss"><X size={14} /></button>
        </div>
      )}

      {/* Manual Tab */}
      <TabPanel tabId="manual" activeTab={activeTab}>
        <form onSubmit={handleManualSubmit} className="import-form" noValidate>
          <div className="form-row">
            <Input label="Job Title" value={form.title} onChange={(e) => updateForm('title', e.target.value)} required error={formErrors.title} placeholder="e.g. Senior Software Engineer" />
            <Input label="Company" value={form.company} onChange={(e) => updateForm('company', e.target.value)} placeholder="e.g. Infosys" />
          </div>
          <Input label="Naukri Job URL" value={form.url} onChange={(e) => updateForm('url', e.target.value)} required error={formErrors.url} placeholder="https://www.naukri.com/job-listings-..." type="url" />
          <Textarea label="Job Description" value={form.description} onChange={(e) => updateForm('description', e.target.value)} rows={5} placeholder="Paste the full job description here" hint="Copy this directly from the Naukri job page for best scoring accuracy" />
          <div className="form-row">
            <Input label="Location" value={form.location} onChange={(e) => updateForm('location', e.target.value)} placeholder="e.g. Bangalore, Karnataka" />
            <Select label="Work Mode" value={form.workMode} onChange={(e) => updateForm('workMode', e.target.value)} options={WORK_MODE_OPTIONS} />
          </div>
          <div className="form-row">
            <Input label="Salary Min (LPA)" value={form.salaryMin} onChange={(e) => updateForm('salaryMin', e.target.value)} type="number" placeholder="e.g. 12" />
            <Input label="Salary Max (LPA)" value={form.salaryMax} onChange={(e) => updateForm('salaryMax', e.target.value)} type="number" placeholder="e.g. 20" />
          </div>
          <div className="form-row">
            <Input label="Experience Min (yrs)" value={form.experienceMin} onChange={(e) => updateForm('experienceMin', e.target.value)} type="number" placeholder="e.g. 3" />
            <Input label="Experience Max (yrs)" value={form.experienceMax} onChange={(e) => updateForm('experienceMax', e.target.value)} type="number" placeholder="e.g. 7" />
          </div>
          <Input label="Required Skills" value={form.skills} onChange={(e) => updateForm('skills', e.target.value)} placeholder="React, TypeScript, Node.js" hint="Comma-separated" />
          <div className="form-row">
            <Input label="Industry" value={form.industry} onChange={(e) => updateForm('industry', e.target.value)} placeholder="e.g. IT Services" />
            <Select label="Employment Type" value={form.employmentType} onChange={(e) => updateForm('employmentType', e.target.value)} options={EMP_TYPE_OPTIONS} />
          </div>
          <div className="form-row">
            <Input label="Application Deadline" value={form.deadline} onChange={(e) => updateForm('deadline', e.target.value)} type="date" />
            <Input label="Notes" value={form.notes} onChange={(e) => updateForm('notes', e.target.value)} placeholder="Any personal notes" />
          </div>
          <Button type="submit" variant="primary" size="md" loading={loading} fullWidth>
            Add Job
          </Button>
        </form>
      </TabPanel>

      {/* CSV Tab */}
      <TabPanel tabId="csv" activeTab={activeTab}>
        <div className="csv-import">
          <Button variant="ghost" size="sm" icon={<Upload size={14} />} onClick={downloadTemplate}>
            Download CSV Template
          </Button>
          <div className="csv-upload-area">
            <input ref={fileRef} type="file" accept=".csv" onChange={handleCsvFile} className="sr-only" id="csv-file-input" />
            <label htmlFor="csv-file-input" className="csv-upload-label">
              <Upload size={24} />
              <span>Click to upload CSV file</span>
            </label>
          </div>
          <Textarea label="Or paste CSV content" value={csvText} onChange={(e) => setCsvText(e.target.value)} rows={8} placeholder={CSV_TEMPLATE_HEADERS + '\n"Software Engineer","Wipro","https://naukri.com/...","Full job description","Bangalore","Hybrid","15","25","3","6","React,Node.js","IT","Full-time","2024-12-31","Good role"'} />
          <Button variant="primary" onClick={handleCsvImport} loading={loading} fullWidth>
            Import Jobs from CSV
          </Button>
          {csvResult && (
            <div className="csv-result">
              <p className="csv-result-item csv-result-ok">✅ Imported: {csvResult.imported}</p>
              <p className="csv-result-item csv-result-skip">⏭️ Skipped: {csvResult.skipped}</p>
              {csvResult.duplicates.length > 0 && (
                <p className="csv-result-item csv-result-dup">🔁 Duplicates: {csvResult.duplicates.length}</p>
              )}
              {csvResult.errors.map((err) => (
                <p key={err.row} className="csv-result-item csv-result-err">
                  ❌ Row {err.row}: {err.reason}
                </p>
              ))}
            </div>
          )}
        </div>
      </TabPanel>

      {/* Current Tab */}
      <TabPanel tabId="tab" activeTab={activeTab}>
        <div className="tab-import">
          <div className="tab-import-notice">
            <AlertCircle size={16} />
            <p>
              This will save <strong>only the URL and title</strong> of the currently active browser tab.
              The extension does <strong>not</strong> read, scrape, or parse any page content automatically.
            </p>
          </div>
          <p className="tab-import-instruction">
            1. Navigate to a Naukri job listing in your browser.<br />
            2. Come back here and click the button below.<br />
            3. Fill in the job details manually after it's added.
          </p>
          <Button variant="primary" onClick={handleAddCurrentTab} loading={loading} fullWidth icon={<Link size={16} />}>
            Add Current Tab URL
          </Button>
        </div>
      </TabPanel>
    </Modal>
  );
};
