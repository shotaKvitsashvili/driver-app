/**
 * "Departure board" design tokens.
 * One surface family per theme, one signal colour. Everything else is typography.
 */
const dark = {
  bg: '#0B0C0E',
  surface: '#15171A',
  surfaceHi: '#1F2227',
  line: '#2B2F35',
  text: '#F4F1E8',
  textDim: '#9A9EA6',
  textFaint: '#5F646C',
  /** The signal colour as a fill: buttons, banners, hazard tape. Same in both themes. */
  accent: '#FFD60A',
  /** Text and icons that sit on the accent fill. */
  onAccent: '#0B0C0E',
  /** The signal colour as text or a thin line on the page background. */
  accentText: '#FFD60A',
  ok: '#4ADE80',
  danger: '#FF5A4F',
  /** Split-flap tiles stay dark in both themes, like a real board. */
  flap: '#1F2227',
  flapText: '#F4F1E8',
  flapSeam: '#0B0C0E',
  /** Glass surfaces: the pinned back button and the web tab bar. */
  glass: 'rgba(31,34,39,0.92)',
  glassBar: 'rgba(38,41,46,0.55)',
  glassBorder: 'rgba(255,255,255,0.14)',
  glassActive: 'rgba(255,255,255,0.10)',
  /** Behind the phone-width column on a desktop browser. */
  backdrop: '#000000',
};

export type Palette = typeof dark;

/** Daylight: warm paper instead of ink. Yellow cannot be read as text here, so accentText goes dark amber. */
const light: Palette = {
  bg: '#F2EFE6',
  surface: '#FFFFFF',
  surfaceHi: '#E7E3D7',
  line: '#D3CEBF',
  text: '#0B0C0E',
  textDim: '#5A5E66',
  textFaint: '#9A9DA3',
  accent: '#FFD60A',
  onAccent: '#0B0C0E',
  accentText: '#7A5700',
  ok: '#15803D',
  danger: '#D92D20',
  flap: '#1F2227',
  flapText: '#F4F1E8',
  flapSeam: '#0B0C0E',
  glass: 'rgba(255,255,255,0.92)',
  glassBar: 'rgba(255,255,255,0.62)',
  glassBorder: 'rgba(0,0,0,0.10)',
  glassActive: 'rgba(0,0,0,0.07)',
  backdrop: '#D8D4C7',
};

export const palettes = { dark, light };
export type ThemeName = keyof typeof palettes;

/** Font family names match the keys passed to `useFonts` in the root layout. */
export const fonts = {
  display: 'BarlowCondensed_700Bold',
  heading: 'BarlowCondensed_600SemiBold',
  body: 'BarlowCondensed_500Medium',
  mono: 'JetBrainsMono_500Medium',
  monoBold: 'JetBrainsMono_700Bold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 6, md: 10, lg: 16 } as const;

/** Minimum height for anything a driver taps. Comfortably above the 44pt guideline. */
export const MIN_TAP = 56;

/**
 * Space a tab screen leaves at the bottom of its scroll content, so the last
 * item can scroll clear of the floating tab bar.
 */
export const TAB_BAR_CLEARANCE = 112;
