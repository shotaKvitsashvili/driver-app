import { StyleSheet, Text, type TextProps } from 'react-native';

import { fonts } from '@/theme/tokens';
import { themed } from '@/theme/use-theme';

type Variant = 'display' | 'title' | 'body' | 'label' | 'mono' | 'monoBold';

interface Props extends TextProps {
  variant?: Variant;
  color?: string;
  size?: number;
}

/** The only text component. Every string in the app goes through one of six voices. */
export function Txt({ variant = 'body', color, size, style, ...rest }: Props) {
  const styles = useStyles();
  return (
    <Text
      {...rest}
      style={[
        styles[variant],
        color ? { color } : null,
        size ? { fontSize: size, lineHeight: Math.round(size * 1.12) } : null,
        style,
      ]}
    />
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    display: {
      fontFamily: fonts.display,
      fontSize: 34,
      lineHeight: 36,
      color: colors.text,
      textTransform: 'uppercase',
    },
    title: {
      fontFamily: fonts.heading,
      fontSize: 24,
      lineHeight: 27,
      color: colors.text,
    },
    body: {
      fontFamily: fonts.body,
      fontSize: 19,
      lineHeight: 24,
      color: colors.text,
    },
    label: {
      fontFamily: fonts.heading,
      fontSize: 14,
      lineHeight: 17,
      letterSpacing: 1.8,
      color: colors.textDim,
      textTransform: 'uppercase',
    },
    mono: {
      fontFamily: fonts.mono,
      fontSize: 16,
      lineHeight: 20,
      color: colors.text,
    },
    monoBold: {
      fontFamily: fonts.monoBold,
      fontSize: 16,
      lineHeight: 20,
      color: colors.text,
    },
  }),
);
