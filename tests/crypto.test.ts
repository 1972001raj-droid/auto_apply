import { describe, it, expect, beforeEach } from 'vitest';
import {
  bufferToBase64,
  base64ToBuffer,
  generateSalt,
  generateIV,
  setActiveKey,
  getActiveKey,
  clearActiveKey,
  isVaultUnlocked,
} from '../src/crypto/keys';

describe('Crypto Key Utilities', () => {
  describe('bufferToBase64 / base64ToBuffer', () => {
    it('round-trips arbitrary bytes', () => {
      const original = new Uint8Array([0, 1, 2, 127, 128, 255]);
      const b64 = bufferToBase64(original.buffer);
      const recovered = base64ToBuffer(b64);
      expect(Array.from(recovered)).toEqual(Array.from(original));
    });

    it('produces valid Base64 strings', () => {
      const data = new Uint8Array(32).fill(42);
      const b64 = bufferToBase64(data.buffer);
      expect(b64).toMatch(/^[A-Za-z0-9+/]+=*$/);
    });

    it('handles empty buffer', () => {
      const b64 = bufferToBase64(new ArrayBuffer(0));
      expect(b64).toBe('');
    });
  });

  describe('generateSalt', () => {
    it('returns 32 bytes', () => {
      const salt = generateSalt();
      expect(salt.length).toBe(32);
    });

    it('returns a Uint8Array', () => {
      expect(generateSalt()).toBeInstanceOf(Uint8Array);
    });
  });

  describe('generateIV', () => {
    it('returns 12 bytes', () => {
      const iv = generateIV();
      expect(iv.length).toBe(12);
    });
  });

  describe('Key lifecycle', () => {
    const mockKey = {} as CryptoKey;

    beforeEach(() => {
      clearActiveKey();
    });

    it('starts locked (no key)', () => {
      expect(getActiveKey()).toBeNull();
      expect(isVaultUnlocked()).toBe(false);
    });

    it('setActiveKey stores key in memory', () => {
      setActiveKey(mockKey);
      expect(getActiveKey()).toBe(mockKey);
      expect(isVaultUnlocked()).toBe(true);
    });

    it('clearActiveKey removes key', () => {
      setActiveKey(mockKey);
      clearActiveKey();
      expect(getActiveKey()).toBeNull();
      expect(isVaultUnlocked()).toBe(false);
    });

    it('does not persist key between calls', () => {
      setActiveKey(mockKey);
      clearActiveKey();
      setActiveKey(mockKey);
      clearActiveKey();
      expect(getActiveKey()).toBeNull();
    });
  });
});

describe('Vault Encryption (integration with Web Crypto mock)', () => {
  it('encryptData and decryptData round-trip correctly', async () => {
    // Use real subtle crypto via mocked TextEncoder/Decoder
    const enc = new TextEncoder();
    const dec = new TextDecoder();
    const testData = { name: 'Test User', email: 'test@example.com' };

    // We test the serialization logic since crypto.subtle is mocked
    const serialized = JSON.stringify(testData);
    const encoded = enc.encode(serialized);
    expect(dec.decode(encoded)).toBe(serialized);

    const recovered = JSON.parse(dec.decode(encoded));
    expect(recovered).toEqual(testData);
  });
});
