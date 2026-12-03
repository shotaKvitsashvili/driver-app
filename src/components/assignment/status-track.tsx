import { StyleSheet, View } from 'react-native';

import { STATUS_FLOW, STATUS_LABEL } from '@/lib/assignments';
import { space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { AssignmentStatus } from '@/types/models';

import { Txt } from '../ui/txt';

/** Four legs between five statuses, drawn as a line the bus travels along. */
export function StatusTrack({ status, showLabel = true }: { status: AssignmentStatus; showLabel?: boolean }) {
  const colors = useColors();
  const styles = useStyles();
  const index = STATUS_FLOW.indexOf(status);
  const done = status === 'completed';
  const color = done ? colors.ok : colors.accentText;
  return (
    <View accessible accessibilityLabel={`Status: ${STATUS_LABEL[status]}`}>
      <View style={styles.track}>
        {STATUS_FLOW.slice(1).map((step, i) => (
          <View key={step} style={[styles.leg, i < index && { backgroundColor: color }]} />
        ))}
      </View>
      {showLabel && (
        <View style={styles.labels}>
          <Txt variant="label" color={index === 0 ? colors.textDim : color}>
            {STATUS_LABEL[status]}
          </Txt>
          <Txt variant="label" color={colors.textFaint}>
            {done ? 'Done' : `Step ${index + 1} of 5`}
          </Txt>
        </View>
      )}
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    track: { flexDirection: 'row', gap: 4 },
    leg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.line },
    labels: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: space.sm,
    },
  }),
);
