import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

import { haptic } from '@/lib/haptics';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

const HOLD_MS = 650;

interface Props {
  label: string;
  onConfirm: () => void;
}

/**
 * Press and hold to confirm.
 * A status update is one gesture with no dialog, but a bump against the screen
 * in a moving cab cannot trigger it. The fill sweeping across is the feedback.
 */
export function HoldButton({ label, onConfirm }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const [progress] = useState(() => new Animated.Value(0));
  const [width, setWidth] = useState(0);
  const [nudge, setNudge] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const start = () => {
    haptic.tap();
    setNudge(false);
    Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_MS,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
    timer.current = setTimeout(() => {
      timer.current = null;
      haptic.confirm();
      onConfirm();
      progress.setValue(0);
    }, HOLD_MS);
  };

  const release = () => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    setNudge(true); // let go too early: say what to do
    Animated.timing(progress, {
      toValue: 0,
      duration: 160,
      useNativeDriver: false,
    }).start();
  };

  const face = (color: string) => (
    <Txt
      variant="display"
      size={26}
      color={color}
      style={styles.label}
      numberOfLines={1}
      adjustsFontSizeToFit>
      {label}
    </Txt>
  );

  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint="Press and hold to confirm"
        onPressIn={start}
        onPressOut={release}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={styles.button}>
        {face(colors.onAccent)}
        {/* The same label in inverted colours, revealed left to right while held. */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.fill,
            {
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: [0, width],
              }),
            },
          ]}>
          <View style={[styles.fillFace, { width }]}>{face(colors.accent)}</View>
        </Animated.View>
      </Pressable>
      <Txt variant="label" size={13} color={nudge ? colors.accentText : colors.textDim} style={styles.hint}>
        {nudge ? 'Keep holding until it fills' : 'Hold to confirm'}
      </Txt>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    button: {
      height: 72,
      borderRadius: radius.md,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      paddingHorizontal: space.lg,
    },
    label: { letterSpacing: 1, userSelect: 'none' },
    fill: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      overflow: 'hidden',
      backgroundColor: colors.onAccent,
    },
    fillFace: {
      height: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: space.lg,
    },
    hint: { textAlign: 'center', marginTop: space.sm },
  }),
);
