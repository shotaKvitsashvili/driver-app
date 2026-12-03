import { StyleSheet, View } from 'react-native';

import { themed } from '@/theme/use-theme';

const BARS = Array.from({ length: 48 }, (_, i) => i);

/** Black-and-yellow hazard tape. Reserved for one meaning: dispatch changed something. */
export function HazardStripe({ height = 10 }: { height?: number }) {
  const styles = useStyles();
  return (
    <View style={[styles.tape, { height }]} accessibilityElementsHidden importantForAccessibility="no">
      {BARS.map((i) => (
        <View key={i} style={[styles.bar, { height: height * 4, top: -height * 1.5 }]} />
      ))}
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    tape: {
      flexDirection: 'row',
      overflow: 'hidden',
      backgroundColor: colors.onAccent,
      gap: 10,
      marginLeft: -4,
    },
    bar: {
      width: 10,
      backgroundColor: colors.accent,
      transform: [{ rotate: '35deg' }],
    },
  }),
);
