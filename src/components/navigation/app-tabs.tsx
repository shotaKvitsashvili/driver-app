import { NativeTabs } from 'expo-router/native-tabs';
import { Platform } from 'react-native';

import { useDuty } from '@/store/duty';
import { fonts } from '@/theme/tokens';
import { useColors } from '@/theme/use-theme';

import FloatingTabs from './floating-tabs';

/**
 * Bottom navigation. iOS gets the system tab bar, which on current iOS is the liquid-glass bar.
 * Android and the browser get the app's own floating bar (floating-tabs.tsx).
 */
export default function AppTabs() {
  return Platform.OS === 'android' ? <FloatingTabs /> : <SystemTabs />;
}

function SystemTabs() {
  const colors = useColors();
  const pending = useDuty((s) => Object.keys(s.pendingChanges).length);

  return (
    <NativeTabs
      backBehavior="history"
      minimizeBehavior="never"
      disableTransparentOnScrollEdge
      tintColor={colors.accentText}
      iconColor={{ default: colors.text, selected: colors.accentText }}
      labelStyle={{
        default: {
          color: colors.text,
          fontFamily: fonts.heading,
          fontSize: 12,
        },
        selected: {
          color: colors.accentText,
          fontFamily: fonts.heading,
          fontSize: 12,
        },
      }}
      badgeBackgroundColor={colors.accent}
      badgeTextColor={colors.onAccent}>
      <NativeTabs.Trigger name="index" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Icon sf={{ default: 'bus', selected: 'bus.fill' }} />
        <NativeTabs.Trigger.Label>Board</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="updates" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Icon sf={{ default: 'bell', selected: 'bell.fill' }} />
        <NativeTabs.Trigger.Label>Updates</NativeTabs.Trigger.Label>
        {pending > 0 && <NativeTabs.Trigger.Badge>{String(pending)}</NativeTabs.Trigger.Badge>}
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="menu" contentStyle={{ backgroundColor: colors.bg }}>
        <NativeTabs.Trigger.Icon src={require('@/assets/images/tabs/menu.png')} renderingMode="template" />
        <NativeTabs.Trigger.Label>Menu</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
