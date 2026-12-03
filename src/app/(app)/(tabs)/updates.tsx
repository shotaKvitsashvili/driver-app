import { router } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { HazardStripe } from '@/components/ui/hazard-stripe';
import { Screen } from '@/components/ui/screen';
import { Txt } from '@/components/ui/txt';
import { CHANGE_TITLE, changedLabels, changeKind } from '@/lib/assignments';
import { clock, dayKey, formatDate, toMs } from '@/lib/time';
import { useRefresh } from '@/lib/use-refresh';
import { useDuty } from '@/store/duty';
import { radius, space, TAB_BAR_CLEARANCE } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

/**
 * The dispatch inbox: changes waiting for the driver, then everything already
 * acknowledged. The history is the driver's proof of what was confirmed, and when.
 */
export default function UpdatesScreen() {
  const colors = useColors();
  const styles = useStyles();
  const assignments = useDuty((s) => s.assignments);
  const pendingChanges = useDuty((s) => s.pendingChanges);
  const acknowledgements = useDuty((s) => s.acknowledgements);
  const { refreshing, onRefresh } = useRefresh();

  const pending = assignments
    .filter((a) => pendingChanges[a.id])
    .map((assignment) => ({
      assignment,
      change: pendingChanges[assignment.id],
    }))
    .sort((a, b) => toMs(b.change.receivedAt) - toMs(a.change.receivedAt));
  const history = [...acknowledgements].reverse();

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
        <View>
          <Txt variant="label" color={colors.accentText}>
            From dispatch
          </Txt>
          <Txt variant="display" size={38}>
            Updates
          </Txt>
        </View>

        <View style={styles.section}>
          <SectionHead title="To review" count={pending.length} />
          {pending.length === 0 ? (
            <View style={styles.clear}>
              <Txt variant="display" size={26} color={colors.ok}>
                ✓ All caught up
              </Txt>
              <Txt color={colors.textDim}>Changes from dispatch appear here and on the board.</Txt>
            </View>
          ) : (
            pending.map(({ assignment, change }) => {
              const labels = changedLabels(assignment, change);
              return (
                <Pressable
                  key={assignment.id}
                  accessibilityRole="button"
                  onPress={() =>
                    router.push({
                      pathname: '/assignment/[id]',
                      params: { id: assignment.id },
                    })
                  }
                  style={({ pressed }) => [styles.card, styles.cardPending, pressed && styles.pressed]}>
                  <HazardStripe height={8} />
                  <View style={styles.cardBody}>
                    <View style={styles.flex}>
                      <Txt variant="label" color={colors.accentText}>
                        {CHANGE_TITLE[changeKind(assignment, change)]} · {clock(change.receivedAt)}
                      </Txt>
                      <Txt variant="title" numberOfLines={1}>
                        {assignment.client}
                      </Txt>
                      <Txt size={18} color={colors.textDim}>
                        {formatDate(dayKey(assignment.start.time))} · {clock(assignment.start.time)}
                        {labels.length > 0 ? ` · ${labels.join(', ')}` : ''}
                      </Txt>
                    </View>
                    <Txt variant="display" size={30} color={colors.accentText}>
                      ›
                    </Txt>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>

        <View style={styles.section}>
          <SectionHead title="Acknowledged" count={history.length} />
          {history.length === 0 ? (
            <Txt color={colors.textDim}>
              Nothing yet. Each change you acknowledge is kept here with its time.
            </Txt>
          ) : (
            history.map((ack) => (
              <View key={ack.assignmentId + ack.revision} style={styles.card}>
                <View style={styles.cardBody}>
                  <Txt variant="display" size={24} color={colors.ok}>
                    ✓
                  </Txt>
                  <View style={styles.flex}>
                    <Txt variant="title" size={22} numberOfLines={1}>
                      {ack.client}
                    </Txt>
                    <Txt size={18} color={colors.textDim}>
                      {CHANGE_TITLE[ack.kind]}
                      {ack.changed.length > 0 ? ` · ${ack.changed.join(', ')}` : ''}
                    </Txt>
                    <Txt variant="mono" size={14} color={colors.textFaint}>
                      {formatDate(dayKey(ack.acknowledgedAt))} · {clock(ack.acknowledgedAt)} ·{' '}
                      {ack.assignmentId}
                    </Txt>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

function SectionHead({ title, count }: { title: string; count: number }) {
  const colors = useColors();
  const styles = useStyles();
  return (
    <View style={styles.sectionHead}>
      <Txt variant="display" size={28}>
        {title}
      </Txt>
      <View style={styles.rule} />
      <Txt variant="mono" size={14} color={colors.textDim}>
        {count}
      </Txt>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1, gap: 2 },
    content: { padding: space.lg, gap: space.xl, paddingBottom: space.xxl },
    section: { gap: space.md },
    sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    rule: { flex: 1, height: 1, backgroundColor: colors.line },
    clear: { gap: space.xs, paddingVertical: space.lg },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
    },
    cardPending: { borderColor: colors.accentText },
    pressed: { backgroundColor: colors.surfaceHi },
    cardBody: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      padding: space.lg,
      minHeight: 84,
    },
  }),
);
