import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { themed } from '@/theme/use-theme';

export function Screen({ children }: { children: ReactNode }) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  return <View style={[styles.screen, { paddingTop: insets.top }]}>{children}</View>;
}

const useStyles = themed((colors) => StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.bg } }));
