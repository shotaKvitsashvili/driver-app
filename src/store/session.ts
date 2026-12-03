import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { Driver } from '@/types/models';

interface SessionState {
  driver: Driver | null;
  signIn: (driver: Driver) => void;
  signOut: () => void;
}

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      driver: null,
      signIn: (driver) => set({ driver }),
      signOut: () => set({ driver: null }),
    }),
    { name: 'dutyboard/session', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
