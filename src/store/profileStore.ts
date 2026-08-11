import { create } from 'zustand';
import { db } from '@/db/schema';
import {
  saveEncryptedProfile,
  loadEncryptedProfile,
} from '@/crypto/vault';
import type { UserProfile } from '@/types/profile';

interface ProfileStore {
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;

  loadProfile: () => Promise<void>;
  saveProfile: (profile: UserProfile) => Promise<void>;
  clearProfile: () => void;
}

const DEFAULT_PREFERENCES: UserProfile['preferences'] = {
  preferredLocations: [],
  preferredWorkModes: [],
  preferredIndustries: [],
  preferredEmploymentTypes: [],
  excludedKeywords: [],
};

export const useProfileStore = create<ProfileStore>((set) => ({
  profile: null,
  loading: false,
  error: null,

  loadProfile: async () => {
    set({ loading: true, error: null });
    try {
      const profile = await loadEncryptedProfile<UserProfile>();
      set({ profile, loading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loading: false });
    }
  },

  saveProfile: async (profile) => {
    set({ loading: true, error: null });
    try {
      const updated: UserProfile = { ...profile, updatedAt: new Date().toISOString() };
      await saveEncryptedProfile(updated);
      set({ profile: updated, loading: false });
    } catch (e) {
      set({ error: e instanceof Error ? e.message : String(e), loading: false });
      throw e;
    }
  },

  clearProfile: () => set({ profile: null }),
}));

// Export default preferences helper for new profiles
export { DEFAULT_PREFERENCES };
export { db };
