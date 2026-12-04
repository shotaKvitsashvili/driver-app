import { TabList, Tabs, TabSlot, TabTrigger, type TabTriggerSlotProps } from 'expo-router/ui';
import {
  Image,
  Pressable,
  StyleSheet,
  View,
  type ImageSourcePropType,
  type PressableProps,
} from 'react-native';

import { useDuty } from '@/store/duty';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from '../ui/txt';

/**
 * Bottom navigation in the browser. There is no system tab bar on the web, so
 * this draws a floating glass capsule (backdrop blur) to match the native one.
 * The native bar uses the system's own symbols; here the same three icons are small images.
 */
const ICONS = {
  board: require('@/assets/images/tabs/board.png'),
  updates: require('@/assets/images/tabs/updates.png'),
  menu: require('@/assets/images/tabs/menu.png'),
} satisfies Record<string, ImageSourcePropType>;

export default function AppTabs() {
  const styles = useStyles();
  const pending = useDuty((s) => Object.keys(s.pendingChanges).length);

  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      <TabList asChild>
        <View style={styles.bar}>
          <TabTrigger name="index" href="/" asChild>
            <TabButton label="Board" icon={ICONS.board} />
          </TabTrigger>
          <TabTrigger name="updates" href="/updates" asChild>
            <TabButton label="Updates" icon={ICONS.updates} badge={pending} />
          </TabTrigger>
          <TabTrigger name="menu" href="/menu" asChild>
            <TabButton label="Menu" icon={ICONS.menu} />
          </TabTrigger>
        </View>
      </TabList>
    </Tabs>
  );
}

interface TabButtonProps extends TabTriggerSlotProps {
  label: string;
  icon: ImageSourcePropType;
  badge?: number;
}

function TabButton({ label, icon, badge = 0, isFocused, ...props }: TabButtonProps) {
  const colors = useColors();
  const tint = isFocused ? colors.accentText : colors.text;
  const styles = useStyles();
  return (
    <Pressable
      {...(props as PressableProps)}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      accessibilityLabel={badge > 0 ? `${label}, ${badge} to review` : label}
      style={[styles.tab, isFocused && styles.tabOn]}>
      <View>
        <Image source={icon} tintColor={tint} style={styles.icon} />
        {badge > 0 && (
          <View style={styles.badge}>
            <Txt variant="monoBold" size={11} color={colors.onAccent}>
              {badge}
            </Txt>
          </View>
        )}
      </View>
      <Txt variant="label" size={12} color={tint} style={styles.label}>
        {label}
      </Txt>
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
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    tabOn: { backgroundColor: colors.glassActive },
    icon: { width: 24, height: 24 },
    label: { userSelect: 'none' },
    badge: {
      position: 'absolute',
      top: -5,
      left: 14,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      paddingHorizontal: 4,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
  }),
);
