import { StyleSheet, View } from 'react-native';

import { clock, dayKey } from '@/lib/time';
import { space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment } from '@/types/models';

import { Txt } from '../ui/txt';

/** Pickup and drop-off joined by a line: the whole job in two rows. */
export function RouteLine({ assignment, compact }: { assignment: Assignment; compact?: boolean }) {
  const colors = useColors();
  const styles = useStyles();
  const { start, end } = assignment;
  const overnight = dayKey(start.time) !== dayKey(end.time);
  const size = compact ? 19 : 22;
  return (
    <View style={styles.wrap}>
      <View style={styles.rail}>
        <View style={styles.dotStart} />
        <View style={styles.line} />
        <View style={styles.dotEnd} />
      </View>
      <View style={styles.rows}>
        <View style={styles.row}>
          <Txt variant="monoBold" size={size - 3} style={styles.time}>
            {clock(start.time)}
          </Txt>
          <Txt size={size} style={styles.place} numberOfLines={2}>
            {start.place}
          </Txt>
        </View>
        <View style={styles.row}>
          <View style={styles.time}>
            <Txt variant="monoBold" size={size - 3} color={colors.textDim}>
              {clock(end.time)}
            </Txt>
            {overnight && (
              <Txt variant="label" size={12} color={colors.accentText}>
                +1 day
              </Txt>
            )}
          </View>
          <Txt size={size} style={styles.place} color={colors.textDim} numberOfLines={2}>
            {end.place}
          </Txt>
        </View>
      </View>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    wrap: { flexDirection: 'row', gap: space.md },
    rail: { alignItems: 'center', paddingVertical: 7 },
    dotStart: {
      width: 12,
      height: 12,
      borderRadius: 6,
      backgroundColor: colors.accentText,
    },
    dotEnd: {
      width: 12,
      height: 12,
      borderRadius: 2,
      borderWidth: 2.5,
      borderColor: colors.textDim,
    },
    line: {
      flex: 1,
      width: 2,
      backgroundColor: colors.line,
      marginVertical: 3,
    },
    rows: { flex: 1, gap: space.md },
    row: { flexDirection: 'row', gap: space.md, alignItems: 'flex-start' },
    time: { width: 58 },
    place: { flex: 1 },
  }),
);
