import { StyleSheet, View } from 'react-native';

import { CHANGE_TITLE, changeKind, diffAssignments } from '@/lib/assignments';
import { haptic } from '@/lib/haptics';
import { clock } from '@/lib/time';
import { useDuty } from '@/store/duty';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment, PendingChange } from '@/types/models';

import { Button } from '../ui/button';
import { HazardStripe } from '../ui/hazard-stripe';
import { Txt } from '../ui/txt';

interface Props {
  assignment: Assignment;
  change: PendingChange;
  onAcknowledged?: () => void;
}

/**
 * What dispatch changed, old value against new, and one button to confirm it.
 * The confirmation is stored against the assignment's revision (`updatedAt`).
 */
export function ChangeCard({ assignment, change, onAcknowledged }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const acknowledge = useDuty((s) => s.acknowledgeChange);
  const { before } = change;
  const lines = before && !assignment.cancelled ? diffAssignments(before, assignment) : [];

  const title = CHANGE_TITLE[changeKind(assignment, change)];
  const summary = assignment.cancelled
    ? 'This job has been withdrawn. You do not need to drive it.'
    : before
      ? null
      : 'Dispatch added this job to your schedule.';

  return (
    <View style={styles.card}>
      <HazardStripe />
      <View style={styles.body}>
        <View style={styles.head}>
          <Txt variant="display" size={26} color={colors.accentText}>
            {title}
          </Txt>
          <Txt variant="mono" color={colors.textDim}>
            {clock(change.receivedAt)}
          </Txt>
        </View>

        {summary && <Txt color={colors.textDim}>{summary}</Txt>}

        {lines.map((line) => (
          <View key={line.label} style={styles.line}>
            <Txt variant="label">{line.label}</Txt>
            <Txt size={18} color={colors.textDim} style={styles.old}>
              {line.before}
            </Txt>
            <Txt variant="title" size={22} color={colors.accentText}>
              {line.after}
            </Txt>
          </View>
        ))}

        <Button
          label={assignment.cancelled ? 'Got it · Remove from my list' : 'Acknowledge change'}
          variant="solid"
          tone="accent"
          style={styles.button}
          onPress={() => {
            haptic.confirm();
            acknowledge(assignment.id);
            onAcknowledged?.();
          }}
        />
      </View>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    card: {
      borderRadius: radius.lg,
      borderWidth: 1.5,
      borderColor: colors.accentText,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    body: { padding: space.lg, gap: space.md },
    head: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    line: {
      gap: 2,
      borderLeftWidth: 2,
      borderLeftColor: colors.line,
      paddingLeft: space.md,
    },
    old: { textDecorationLine: 'line-through' },
    button: { minHeight: 64, marginTop: space.xs },
  }),
);
