/**
 * Vault Encryption — AES-GCM + PBKDF2
 *
 * Security properties:
 * - PBKDF2 with SHA-256, 100,000 iterations for key derivation
 * - AES-GCM 256-bit for authenticated encryption
 * - Per-blob random IV (12 bytes) — never reused
 * - Random 32-byte salt per vault (stored unencrypted in IndexedDB)
 * - Derived key held in memory only; cleared on lock
 */

import {
  bufferToBase64,
  base64ToBuffer,
  generateSalt,
  generateIV,
  setActiveKey,
  clearActiveKey,
  getActiveKey,
} from './keys';

import { db } from '@/db/schema';

const PBKDF2_ITERATIONS = 100_000;
const VAULT_META_ID = 'vault_meta';
const PROFILE_BLOB_ID = 'profile_blob';

// ─── Key Derivation ───────────────────────────────────────────────────────────

/**
 * Derive an AES-GCM CryptoKey from a passphrase + salt using PBKDF2.
 */
export async function deriveKey(
  passphrase: string,
  salt: Uint8Array,
): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt.buffer as ArrayBuffer,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false, // not extractable
    ['encrypt', 'decrypt'],
  );
}

// ─── Encryption / Decryption ─────────────────────────────────────────────────

/**
 * Encrypt a JSON-serialisable object with the active vault key.
 * Returns { ciphertext: Base64, iv: Base64 }.
 */
export async function encryptData<T>(
  data: T,
  key: CryptoKey,
): Promise<{ ciphertext: string; iv: string }> {
  const iv = generateIV();
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify(data));

  const cipherBuffer = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: iv.buffer as ArrayBuffer },
    key,
    plaintext,
  );

  return {
    ciphertext: bufferToBase64(cipherBuffer),
    iv: bufferToBase64(iv.buffer as ArrayBuffer),
  };
}

/**
 * Decrypt a Base64 ciphertext with the active vault key.
 * Returns the original object, or throws on wrong key / tampered data.
 */
export async function decryptData<T>(
  ciphertext: string,
  iv: string,
  key: CryptoKey,
): Promise<T> {
  const dec = new TextDecoder();
  const cipherBuffer = base64ToBuffer(ciphertext);
  const ivBuffer = base64ToBuffer(iv);

  const plainBuffer = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: ivBuffer.buffer as ArrayBuffer },
    key,
    cipherBuffer.buffer as ArrayBuffer,
  );

  return JSON.parse(dec.decode(plainBuffer)) as T;
}

// ─── Vault Lifecycle ──────────────────────────────────────────────────────────

/**
 * Create a new vault with the given passphrase.
 * Generates a fresh salt, derives a key, and stores the salt in IndexedDB.
 */
export async function createVault(passphrase: string): Promise<void> {
  const salt = generateSalt();
  const key = await deriveKey(passphrase, salt);

  const now = new Date().toISOString();
  await db.vaultMeta.put({
    id: VAULT_META_ID,
    salt: bufferToBase64(salt.buffer as ArrayBuffer),
    version: 1,
    createdAt: now,
    updatedAt: now,
  });
  setActiveKey(key);
}

/**
 * Unlock an existing vault using the passphrase.
 * Derives the key from the stored salt and verifies it by attempting
 * to decrypt the profile blob (if one exists).
 *
 * @throws Error if the passphrase is wrong or vault is corrupted.
 */
export async function unlockVault(passphrase: string): Promise<void> {
  const meta = await db.vaultMeta.get(VAULT_META_ID);
  if (!meta) {
    throw new Error('No vault found. Please set up your profile first.');
  }

  const salt = base64ToBuffer(meta.salt);
  const key = await deriveKey(passphrase, salt);

  // Verify the key by decrypting the profile blob if it exists
  const profileBlob = await db.encryptedBlobs.get(PROFILE_BLOB_ID);
  if (profileBlob) {
    try {
      await decryptData(profileBlob.ciphertext, profileBlob.iv, key);
    } catch {
      throw new Error('Incorrect passphrase. Please try again.');
    }
  }

  setActiveKey(key);
}

/**
 * Lock the vault — clears the key from memory.
 */
export function lockVault(): void {
  clearActiveKey();
}

/**
 * Returns true if the vault has been created (salt exists in DB).
 */
export async function vaultExists(): Promise<boolean> {
  const meta = await db.vaultMeta.get(VAULT_META_ID);
  return meta !== undefined;
}

// ─── Profile Blob Helpers ─────────────────────────────────────────────────────

/**
 * Encrypt and store a profile object.
 */
export async function saveEncryptedProfile<T>(data: T): Promise<void> {
  const key = getActiveKey();
  if (!key) throw new Error('Vault is locked. Please unlock first.');

  const { ciphertext, iv } = await encryptData(data, key);
  const now = new Date().toISOString();

  await db.encryptedBlobs.put({
    id: PROFILE_BLOB_ID,
    ciphertext,
    iv,
    version: 1,
    updatedAt: now,
  });
}

/**
 * Decrypt and return the profile object.
 */
export async function loadEncryptedProfile<T>(): Promise<T | null> {
  const key = getActiveKey();
  if (!key) throw new Error('Vault is locked. Please unlock first.');

  const blob = await db.encryptedBlobs.get(PROFILE_BLOB_ID);
  if (!blob) return null;

  return decryptData<T>(blob.ciphertext, blob.iv, key);
}

// ─── Export / Import ─────────────────────────────────────────────────────────

export interface VaultExport {
  version: 1;
  exportedAt: string;
  vaultMeta: { salt: string };
  blobs: Array<{ id: string; ciphertext: string; iv: string; version: number }>;
}

/**
 * Export the entire vault as an encrypted JSON object.
 * The export is still encrypted — the user needs their passphrase to import.
 */
export async function exportVault(): Promise<VaultExport> {
  const meta = await db.vaultMeta.get(VAULT_META_ID);
  if (!meta) throw new Error('No vault to export.');

  const blobs = await db.encryptedBlobs.toArray();

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    vaultMeta: { salt: meta.salt },
    blobs: blobs.map((b) => ({
      id: b.id,
      ciphertext: b.ciphertext,
      iv: b.iv,
      version: b.version,
    })),
  };
}

/**
 * Import a vault export. Verifies the passphrase before importing.
 * @param exportData  The JSON object from exportVault()
 * @param passphrase  The passphrase used when the vault was created
 */
export async function importVault(
  exportData: VaultExport,
  passphrase: string,
): Promise<void> {
  const salt = base64ToBuffer(exportData.vaultMeta.salt);
  const key = await deriveKey(passphrase, salt);

  // Verify key by trying to decrypt the first blob
  const profileBlob = exportData.blobs.find((b) => b.id === PROFILE_BLOB_ID);
  if (profileBlob) {
    try {
      await decryptData(profileBlob.ciphertext, profileBlob.iv, key);
    } catch {
      throw new Error('Incorrect passphrase for this export file.');
    }
  }

  // Wipe existing vault data and replace
  await db.transaction('rw', db.vaultMeta, db.encryptedBlobs, async () => {
    await db.vaultMeta.clear();
    await db.encryptedBlobs.clear();

    const now = new Date().toISOString();
    await db.vaultMeta.put({
      id: VAULT_META_ID,
      salt: exportData.vaultMeta.salt,
      version: exportData.version,
      createdAt: now,
      updatedAt: now,
    });

    for (const blob of exportData.blobs) {
      await db.encryptedBlobs.put({ ...blob, updatedAt: now });
    }
  });

  setActiveKey(key);
}

/**
 * Delete ALL data — vault meta, blobs, jobs, applications, everything.
 */
export async function deleteAllData(): Promise<void> {
  clearActiveKey();
  await db.transaction(
    'rw',
    [
      db.vaultMeta,
      db.encryptedBlobs,
      db.jobs,
      db.applicationPacks,
      db.applicationRecords,
      db.followUps,
      db.settings,
    ],
    async () => {
      await Promise.all([
        db.vaultMeta.clear(),
        db.encryptedBlobs.clear(),
        db.jobs.clear(),
        db.applicationPacks.clear(),
        db.applicationRecords.clear(),
        db.followUps.clear(),
        db.settings.clear(),
      ]);
    },
  );
}
