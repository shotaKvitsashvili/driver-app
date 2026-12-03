import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { haptic } from '@/lib/haptics';
import { MIN_TAP, radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

interface Props {
  label: string;
  onPress: () => void;
  variant?: 'solid' | 'outline' | 'quiet';
  tone?: 'accent' | 'neutral' | 'danger';
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

export function Button({ label, onPress, variant = 'outline', tone = 'neutral', disabled, style }: Props) {
  const colors = useColors();
  const styles = useStyles();
  // As a line or text the tone must read on the page; as a fill the accent stays signal yellow.
  const color = { accent: colors.accentText, neutral: colors.text, danger: colors.danger }[tone];
  const fill = tone === 'accent' ? colors.accent : color;
  const onFill = tone === 'accent' ? colors.onAccent : colors.bg;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        haptic.tap();
        onPress();
      }}
      style={({ pressed }) => [
        styles.base,
        variant === 'solid' && { backgroundColor: fill },
        variant === 'outline' && { borderWidth: 1.5, borderColor: color },
        pressed && styles.pressed,
        disabled && styles.disabled,
        style,
      ]}>
      <Txt variant="display" size={22} color={variant === 'solid' ? onFill : color} style={styles.label}>
        {label}
      </Txt>
    </Pressable>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    base: {
      minHeight: MIN_TAP,
      borderRadius: radius.md,
      paddingHorizontal: space.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    label: { letterSpacing: 1, textAlign: 'center', userSelect: 'none' },
    pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
    disabled: { opacity: 0.4 },
  }),
);
