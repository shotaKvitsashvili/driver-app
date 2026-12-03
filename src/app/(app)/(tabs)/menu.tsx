import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BottomSheet } from '@/components/ui/bottom-sheet';
import { Button } from '@/components/ui/button';
import { LinkRow } from '@/components/ui/link-row';
import { OptionRow } from '@/components/ui/option-row';
import { Screen } from '@/components/ui/screen';
import { Txt } from '@/components/ui/txt';
import { usePrefs, type ThemePreference } from '@/store/prefs';
import { useSession } from '@/store/session';
import { space, TAB_BAR_CLEARANCE } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

const APPEARANCE: { value: ThemePreference; label: string; detail: string }[] = [
  { value: 'system', label: 'System', detail: 'Follow this phone’s setting' },
  { value: 'dark', label: 'Dark', detail: 'Easier on the eyes at night' },
  { value: 'light', label: 'Light', detail: 'Paper-white for bright daylight' },
];

export default function MenuScreen() {
  const colors = useColors();
  const styles = useStyles();
  const driver = useSession((s) => s.driver);
  const signOut = useSession((s) => s.signOut);
  const theme = usePrefs((s) => s.theme);
  const setTheme = usePrefs((s) => s.setTheme);
  const [pickingTheme, setPickingTheme] = useState(false);

  const current = APPEARANCE.find((option) => option.value === theme) ?? APPEARANCE[0];

  return (
    <Screen>
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: TAB_BAR_CLEARANCE }]}>
        <View>
          <Txt variant="label" color={colors.accentText}>
            Settings
          </Txt>
          <Txt variant="display" size={38}>
            Menu
          </Txt>
        </View>

        <View style={styles.rows}>
          <LinkRow
            label="Profile"
            detail={`${driver?.name} · ${driver?.id}`}
            onPress={() => router.push('/profile')}
          />
          <LinkRow label="Appearance" detail={current.label} onPress={() => setPickingTheme(true)} />
          <LinkRow
            label="Dispatcher simulator"
            detail="Debug · stands in for the backend"
            onPress={() => router.push('/simulator')}
          />
        </View>

        <Button label="Sign off" tone="danger" onPress={signOut} />
      </ScrollView>

      <BottomSheet visible={pickingTheme} title="Appearance" onClose={() => setPickingTheme(false)}>
        {(dismiss) =>
          APPEARANCE.map((option) => (
            <OptionRow
              key={option.value}
              label={option.label}
              detail={option.detail}
              selected={option.value === theme}
              onPress={() => {
                setTheme(option.value);
                dismiss();
              }}
            />
          ))
        }
      </BottomSheet>
    </Screen>
  );
}

const useStyles = themed(() =>
  StyleSheet.create({
    content: { padding: space.lg, gap: space.xl },
    rows: { gap: space.md },
  }),
);
