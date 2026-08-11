# 🎯 Naukri Application Copilot

A production-quality Chrome extension (Manifest V3) that helps job seekers organize, score, and prepare for Naukri job applications — **completely privately and locally**, without any automation, scraping, or credential access.

## ✨ Features

| Feature | Description |
|---|---|
| **Job Import** | Add jobs manually, via CSV batch upload, or from the current browser tab URL |
| **Match Scoring** | Weighted, explainable match score (0–100) comparing your profile to each job |
| **Profile Vault** | AES-GCM 256-bit encrypted storage for your personal profile, experience, and resumes |
| **Application Pack** | Template-based resume suggestions, cover letter draft, interview Q&A, pre-apply checklist |
| **Tracker** | 8-stage pipeline: Saved → Preparing → Ready → Applied → Interview → Offer / Rejected |
| **Follow-ups** | Automatic 5-day and 7-day reminders after you confirm submitting an application |
| **Privacy-first** | 100% local — no servers, no telemetry, no credential storage |

## 🔐 Privacy & Compliance

- **No scraping** — The extension never reads, parses, or scrapes any web page content
- **No automation** — No auto-fill, auto-click, form submission, or bot-like behavior
- **No credentials** — Never asks for or stores Naukri passwords, cookies, session tokens, or OTPs
- **No cloud** — All data stays in your browser's IndexedDB, encrypted at rest
- **Manual-only** — Every application is submitted manually by the user on Naukri's website

## 🛠 Tech Stack

- **React 18** + **TypeScript** (strict mode)
- **Vite** (Manifest V3 compliant build, dual-entry: popup + SPA)
- **Zustand** (state management with persistence)
- **Dexie** (IndexedDB ORM for jobs, applications, follow-ups)
- **Web Crypto API** (AES-GCM encryption, PBKDF2 key derivation)
- **Vitest** (unit tests for crypto, scoring, CSV, reminders)
- **Lucide React** (icons)
- **Inter** (Google Font — UI typography)

## 📦 Project Structure

```
src/
├── types/           # Domain types (job, profile, application)
├── db/              # Dexie schema + database
├── crypto/          # AES-GCM vault + key management
├── scoring/         # Weighted match score engine + CSV parser
├── ai/              # Template-based draft generation
├── store/           # Zustand stores (vault, profile, job, ui)
├── components/
│   ├── ui/          # Design system (Button, Card, Badge, Input, Modal…)
│   ├── layout/      # Sidebar, Header, Layout shell
│   ├── jobs/        # JobCard, ScoreBar, JobImporter
│   ├── tracker/     # StatusBadge, Timeline, Checklist
│   ├── dashboard/   # StatCard
│   └── vault/       # LockScreen
├── pages/           # Dashboard, NaukriJobs, ProfileVault, ApplicationPack,
│                    # Resumes, FollowUps, Settings, Privacy
├── background.ts    # MV3 service worker (alarms, reminders)
├── router.tsx       # React Router v6 (HashRouter for extension)
├── App.tsx          # Root component
├── main.tsx         # SPA entry
├── popup.tsx        # Browser action popup entry
└── index.css        # Design system CSS (dark/light themes)

tests/               # Vitest unit tests
public/              # manifest.json, popup.html, index.html, privacy.html
```

## 🚀 Getting Started

### Prerequisites
- Node.js ≥ 18
- npm ≥ 9

### Install & Build

```bash
npm install
npm run build       # Production build → dist/
npm run dev         # Dev server (for testing UI outside extension)
npm test            # Run all unit tests
npm run typecheck   # TypeScript type checking
```

### Load in Chrome

1. Run `npm run build`
2. Open `chrome://extensions`
3. Enable **Developer Mode** (top right)
4. Click **Load unpacked** → select the `dist/` folder
5. The 🎯 icon appears in your toolbar

### Development Workflow

```bash
npm run dev         # Vite dev server at localhost:5173
npm run build:watch # Watch mode — auto-rebuilds on save
```

After each `build:watch` rebuild, go to `chrome://extensions` and click **↻ Refresh**.

## 🧪 Tests

```bash
npm test                    # Run all tests
npm test -- --watch         # Watch mode
npm test -- --coverage      # With coverage report
```

### Test Coverage

| Suite | Tests |
|---|---|
| `crypto.test.ts` | Buffer encoding, salt/IV generation, key lifecycle |
| `scoring.test.ts` | Match score range, skill matching, exclusions, experience |
| `csv-import.test.ts` | Valid import, URL validation, missing fields, duplicates |
| `duplicate-detection.test.ts` | URL-based, company+title, edge cases |
| `reminders.test.ts` | Overdue detection, due-soon, 5/7-day creation, alarm format |
| `status-transitions.test.ts` | Valid/invalid status workflow paths |

## 🎨 Design System

The extension uses a **dark-mode-first** design with:
- Navy/charcoal background (`#0d1117` / `#161b22` — GitHub-style)
- Amber accent (`#f59e0b`)
- **Inter** typeface
- Glassmorphism cards, smooth transitions, micro-animations
- Full light theme support via `data-theme="light"`

## 📋 Scoring Engine

The match score is a weighted composite (0–100) of:

| Field | Default Weight |
|---|---|
| Skills match (Jaccard similarity) | 30 |
| Job title similarity | 20 |
| Experience fit | 15 |
| Location match | 10 |
| Work mode preference | 10 |
| Salary alignment | 10 |
| Industry preference | 5 |

Weights are fully configurable from the Settings page.

**Grades:** Excellent (≥85), Good (≥65), Fair (≥45), Poor (<45)

## 📤 CSV Import Format

Download the template from the extension's "Add Jobs" dialog, or use this header:

```
title,company,url,description,location,work_mode,salary_min,salary_max,experience_min,experience_max,skills,industry,employment_type,deadline,notes
```

## 🔒 Encryption Details

| Parameter | Value |
|---|---|
| Algorithm | AES-GCM |
| Key size | 256-bit |
| IV size | 12 bytes (random per encryption) |
| KDF | PBKDF2 |
| Hash | SHA-256 |
| Iterations | 100,000 |
| Salt size | 32 bytes (random per vault creation) |

The encryption key is **in-memory only** and cleared when the vault is locked.

## ⚠️ Important Notes

1. **Manual submission required.** This extension never submits applications for you. After preparing your pack, you manually open the Naukri job and apply.
2. **Passphrase recovery is impossible.** If you forget your vault passphrase, the encrypted data cannot be recovered. Export your vault backup regularly.
3. **Naukri for Naukri only.** The extension is designed exclusively for Naukri job listings.

## 📄 License

MIT — See [LICENSE](LICENSE) for details.

---

Built with ❤️ for the Indian job seeker.
