import React, { useState } from 'react';
import { useUIStore } from '@/store/uiStore';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Checkbox } from '@/components/ui/Checkbox';
import { Badge } from '@/components/ui/Badge';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { Shield, Eye, AlertTriangle, Save } from 'lucide-react';
import type { ScoringWeights } from '@/types/job';

const WEIGHT_FIELDS: Array<{ key: keyof ScoringWeights; label: string; description: string }> = [
  { key: 'skills', label: 'Skills Match', description: 'How well your skills match required skills' },
  { key: 'jobTitle', label: 'Job Title', description: 'Title similarity to your current role' },
  { key: 'experience', label: 'Experience', description: 'Years of experience requirement' },
  { key: 'location', label: 'Location', description: 'Match with your preferred locations' },
  { key: 'workMode', label: 'Work Mode', description: 'Remote / hybrid / on-site preference' },
  { key: 'salary', label: 'Salary Range', description: 'Alignment with your salary target' },
  { key: 'industry', label: 'Industry', description: 'Match with your preferred industries' },
  { key: 'employmentType', label: 'Employment Type', description: 'Full-time / contract preference' },
];

export const Settings: React.FC = () => {
  const { settings, updateSettings, updateScoringWeights } = useUIStore();
  const [weights, setWeights] = useState<ScoringWeights>(settings.defaultScoringWeights);
  const [aiKey, setAiKey] = useState('');
  const [saved, setSaved] = useState(false);

  const totalWeight = Object.values(weights).reduce((a, b) => a + b, 0);

  const updateWeight = (key: keyof ScoringWeights, value: number) => {
    setWeights((prev) => ({ ...prev, [key]: Math.max(0, Math.min(100, value)) }));
  };

  const handleSaveWeights = () => {
    updateScoringWeights(weights);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleResetWeights = () => {
    const defaults: ScoringWeights = {
      jobTitle: 20, skills: 30, experience: 15, location: 10,
      workMode: 10, salary: 10, industry: 5, employmentType: 0,
    };
    setWeights(defaults);
  };

  return (
    <div className="page settings-page">
      {/* Appearance */}
      <Card>
        <CardHeader title="Appearance" subtitle="Theme and display preferences" />
        <CardBody>
          <div className="settings-row">
            <div>
              <p className="settings-label">Color Theme</p>
              <p className="settings-desc">Choose between light, dark, or system theme</p>
            </div>
            <ThemeToggle />
          </div>
        </CardBody>
      </Card>

      {/* Scoring Weights */}
      <Card>
        <CardHeader
          title="Match Scoring Weights"
          subtitle={`Total weight: ${totalWeight} (recommended: 100)`}
          action={
            <div className="card-actions">
              <Button variant="ghost" size="sm" onClick={handleResetWeights}>Reset</Button>
              <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={handleSaveWeights}>
                {saved ? 'Saved!' : 'Save'}
              </Button>
            </div>
          }
        />
        <CardBody>
          <p className="settings-desc">
            Adjust how each factor contributes to the match score. Higher weight = more impact on total score.
          </p>
          {totalWeight !== 100 && (
            <div className="alert alert-warning">
              <AlertTriangle size={16} />
              <span>Weights sum to {totalWeight}, not 100. Scores will still work but may be misleading.</span>
            </div>
          )}
          <div className="weights-grid">
            {WEIGHT_FIELDS.map(({ key, label, description }) => (
              <div key={key} className="weight-row">
                <div className="weight-info">
                  <p className="weight-label">{label}</p>
                  <p className="weight-desc">{description}</p>
                </div>
                <div className="weight-input-wrap">
                  <input
                    type="range"
                    min={0}
                    max={50}
                    value={weights[key]}
                    onChange={(e) => updateWeight(key, Number(e.target.value))}
                    className="weight-slider"
                    aria-label={`${label} weight`}
                  />
                  <span className="weight-value">{weights[key]}</span>
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* AI API (opt-in) */}
      <Card>
        <CardHeader
          title="AI-Assisted Generation"
          subtitle="Optional — uses an external API to improve draft quality"
          action={<Badge variant="warning" size="sm">Opt-in</Badge>}
        />
        <CardBody>
          <div className="alert alert-warning">
            <Eye size={16} />
            <p>
              <strong>Privacy Notice:</strong> If you enable this, the job title, company name,
              required skills, and your primary skills will be sent to the selected AI provider.
              No personal contact info is sent. You will see the exact data before any request is made.
            </p>
          </div>

          <Checkbox
            label="Enable AI-assisted draft generation"
            description="Sends limited job data to an external AI API. Disabled by default."
            checked={settings.aiApiEnabled}
            onChange={(e) => updateSettings({ aiApiEnabled: e.target.checked })}
          />

          {settings.aiApiEnabled && (
            <div className="ai-settings">
              <Select
                label="AI Provider"
                value={settings.aiApiProvider ?? 'gemini'}
                onChange={(e) => updateSettings({ aiApiProvider: e.target.value as 'gemini' | 'openai' })}
                options={[
                  { value: 'gemini', label: 'Google Gemini' },
                  { value: 'openai', label: 'OpenAI' },
                ]}
              />
              <Input
                label="API Key"
                type="password"
                value={aiKey}
                onChange={(e) => setAiKey(e.target.value)}
                hint="Stored encrypted in your vault. Never sent to our servers."
                placeholder="Enter your API key"
              />
              <Button
                variant="primary"
                size="sm"
                onClick={() => updateSettings({ aiApiKey: aiKey })}
                disabled={!aiKey}
              >
                Save API Key
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader title="Notifications" />
        <CardBody>
          <Checkbox
            label="Enable follow-up reminder notifications"
            description="Shows Chrome notifications when follow-up reminders are due"
            checked={settings.notifications}
            onChange={(e) => updateSettings({ notifications: e.target.checked })}
          />
        </CardBody>
      </Card>

      {/* Security info */}
      <Card>
        <CardHeader title="Security Information" />
        <CardBody>
          <div className="security-list">
            <div className="security-item">
              <Shield size={16} className="security-icon" />
              <div>
                <p className="security-label">AES-GCM 256-bit encryption</p>
                <p className="security-desc">All profile data is encrypted before storage</p>
              </div>
            </div>
            <div className="security-item">
              <Shield size={16} className="security-icon" />
              <div>
                <p className="security-label">PBKDF2 key derivation (100,000 iterations)</p>
                <p className="security-desc">Your passphrase is never stored; it derives the encryption key</p>
              </div>
            </div>
            <div className="security-item">
              <Shield size={16} className="security-icon" />
              <div>
                <p className="security-label">Local-only storage</p>
                <p className="security-desc">All data stays on your device in IndexedDB</p>
              </div>
            </div>
            <div className="security-item">
              <Shield size={16} className="security-icon" />
              <div>
                <p className="security-label">No Naukri credentials stored</p>
                <p className="security-desc">We never ask for or store your Naukri login</p>
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      <p className="settings-version">Version {settings.version}</p>
    </div>
  );
};
