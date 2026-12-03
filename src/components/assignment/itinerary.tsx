import { StyleSheet, View } from 'react-native';

import { stopStates, timedStops } from '@/lib/assignments';
import { space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment } from '@/types/models';

import { Txt } from '../ui/txt';

/** The stops as a line diagram. Shows where the bus should be by the timetable. */
export function Itinerary({ assignment, nowMs }: { assignment: Assignment; nowMs: number }) {
  const colors = useColors();
  const styles = useStyles();
  const stops = timedStops(assignment);
  const states = stopStates(assignment, stops, nowMs);

  return (
    <View>
      {stops.map((stop, i) => {
        const state = states[i];
        const last = i === stops.length - 1;
        const color =
          state === 'done' ? colors.textFaint : state === 'next' ? colors.accentText : colors.text;
        return (
          <View key={`${stop.time}-${stop.stop}`} style={styles.row}>
            <View style={styles.timeCol}>
              <Txt variant="monoBold" size={18} color={color}>
                {stop.time}
              </Txt>
              {stop.dayOffset > 0 && (
                <Txt variant="label" size={12} color={colors.accentText}>
                  +{stop.dayOffset} day
                </Txt>
              )}
            </View>
            <View style={styles.rail}>
              <View
                style={[
                  styles.dot,
                  state === 'done' && {
                    backgroundColor: colors.textFaint,
                    borderColor: colors.textFaint,
                  },
                  state === 'next' && {
                    backgroundColor: colors.accentText,
                    borderColor: colors.accentText,
                  },
                ]}
              />
              {!last && (
                <View style={[styles.line, state === 'done' && { backgroundColor: colors.textFaint }]} />
              )}
            </View>
            <View style={[styles.stop, !last && styles.stopGap]}>
              <Txt size={21} color={color}>
                {stop.stop}
              </Txt>
              {state === 'next' && (
                <Txt variant="label" size={12} color={colors.accentText}>
                  Next stop
                </Txt>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    row: { flexDirection: 'row', gap: space.md },
    timeCol: { width: 62 },
    rail: { alignItems: 'center', width: 14, paddingTop: 5 },
    dot: {
      width: 14,
      height: 14,
      borderRadius: 7,
      borderWidth: 2.5,
      borderColor: colors.text,
      backgroundColor: colors.bg,
    },
    line: {
      flex: 1,
      width: 2,
      backgroundColor: colors.line,
      marginVertical: 2,
    },
    stop: { flex: 1 },
    stopGap: { paddingBottom: space.xl },
  }),
);
