import { create } from 'zustand';
import {
  createVault,
  unlockVault,
  lockVault,
  vaultExists,
  exportVault,
  importVault,
  deleteAllData,
  type VaultExport,
} from '@/crypto/vault';
import { isVaultUnlocked } from '@/crypto/keys';

type VaultState = 'loading' | 'uninitialized' | 'locked' | 'unlocked';

interface VaultStore {
  state: VaultState;
  error: string | null;

  // Actions
  initialize: () => Promise<void>;
  createVault: (passphrase: string) => Promise<void>;
  unlock: (passphrase: string) => Promise<void>;
  lock: () => void;
  exportVault: () => Promise<VaultExport>;
  importVault: (data: VaultExport, passphrase: string) => Promise<void>;
  deleteAll: () => Promise<void>;
  clearError: () => void;
}

export const useVaultStore = create<VaultStore>((set) => ({
  state: 'loading',
  error: null,

  initialize: async () => {
    try {
      const exists = await vaultExists();
      const unlocked = isVaultUnlocked();
      set({
        state: exists ? (unlocked ? 'unlocked' : 'locked') : 'uninitialized',
        error: null,
      });
    } catch (e) {
      set({ state: 'locked', error: String(e) });
    }
  },

  createVault: async (passphrase) => {
    try {
      await createVault(passphrase);
      set({ state: 'unlocked', error: null });
    } catch (e) {
      set({ error: String(e) });
      throw e;
    }
  },

  unlock: async (passphrase) => {
    try {
      set({ error: null });
      await unlockVault(passphrase);
      set({ state: 'unlocked', error: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
  },

  lock: () => {
    lockVault();
    set({ state: 'locked', error: null });
  },

  exportVault: async () => {
    return exportVault();
  },

  importVault: async (data, passphrase) => {
    try {
      await importVault(data, passphrase);
      set({ state: 'unlocked', error: null });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e) });
      throw e;
    }
  },

  deleteAll: async () => {
    await deleteAllData();
    set({ state: 'uninitialized', error: null });
  },

  clearError: () => set({ error: null }),
}));
