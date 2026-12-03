import { useColorScheme } from 'react-native';

import { usePrefs } from '@/store/prefs';

import { palettes, type Palette, type ThemeName } from './tokens';

/** The theme on screen: the driver's choice, or the phone's setting when they chose "system". */
export function useThemeName(): ThemeName {
  const preference = usePrefs((s) => s.theme);
  const system = useColorScheme();
  if (preference !== 'system') return preference;
  return system === 'light' ? 'light' : 'dark';
}

/** The current palette. Components read colours from here, never from a constant. */
export function useColors(): Palette {
  return palettes[useThemeName()];
}

/**
 * Styles that depend on the theme. The factory runs once per theme and the
 * result is cached, so switching is as cheap as a static StyleSheet.
 *
 *   const useStyles = themed((colors) => StyleSheet.create({ ... }));
 *   const styles = useStyles();
 */
export function themed<T>(factory: (colors: Palette) => T): () => T {
  const cache: Partial<Record<ThemeName, T>> = {};
  return function useThemedStyles() {
    const theme = useThemeName();
    return (cache[theme] ??= factory(palettes[theme]));
  };
}
