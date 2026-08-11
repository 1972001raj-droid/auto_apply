import Dexie, { type Table } from 'dexie';
import type { NaukriJob, ApplicationPack } from '@/types/job';
import type { ApplicationRecord, FollowUp, AppSettings } from '@/types/application';

// ─── Encrypted Blob ───────────────────────────────────────────────────────────
// Profile data is stored as a single encrypted blob; only the salt/iv are plain.

export interface EncryptedBlob {
  id: string;
  ciphertext: string;   // Base64-encoded
  iv: string;           // Base64-encoded per-blob IV
  version: number;
  updatedAt: string;
}

export interface VaultMetaRecord {
  id: string;           // Always 'vault_meta'
  salt: string;         // Base64
  version: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Database Class ───────────────────────────────────────────────────────────

class NaukriCopilotDB extends Dexie {
  jobs!: Table<NaukriJob, string>;
  applicationPacks!: Table<ApplicationPack, string>;
  applicationRecords!: Table<ApplicationRecord, string>;
  followUps!: Table<FollowUp, string>;
  encryptedBlobs!: Table<EncryptedBlob, string>;
  vaultMeta!: Table<VaultMetaRecord, string>;
  settings!: Table<AppSettings & { id: string }, string>;

  constructor() {
    super('NaukriCopilotDB');

    this.version(1).stores({
      jobs: 'id, url, company, title, status, matchScore.total, importedAt, updatedAt',
      applicationPacks: 'id, jobId, createdAt',
      applicationRecords: 'id, jobId, status, appliedAt, createdAt',
      followUps: 'id, applicationId, dueDate, completed',
      encryptedBlobs: 'id, updatedAt',
      vaultMeta: 'id',
      settings: 'id',
    });
  }
}

export const db = new NaukriCopilotDB();
