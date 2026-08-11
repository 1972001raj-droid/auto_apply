import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock Web Crypto for tests
const mockCrypto = {
  getRandomValues: (arr: Uint8Array) => {
    for (let i = 0; i < arr.length; i++) arr[i] = Math.floor(Math.random() * 256);
    return arr;
  },
  subtle: {
    importKey: vi.fn(),
    deriveKey: vi.fn(),
    encrypt: vi.fn(),
    decrypt: vi.fn(),
  },
};

Object.defineProperty(globalThis, 'crypto', {
  value: mockCrypto,
  writable: true,
});

// Mock chrome APIs
global.chrome = {
  tabs: { create: vi.fn(), query: vi.fn().mockResolvedValue([]) },
  runtime: { sendMessage: vi.fn(), getURL: vi.fn((p: string) => `chrome-extension://test/${p}`) },
  alarms: { create: vi.fn(), clear: vi.fn().mockResolvedValue(true) },
  storage: { local: { get: vi.fn(), set: vi.fn() } },
  notifications: { create: vi.fn() },
} as unknown as typeof chrome;
