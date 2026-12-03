import { BarlowCondensed_500Medium } from '@expo-google-fonts/barlow-condensed/500Medium';
import { BarlowCondensed_600SemiBold } from '@expo-google-fonts/barlow-condensed/600SemiBold';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono/500Medium';
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold';
import { useFonts } from 'expo-font';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Appearance, Platform, StyleSheet, View } from 'react-native';

import { useSession } from '@/store/session';
import { usePrefs } from '@/store/prefs';
import { useHydrated } from '@/store/use-hydrated';
import { themed, useColors, useThemeName } from '@/theme/use-theme';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const colors = useColors();
  const styles = useStyles();
  const preference = usePrefs((s) => s.theme);
  const theme = useThemeName();
  const [fontsLoaded, fontError] = useFonts({
    BarlowCondensed_500Medium,
    BarlowCondensed_600SemiBold,
    BarlowCondensed_700Bold,
    JetBrainsMono_500Medium,
    JetBrainsMono_700Bold,
  });
  const hydrated = useHydrated();
  const signedIn = useSession((s) => s.driver !== null);
  const ready = (fontsLoaded || fontError !== null) && hydrated;

  useEffect(() => {
    if (ready) SplashScreen.hide();
  }, [ready]);

  // Native chrome (the glass tab bar, keyboards, alerts) follows the app's own choice;
  // "unspecified" hands it back to the system setting.
  useEffect(() => {
    if (Platform.OS !== 'web')
      Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
  }, [preference]);

  // Nothing renders until fonts and persisted state are in, so there is no
  // flash of the login screen for a driver who is already signed in.
  if (!ready) return null;

  const base = theme === 'dark' ? DarkTheme : DefaultTheme;
  const navigationTheme = {
    ...base,
    colors: { ...base.colors, background: colors.bg, card: colors.bg, primary: colors.accentText },
  };

  return (
    <ThemeProvider value={navigationTheme}>
      {/* On a desktop browser the app sits in a phone-width column. */}
      <View style={styles.backdrop}>
        <View style={styles.frame}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: colors.bg },
            }}>
            <Stack.Protected guard={signedIn}>
              <Stack.Screen name="(app)" />
            </Stack.Protected>
            <Stack.Protected guard={!signedIn}>
              <Stack.Screen name="login" />
            </Stack.Protected>
          </Stack>
        </View>
      </View>
      <StatusBar style={theme === 'dark' ? 'light' : 'dark'} />
    </ThemeProvider>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: colors.backdrop, alignItems: 'center' },
    frame: {
      flex: 1,
      width: '100%',
      maxWidth: 480,
      backgroundColor: colors.bg,
    },
  }),
);
