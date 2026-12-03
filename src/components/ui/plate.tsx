import { StyleSheet, View } from 'react-native';

import { fonts } from '@/theme/tokens';

import { Txt } from './txt';

/** The bus registration, drawn as the plate the driver looks for in the yard. */
export function Plate({ value, large }: { value: string; large?: boolean }) {
  return (
    <View style={styles.plate} accessible accessibilityLabel={`Bus plate ${value}`}>
      <View style={[styles.band, large && { width: 14 }]} />
      <Txt style={[styles.text, large && { fontSize: 24, lineHeight: 30 }]}>{value}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    backgroundColor: '#F4F1E8',
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#0B0C0E',
    overflow: 'hidden',
  },
  band: { width: 10, backgroundColor: '#2452D6' },
  text: {
    fontFamily: fonts.monoBold,
    fontSize: 17,
    lineHeight: 22,
    letterSpacing: 1,
    color: '#0B0C0E',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
});
