import { StyleSheet, View } from 'react-native';

import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

interface Props {
  label: string;
  color?: string;
  /** Filled tags are for things that need attention. */
  filled?: boolean;
}

export function Tag({ label, color, filled }: Props) {
  const colors = useColors();
  const tint = color ?? colors.textDim;
  const styles = useStyles();
  return (
    <View style={[styles.tag, { borderColor: tint }, filled && { backgroundColor: tint }]}>
      <Txt variant="label" size={13} color={filled ? colors.onAccent : tint}>
        {label}
      </Txt>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    tag: {
      alignSelf: 'flex-start',
      borderWidth: 1.5,
      borderRadius: 4,
      paddingHorizontal: 7,
      paddingVertical: 2,
    },
  }),
);
