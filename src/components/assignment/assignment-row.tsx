import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { crossesMidnight, isActive, STATUS_LABEL } from '@/lib/assignments';
import { clock } from '@/lib/time';
import { useDuty } from '@/store/duty';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment } from '@/types/models';

import { HazardStripe } from '../ui/hazard-stripe';
import { Tag } from '../ui/tag';
import { Txt } from '../ui/txt';

/** One line on the board: when, who for, from where. */
export function AssignmentRow({ assignment }: { assignment: Assignment }) {
  const colors = useColors();
  const styles = useStyles();
  const pending = useDuty((s) => s.pendingChanges[assignment.id]);
  const delay = useDuty((s) => s.delays[assignment.id]);
  const done = assignment.status === 'completed';
  const active = isActive(assignment);
  const cancelled = Boolean(assignment.cancelled);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() =>
        router.push({
          pathname: '/assignment/[id]',
          params: { id: assignment.id },
        })
      }
      style={({ pressed }) => [styles.row, active && styles.active, pressed && styles.pressed]}>
      {pending && <HazardStripe height={8} />}
      <View style={[styles.content, done && styles.done]}>
        <View style={styles.times}>
          <Txt variant="monoBold" size={24} style={cancelled && styles.struck}>
            {clock(assignment.start.time)}
          </Txt>
          <Txt variant="mono" size={15} color={colors.textDim}>
            {clock(assignment.end.time)}
            {crossesMidnight(assignment) ? ' +1' : ''}
          </Txt>
        </View>

        <View style={styles.body}>
          <Txt variant="title" numberOfLines={1} style={cancelled && styles.struck}>
            {assignment.client}
          </Txt>
          <Txt color={colors.textDim} size={18} numberOfLines={1}>
            {assignment.start.place}
          </Txt>
          <View style={styles.tags}>
            {cancelled ? (
              <Tag label="Cancelled" color={colors.danger} filled />
            ) : pending ? (
              <Tag label={pending.before ? 'Changed' : 'New'} color={colors.accent} filled />
            ) : null}
            {done && <Tag label="✓ Done" color={colors.ok} />}
            {active && <Tag label={STATUS_LABEL[assignment.status]} color={colors.accentText} />}
            <Tag label={assignment.type} />
            {delay ? <Tag label={`+${delay} min`} color={colors.danger} /> : null}
          </View>
        </View>

        <Txt variant="display" size={30} color={colors.textFaint}>
          ›
        </Txt>
      </View>
    </Pressable>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    row: {
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
    },
    active: { borderColor: colors.accentText },
    pressed: { backgroundColor: colors.surfaceHi },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.lg,
      minHeight: 92,
    },
    done: { opacity: 0.5 },
    times: { width: 80, gap: 2 },
    body: { flex: 1, gap: 3 },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 5 },
    struck: { textDecorationLine: 'line-through', color: colors.textDim },
  }),
);
