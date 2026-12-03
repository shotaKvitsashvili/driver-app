import { Pressable, StyleSheet, View } from 'react-native';

import { haptic } from '@/lib/haptics';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

interface Props {
  label: string;
  detail: string;
  selected: boolean;
  onPress: () => void;
}

/** One choice in a list where exactly one is selected. */
export function OptionRow({ label, detail, selected, onPress }: Props) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, selected && styles.rowOn, pressed && styles.pressed]}>
      <View style={styles.text}>
        <Txt variant="title">{label}</Txt>
        <Txt size={17} color={colors.textDim}>
          {detail}
        </Txt>
      </View>
      <View style={[styles.radio, selected && styles.radioOn]}>
        {selected && <View style={styles.dot} />}
      </View>
    </Pressable>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      minHeight: 72,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.line,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    rowOn: { borderColor: colors.accentText },
    pressed: { backgroundColor: colors.surfaceHi },
    text: { flex: 1, gap: 2 },
    radio: {
      width: 26,
      height: 26,
      borderRadius: 13,
      borderWidth: 2,
      borderColor: colors.textFaint,
      alignItems: 'center',
      justifyContent: 'center',
    },
    radioOn: { borderColor: colors.accent, backgroundColor: colors.accent },
    dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.onAccent },
  }),
);
