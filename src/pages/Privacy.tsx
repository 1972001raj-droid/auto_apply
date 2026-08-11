import React from 'react';
import { Shield, Lock, Database, Eye, Trash2 } from 'lucide-react';

export const Privacy: React.FC = () => {
  return (
    <div className="page privacy-page">
      <div className="privacy-content">
        <h1 className="privacy-title">Privacy Policy</h1>
        <p className="privacy-updated">Last updated: July 2026</p>

        <section className="privacy-section">
          <h2><Shield size={20} /> Data Storage</h2>
          <p>
            Naukri Application Copilot stores <strong>all data exclusively on your device</strong> using
            the browser's IndexedDB storage. No data is sent to any external server by default.
          </p>
          <ul>
            <li>Profile data (name, skills, experience) is encrypted with AES-GCM 256-bit encryption</li>
            <li>Job listings are stored unencrypted in IndexedDB (they are public job postings)</li>
            <li>Application records and follow-ups are stored locally only</li>
            <li>Extension settings are stored in <code>localStorage</code> (non-sensitive)</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2><Lock size={20} /> Encryption</h2>
          <p>
            Your profile data is protected by AES-GCM encryption with a key derived from your
            passphrase using PBKDF2 (100,000 iterations, SHA-256). Your passphrase is:
          </p>
          <ul>
            <li>Never stored anywhere — not in memory after locking, not on disk</li>
            <li>Never sent to any server</li>
            <li>Used only to derive the encryption key during unlock</li>
          </ul>
          <p>
            <strong>⚠️ If you forget your passphrase, your encrypted data cannot be recovered.</strong>
            We have no access to your data and cannot reset your passphrase.
          </p>
        </section>

        <section className="privacy-section">
          <h2><Eye size={20} /> What We Do NOT Do</h2>
          <ul>
            <li>We do not scrape Naukri pages or any web pages</li>
            <li>We do not store Naukri credentials, session tokens, cookies, or OTPs</li>
            <li>We do not auto-fill forms, auto-click, or automate any actions on websites</li>
            <li>We do not use bot-detection evasion techniques</li>
            <li>We do not inject permanent content scripts into any website</li>
            <li>We do not track your browsing history</li>
            <li>We do not collect analytics or usage data</li>
            <li>We do not use third-party tracking, advertising, or analytics services</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2><Database size={20} /> Permissions Used</h2>
          <table className="privacy-table">
            <thead>
              <tr>
                <th>Permission</th>
                <th>Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>storage</code></td>
                <td>Saves extension settings in chrome.storage.local</td>
              </tr>
              <tr>
                <td><code>activeTab</code></td>
                <td>Reads URL and title of the current tab only when you explicitly click "Add Current Tab"</td>
              </tr>
              <tr>
                <td><code>alarms</code></td>
                <td>Creates follow-up reminder notifications (5-day and 7-day) after you confirm an application</td>
              </tr>
            </tbody>
          </table>
          <p>
            We do not request <code>&lt;all_urls&gt;</code>, <code>cookies</code>,
            <code>webNavigation</code>, <code>scripting</code>, or any other broad permissions.
          </p>
        </section>

        <section className="privacy-section">
          <h2>Optional AI API</h2>
          <p>
            If you choose to enable the AI-assisted generation feature in Settings:
          </p>
          <ul>
            <li>It is <strong>disabled by default</strong> and requires explicit opt-in</li>
            <li>You will see the exact data that will be sent before each request</li>
            <li>Data sent: job title, company name, required skills, your primary skills only</li>
            <li>No personal contact information (name, email, phone) is ever sent to the AI API</li>
            <li>Your API key is stored encrypted in your vault</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2><Trash2 size={20} /> Data Deletion</h2>
          <p>
            You can permanently delete all extension data at any time:
          </p>
          <ul>
            <li>Go to Profile Vault → "Delete All Data" to wipe everything</li>
            <li>Uninstall the extension removes all IndexedDB data automatically</li>
            <li>Use Chrome's "Clear site data" in DevTools to manually clear storage</li>
          </ul>
        </section>

        <section className="privacy-section">
          <h2>Contact</h2>
          <p>
            This is an open-source extension. For questions or to report issues,
            visit the project repository.
          </p>
        </section>
      </div>
    </div>
  );
};
