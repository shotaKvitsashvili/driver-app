import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { useDuty } from '@/store/duty';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from '../ui/txt';

/**
 * Bottom navigation in the browser. There is no system tab bar on the web, so
 * this draws a floating glass capsule (backdrop blur) to match the native one.
 */
export default function AppTabs() {
  const styles = useStyles();
  const pending = useDuty((s) => Object.keys(s.pendingChanges).length);

  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <View style={styles.bar}>
          <TabTrigger name="index" href="/" asChild>
            <TabButton label="Board" />
          </TabTrigger>
          <TabTrigger name="updates" href="/updates" asChild>
            <TabButton label="Updates" badge={pending} />
          </TabTrigger>
          <TabTrigger name="menu" href="/menu" asChild>
            <TabButton label="Menu" />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

interface TabButtonProps extends TabTriggerSlotProps {
  label: string;
  badge?: number;
}

function TabButton({ label, badge = 0, isFocused, ...props }: TabButtonProps) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      {...(props as PressableProps)}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={badge > 0 ? `${label}, ${badge} to review` : label}
      style={[styles.tab, isFocused && styles.tabOn]}>
      <Txt
        variant="display"
        size={20}
        color={isFocused ? colors.accentText : colors.text}
        style={styles.label}>
        {label}
      </Txt>
      {badge > 0 && (
        <View style={styles.badge}>
          <Txt variant="monoBold" size={13} color={colors.onAccent}>
            {badge}
          </Txt>
        </View>
      )}
    </Pressable>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.bg },
    slot: { flex: 1 },
    bar: {
      position: 'absolute',
      left: 20,
      right: 20,
      bottom: 16,
      flexDirection: 'row',
      gap: 4,
      padding: 5,
      borderRadius: 34,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      backgroundColor: colors.glassBar,
      boxShadow: '0px 8px 32px 0px rgba(0,0,0,0.45)',
      // react-native-web passes this through to CSS
      backdropFilter: 'blur(22px) saturate(160%)',
    } as object,
    tab: {
      flex: 1,
      height: 52,
      borderRadius: 28,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
    },
    tabOn: { backgroundColor: colors.glassActive },
    label: { letterSpacing: 1, userSelect: 'none' },
    badge: {
      minWidth: 22,
      height: 22,
      borderRadius: 11,
      paddingHorizontal: 5,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
