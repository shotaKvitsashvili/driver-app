import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { AssignmentRow } from '@/components/assignment/assignment-row';
import { NextUpCard } from '@/components/assignment/next-up-card';
import { HazardStripe } from '@/components/ui/hazard-stripe';
import { Screen } from '@/components/ui/screen';
import { Txt } from '@/components/ui/txt';
import { groupByDay, pickNextUp, visibleAssignments } from '@/lib/assignments';
import { clock, dayKey, formatDate, relativeDay, toOperatorIso } from '@/lib/time';
import { useNow } from '@/lib/use-now';
import { useRefresh } from '@/lib/use-refresh';
import { useDuty } from '@/store/duty';
import { useSession } from '@/store/session';
import { radius, space, TAB_BAR_CLEARANCE } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

export default function BoardScreen() {
  const colors = useColors();
  const styles = useStyles();
  const driver = useSession((s) => s.driver);
  const assignments = useDuty((s) => s.assignments);
  const pendingChanges = useDuty((s) => s.pendingChanges);
  const { refreshing, onRefresh } = useRefresh();

  const nowMs = useNow();
  const nowIso = toOperatorIso(nowMs);
  const today = dayKey(nowIso);

  const visible = visibleAssignments(assignments, today, pendingChanges);
  const groups = groupByDay(visible);
  const nextUp = pickNextUp(visible);
  const changedIds = visible.filter((a) => pendingChanges[a.id]).map((a) => a.id);

  const todays = visible.filter((a) => dayKey(a.start.time) === today && !a.cancelled);
  const stats = [
    { label: 'Jobs today', value: todays.length },
    {
      label: 'Done',
      value: todays.filter((a) => a.status === 'completed').length,
    },
    {
      label: 'Passengers',
      value: todays.reduce((sum, a) => sum + a.passengers, 0),
    },
  ];

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingBottom: TAB_BAR_CLEARANCE }]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accentText}
            colors={[colors.accentText]}
            progressBackgroundColor={colors.surface}
          />
        }>
        <View style={styles.header}>
          <View style={styles.flex}>
            <Txt variant="label" color={colors.accentText}>
              {formatDate(today)} · {clock(nowIso)}
            </Txt>
            <Txt variant="display" size={38} numberOfLines={1}>
              {driver?.name}
            </Txt>
          </View>
        </View>

        {changedIds.length > 0 && (
          <Pressable
            accessibilityRole="button"
            onPress={() =>
              router.push({
                pathname: '/assignment/[id]',
                params: { id: changedIds[0] },
              })
            }
            style={styles.alert}>
            <HazardStripe />
            <View style={styles.alertBody}>
              <View style={styles.flex}>
                <Txt variant="display" size={24} color={colors.onAccent}>
                  Dispatch update
                </Txt>
                <Txt color={colors.onAccent} size={18}>
                  {changedIds.length === 1 ? '1 job changed' : `${changedIds.length} jobs changed`} · tap to
                  review
                </Txt>
              </View>
              <Txt variant="display" size={34} color={colors.onAccent}>
                ›
              </Txt>
            </View>
          </Pressable>
        )}

        {visible.length === 0 ? (
          <View style={styles.empty}>
            <Txt variant="display" size={44} color={colors.textFaint}>
              No jobs{'\n'}on the board
            </Txt>
            <Txt color={colors.textDim}>
              Nothing is assigned to you for today or the coming days. New jobs from dispatch appear here.
            </Txt>
          </View>
        ) : (
          <>
            {nextUp && <NextUpCard assignment={nextUp} nowMs={nowMs} today={today} />}

            <View style={styles.stats}>
              {stats.map((stat) => (
                <View key={stat.label} style={styles.stat}>
                  <Txt variant="monoBold" size={26}>
                    {stat.value}
                  </Txt>
                  <Txt variant="label" size={12}>
                    {stat.label}
                  </Txt>
                </View>
              ))}
            </View>

            {groups.map((group) => (
              <View key={group.day} style={styles.group}>
                <View style={styles.dayHeader}>
                  <Txt variant="display" size={32}>
                    {relativeDay(group.day, today)}
                  </Txt>
                  <View style={styles.dayRule} />
                  <Txt variant="mono" size={14} color={colors.textDim}>
                    {formatDate(group.day)}
                  </Txt>
                </View>
                {group.items.map((assignment) => (
                  <AssignmentRow key={assignment.id} assignment={assignment} />
                ))}
              </View>
            ))}
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: { padding: space.lg, gap: space.xl },
    header: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    alert: {
      borderRadius: radius.lg,
      overflow: 'hidden',
      backgroundColor: colors.accent,
    },
    alertBody: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: space.lg,
      minHeight: 76,
    },
    empty: { gap: space.md, paddingVertical: space.xxl * 2 },
    stats: { flexDirection: 'row', gap: space.sm },
    stat: {
      flex: 1,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      paddingVertical: space.md,
      paddingHorizontal: space.md,
      gap: 2,
    },
    group: { gap: space.md },
    dayHeader: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    dayRule: { flex: 1, height: 1, backgroundColor: colors.line },
  }),
);
