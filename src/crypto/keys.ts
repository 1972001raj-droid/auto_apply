/**
 * Encryption Key Management
 *
 * Derived keys are held ONLY in memory (module variable).
 * They are NEVER written to localStorage, sessionStorage, or IndexedDB.
 * The key is cleared when the vault is locked.
 */

let _activeKey: CryptoKey | null = null;

/**
 * Store the derived encryption key in memory only.
 */
export function setActiveKey(key: CryptoKey): void {
  _activeKey = key;
}

/**
 * Retrieve the active key. Returns null if vault is locked.
 */
export function getActiveKey(): CryptoKey | null {
  return _activeKey;
}

/**
 * Clear the active key from memory — locks the vault.
 */
export function clearActiveKey(): void {
  _activeKey = null;
}

/**
 * Returns true if the vault is currently unlocked.
 */
export function isVaultUnlocked(): boolean {
  return _activeKey !== null;
}

/**
 * Encode ArrayBuffer to Base64 string.
 */
export function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
}

/**
 * Decode Base64 string to Uint8Array.
 */
export function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Generate a cryptographically secure random salt (32 bytes).
 */
export function generateSalt(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(32));
}

/**
 * Generate a cryptographically secure random IV (12 bytes for AES-GCM).
 */
export function generateIV(): Uint8Array {
  return crypto.getRandomValues(new Uint8Array(12));
}
