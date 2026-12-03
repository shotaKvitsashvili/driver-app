import { Pressable, StyleSheet, View } from 'react-native';

import { haptic } from '@/lib/haptics';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

interface Props {
  label: string;
  detail: string;
  onPress: () => void;
}

/** A menu row that opens another page. Same shape as ToggleRow, with a chevron. */
export function LinkRow({ label, detail, onPress }: Props) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.text}>
        <Txt variant="title">{label}</Txt>
        <Txt size={17} color={colors.textDim}>
          {detail}
        </Txt>
      </View>
      <Txt variant="display" size={30} color={colors.accentText}>
        ›
      </Txt>
    </Pressable>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      minHeight: 76,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
    pressed: { backgroundColor: colors.surfaceHi },
    text: { flex: 1, gap: 2 },
  }),
);
