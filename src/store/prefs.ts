import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { ThemeName } from '@/theme/tokens';

/** What the driver picked. "system" follows the phone's own light/dark setting. */
export type ThemePreference = 'system' | ThemeName;

interface PrefsState {
  /** Dark is the default: it is the board's own look and easier on the eyes on early and late runs. */
  theme: ThemePreference;
  setTheme: (theme: ThemePreference) => void;
}

export const usePrefs = create<PrefsState>()(
  persist(
    (set) => ({
      theme: 'dark',
      setTheme: (theme) => set({ theme }),
    }),
    { name: 'dutyboard/prefs', storage: createJSONStorage(() => AsyncStorage) },
  ),
);
