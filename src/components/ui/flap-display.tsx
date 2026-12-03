import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

import { fonts } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

const SIZES = {
  lg: { width: 46, height: 64, font: 44, gap: 4 },
  md: { width: 30, height: 42, font: 28, gap: 3 },
  sm: { width: 21, height: 30, font: 19, gap: 2 },
} as const;

interface Props {
  text: string;
  size?: keyof typeof SIZES;
  color?: string;
}

/**
 * Split-flap display, like a station departure board.
 * Each character sits on its own tile with a seam; when a character changes
 * (a dispatcher retimes a job) the tile flips.
 */
export function FlapDisplay({ text, size = 'md', color }: Props) {
  const colors = useColors();
  const ink = color ?? colors.flapText;
  const styles = useStyles();
  const s = SIZES[size];
  return (
    <View style={[styles.row, { gap: s.gap }]} accessible accessibilityLabel={text}>
      {text.split('').map((char, i) =>
        char === ':' || char === ' ' ? (
          <Animated.Text key={i} style={[styles.separator, { fontSize: s.font, color: colors.text }]}>
            {char}
          </Animated.Text>
        ) : (
          <Flap key={i} char={char} color={ink} {...s} />
        ),
      )}
    </View>
  );
}

function Flap({
  char,
  color,
  width,
  height,
  font,
}: {
  char: string;
  color: string;
  width: number;
  height: number;
  font: number;
}) {
  const styles = useStyles();
  const [flip] = useState(() => new Animated.Value(1));

  useEffect(() => {
    flip.setValue(0);
    Animated.timing(flip, {
      toValue: 1,
      duration: 320,
      easing: Easing.out(Easing.back(1.6)),
      useNativeDriver: true,
    }).start();
  }, [char, flip]);

  return (
    <View style={[styles.tile, { width, height }]}>
      <Animated.Text
        style={[
          styles.char,
          {
            fontSize: font,
            color,
            opacity: flip,
            transform: [{ scaleY: flip }],
          },
        ]}>
        {char}
      </Animated.Text>
      <View style={styles.shade} pointerEvents="none" />
      <View style={styles.seam} pointerEvents="none" />
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', alignItems: 'center' },
    tile: {
      backgroundColor: colors.flap,
      borderRadius: 5,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
    },
    char: {
      fontFamily: fonts.monoBold,
      textAlign: 'center',
      includeFontPadding: false,
    },
    separator: { fontFamily: fonts.monoBold, includeFontPadding: false },
    shade: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: 0,
      height: '50%',
      backgroundColor: 'rgba(0,0,0,0.22)',
    },
    seam: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: '50%',
      height: 1.5,
      marginTop: -0.75,
      backgroundColor: colors.flapSeam,
    },
  }),
);
