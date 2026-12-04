import { LinearGradient } from 'expo-linear-gradient';
import { TabList, Tabs, TabSlot, TabTrigger, useTabTrigger } from 'expo-router/ui';
import { useEffect, useMemo, useState } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useDuty } from '@/store/duty';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from '../ui/txt';

const TABS = [
  { name: 'index', href: '/', label: 'Board', icon: require('@/assets/images/tabs/board.png') },
  { name: 'updates', href: '/updates', label: 'Updates', icon: require('@/assets/images/tabs/updates.png') },
  { name: 'menu', href: '/menu', label: 'Menu', icon: require('@/assets/images/tabs/menu.png') },
] as const;

const BAR_HEIGHT = 68;
const BAR_PADDING = 5;
const BAR_BORDER = 1;
const TAB_GAP = 4;
const SPRING = { damping: 24, stiffness: 260, mass: 1, useNativeDriver: true };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/**
 * Bottom navigation in the browser and on Android: a floating capsule drawn by the app.
 * iOS uses the system tab bar instead (liquid glass), see app-tabs.tsx. Android's system
 * bar is a plain Material strip, which does not fit this design.
 */
export default function FloatingTabs() {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  // Clear of the system navigation buttons or gesture bar.
  const bottom = Math.max(insets.bottom, 8) + 8;

  return (
    <Tabs style={styles.root}>
      <TabSlot style={styles.slot} />
      {/* Content fades into the background under the bar, so text never reads through it. */}
      <LinearGradient
        pointerEvents="none"
        colors={[`${colors.bg}00`, `${colors.bg}D9`, colors.bg]}
        locations={[0, 0.55, 1]}
        style={[styles.scrim, { height: bottom + BAR_HEIGHT + 12 }]}
      />
      {/* These triggers only register the routes. The bar people see is the Dock below. */}
      <TabList style={styles.hidden}>
        {TABS.map((tab) => (
          <TabTrigger key={tab.name} name={tab.name} href={tab.href} />
        ))}
      </TabList>
      <Dock bottom={bottom} />
    </Tabs>
  );
}

/**
 * The visible bar. A pill sits behind the selected tab and slides to the next one.
 * On a phone the pill can also be dragged sideways to switch tab, as on the iOS tab bar.
 */
function Dock({ bottom }: { bottom: number }) {
  const styles = useStyles();
  const pending = useDuty((s) => Object.keys(s.pendingChanges).length);
  const { getTrigger, switchTab } = useTabTrigger({ name: 'index' });
  const focused = Math.max(
    0,
    TABS.findIndex((tab) => getTrigger(tab.name)?.isFocused),
  );

  // Measured, because in a browser the bar is narrower than the window.
  const [barWidth, setBarWidth] = useState(0);
  const inner = barWidth - (BAR_PADDING + BAR_BORDER) * 2;
  const tabWidth = Math.max(0, (inner - TAB_GAP * (TABS.length - 1)) / TABS.length);
  const stride = tabWidth + TAB_GAP;

  // The pill's distance from the first tab.
  const [pillX] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.spring(pillX, { toValue: focused * stride, ...SPRING }).start();
  }, [focused, stride, pillX]);

  const drag = useMemo(() => {
    const last = TABS.length - 1;
    const settle = (index: number) => Animated.spring(pillX, { toValue: index * stride, ...SPRING }).start();
    return PanResponder.create({
      // Only a clear sideways drag takes over, so taps on the tabs still work.
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderGrant: () => pillX.stopAnimation(),
      onPanResponderMove: (_, g) => pillX.setValue(clamp(focused * stride + g.dx, 0, last * stride)),
      onPanResponderRelease: (_, g) => {
        // Let go over a tab and that tab opens.
        const index = clamp(Math.round((focused * stride + g.dx) / (stride || 1)), 0, last);
        switchTab(TABS[index].name, {});
        settle(index);
      },
      onPanResponderTerminate: () => settle(focused),
    }).panHandlers;
  }, [focused, stride, switchTab, pillX]);

  return (
    <View
      {...(Platform.OS === 'web' ? null : drag)}
      onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
      style={[styles.bar, { bottom }]}>
      {barWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.pill, { width: tabWidth, transform: [{ translateX: pillX }] }]}
        />
      )}
      {TABS.map((tab, index) => (
        <TabButton
          key={tab.name}
          label={tab.label}
          icon={tab.icon}
          badge={tab.name === 'updates' ? pending : 0}
          selected={index === focused}
          onPress={() => switchTab(tab.name, {})}
        />
      ))}
    </View>
  );
}

interface TabButtonProps {
  label: string;
  icon: ImageSourcePropType;
  badge: number;
  selected: boolean;
  onPress: () => void;
}

function TabButton({ label, icon, badge, selected, onPress }: TabButtonProps) {
  const colors = useColors();
  const styles = useStyles();
  const tint = selected ? colors.accentText : colors.text;
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected }}
      accessibilityLabel={badge > 0 ? `${label}, ${badge} to review` : label}
      onPress={onPress}
      style={styles.tab}>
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
    scrim: { position: 'absolute', left: 0, right: 0, bottom: 0 },
    hidden: { display: 'none' },
    bar: {
      position: 'absolute',
      left: 20,
      right: 20,
      flexDirection: 'row',
      gap: TAB_GAP,
      padding: BAR_PADDING,
      borderRadius: BAR_HEIGHT / 2,
      borderWidth: BAR_BORDER,
      borderColor: colors.glassBorder,
      boxShadow: '0px 8px 32px 0px rgba(0,0,0,0.45)',
      // The browser blurs what is behind the bar. Android has no cheap blur, so the bar is painted near-opaque.
      ...(Platform.OS === 'web'
        ? { backgroundColor: colors.glassBar, backdropFilter: 'blur(22px) saturate(160%)' }
        : { backgroundColor: colors.glass }),
    } as object,
    tab: {
      flex: 1,
      height: 56,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 2,
    },
    pill: {
      position: 'absolute',
      left: BAR_PADDING,
      top: BAR_PADDING,
      height: 56,
      borderRadius: 28,
      backgroundColor: colors.glassActive,
    },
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
