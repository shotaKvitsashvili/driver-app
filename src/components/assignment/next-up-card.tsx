import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { describeTiming, isActive } from '@/lib/assignments';
import { clock, dayKey, relativeDay } from '@/lib/time';
import { useDuty } from '@/store/duty';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment } from '@/types/models';

import { FlapDisplay } from '../ui/flap-display';
import { HazardStripe } from '../ui/hazard-stripe';
import { Plate } from '../ui/plate';
import { Txt } from '../ui/txt';
import { RouteLine } from './route-line';
import { StatusControl } from './status-control';
import { StatusTrack } from './status-track';

interface Props {
  assignment: Assignment;
  nowMs: number;
  today: string;
}

/**
 * The top of the home screen: the job that matters right now, with its status
 * button on the card. Updating a status takes zero navigation.
 */
export function NextUpCard({ assignment, nowMs, today }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const changed = useDuty((s) => Boolean(s.pendingChanges[assignment.id]));
  const delay = useDuty((s) => s.delays[assignment.id]);
  const timing = describeTiming(assignment, nowMs);
  const day = dayKey(assignment.start.time);
  const open = () =>
    router.push({
      pathname: '/assignment/[id]',
      params: { id: assignment.id },
    });

  return (
    <View style={styles.card}>
      {changed && <HazardStripe />}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Open ${assignment.client}`}
        onPress={open}
        style={styles.info}>
        <View style={styles.topRow}>
          <Txt variant="label" color={colors.accentText}>
            {isActive(assignment) ? 'Now' : 'Next up'}
            {day !== today ? ` · ${relativeDay(day, today)}` : ''}
          </Txt>
          {timing && (
            <Txt variant="label" color={timing.late ? colors.danger : colors.text}>
              {timing.text}
            </Txt>
          )}
        </View>

        <FlapDisplay text={clock(assignment.start.time)} size="lg" />

        <View style={styles.clientRow}>
          <Txt variant="display" size={32} numberOfLines={2} style={styles.client}>
            {assignment.client}
          </Txt>
          <Txt variant="display" size={30} color={colors.textFaint}>
            ›
          </Txt>
        </View>

        <RouteLine assignment={assignment} compact />
        <View style={styles.busRow}>
          <Plate value={assignment.bus.plate} />
          <Txt variant="label" color={colors.text}>
            {assignment.passengers} passengers
          </Txt>
          {delay ? (
            <Txt variant="label" color={colors.danger}>
              Delay +{delay} min
            </Txt>
          ) : null}
        </View>
        <StatusTrack status={assignment.status} />
      </Pressable>

      <View style={styles.action}>
        <StatusControl assignment={assignment} onReviewChange={open} />
      </View>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
    },
    info: { padding: space.lg, gap: space.lg },
    topRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    busRow: {
      flexDirection: 'row',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: space.md,
    },
    clientRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
    client: { flex: 1 },
    action: { paddingHorizontal: space.lg, paddingBottom: space.lg },
  }),
);
