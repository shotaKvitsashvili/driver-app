import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChangeCard } from '@/components/assignment/change-card';
import { Itinerary } from '@/components/assignment/itinerary';
import { RouteLine } from '@/components/assignment/route-line';
import { StatusControl } from '@/components/assignment/status-control';
import { StatusTrack } from '@/components/assignment/status-track';
import { Button } from '@/components/ui/button';
import { FlapDisplay } from '@/components/ui/flap-display';
import { PINNED_BACK_CONTENT_TOP, PinnedBackButton } from '@/components/ui/pinned-back-button';
import { Plate } from '@/components/ui/plate';
import { Screen } from '@/components/ui/screen';
import { Tag } from '@/components/ui/tag';
import { Txt } from '@/components/ui/txt';
import { crossesMidnight, describeTiming, STATUS_LABEL } from '@/lib/assignments';
import { haptic } from '@/lib/haptics';
import { clock, dayKey, formatDate, relativeDay, toOperatorIso } from '@/lib/time';
import { useNow } from '@/lib/use-now';
import { useDuty } from '@/store/duty';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

const DELAY_PRESETS = [5, 10, 15, 30];

const openUrl = (url: string) => {
  Linking.openURL(url).catch(() => {});
};

export default function AssignmentScreen() {
  const colors = useColors();
  const styles = useStyles();
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const nowMs = useNow();

  const assignment = useDuty((s) => s.assignments.find((a) => a.id === id));
  const change = useDuty((s) => s.pendingChanges[id]);
  const acknowledgement = useDuty((s) =>
    s.acknowledgements.findLast((a) => a.assignmentId === id && a.revision === assignment?.updatedAt),
  );
  const log = useDuty((s) => s.statusLog[id]);
  const delay = useDuty((s) => s.delays[id]);
  const reportDelay = useDuty((s) => s.reportDelay);
  const dispatch = useDuty((s) => s.dispatch);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (!assignment) {
    return (
      <Screen>
        <View style={styles.missing}>
          <Txt variant="display">Job not found</Txt>
          <Txt color={colors.textDim}>It may have been removed by dispatch.</Txt>
          <Button label="Back to the board" onPress={back} />
        </View>
      </Screen>
    );
  }

  const today = dayKey(toOperatorIso(nowMs));
  const startDay = dayKey(assignment.start.time);
  const timing = describeTiming(assignment, nowMs);
  const open = assignment.status !== 'completed' && !assignment.cancelled;
  const beforePickup = assignment.status === 'not_started' || assignment.status === 'on_the_way';
  const destination = beforePickup ? assignment.start.place : assignment.end.place;
  const seatsUsed = Math.min(1, assignment.passengers / assignment.bus.seats);

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + PINNED_BACK_CONTENT_TOP }]}>
        {change && (
          <ChangeCard
            assignment={assignment}
            change={change}
            onAcknowledged={assignment.cancelled ? back : undefined}
          />
        )}
        {!change && acknowledgement && (
          <Txt variant="label" color={colors.ok}>
            ✓ Change acknowledged · {clock(acknowledgement.acknowledgedAt)}
          </Txt>
        )}

        <View style={styles.hero}>
          <View style={styles.tags}>
            <Tag label={assignment.type} />
            <Tag label={`${relativeDay(startDay, today)} · ${formatDate(startDay)}`} color={colors.text} />
            {delay ? <Tag label={`Delay +${delay} min`} color={colors.danger} filled /> : null}
          </View>
          <Txt variant="display" size={40}>
            {assignment.client}
          </Txt>
          <View style={styles.timeRow}>
            <FlapDisplay text={clock(assignment.start.time)} size="lg" />
            <View style={styles.until}>
              <Txt variant="label">Until</Txt>
              <Txt variant="monoBold" size={28} color={colors.textDim}>
                {clock(assignment.end.time)}
              </Txt>
              {crossesMidnight(assignment) && (
                <Txt variant="label" size={12} color={colors.accentText}>
                  +1 day · {formatDate(dayKey(assignment.end.time))}
                </Txt>
              )}
            </View>
          </View>
          {timing && (
            <Txt variant="label" color={timing.late ? colors.danger : colors.text}>
              {timing.text}
            </Txt>
          )}
          <StatusTrack status={assignment.status} />
        </View>

        <Section title="Route">
          <RouteLine assignment={assignment} />
          <View style={styles.actions}>
            <Button
              label="Navigate"
              style={styles.flex}
              onPress={() =>
                openUrl(
                  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`,
                )
              }
            />
            <Button
              label="Call dispatch"
              style={styles.flex}
              onPress={() => openUrl(`tel:${dispatch.phone.replace(/\s/g, '')}`)}
            />
          </View>
        </Section>

        <Section title="Bus and group">
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Txt variant="label">Plate</Txt>
              <Plate value={assignment.bus.plate} large />
            </View>
            <View style={styles.fact}>
              <Txt variant="label">Passengers</Txt>
              <Txt variant="monoBold" size={26}>
                {assignment.passengers}
                <Txt variant="mono" size={16} color={colors.textDim}>
                  {' '}
                  / {assignment.bus.seats}
                </Txt>
              </Txt>
              <View style={styles.seatBar}>
                <View style={[styles.seatFill, { width: `${seatsUsed * 100}%` }]} />
              </View>
            </View>
          </View>
          {assignment.notes && (
            <View style={styles.note}>
              <Txt variant="label" color={colors.accentText}>
                Note from dispatch
              </Txt>
              <Txt>{assignment.notes}</Txt>
            </View>
          )}
        </Section>

        <Section title="Itinerary">
          <Itinerary assignment={assignment} nowMs={nowMs} />
        </Section>

        {open && (
          <Section title="Running late?">
            <Txt color={colors.textDim}>
              One tap tells dispatch, so nobody has to phone you while you drive.
            </Txt>
            <View style={styles.presets}>
              {DELAY_PRESETS.map((minutes) => {
                const selected = delay === minutes;
                return (
                  <Pressable
                    key={minutes}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      haptic.tap();
                      reportDelay(assignment.id, selected ? 0 : minutes);
                    }}
                    style={[styles.preset, selected && styles.presetOn]}>
                    <Txt variant="monoBold" size={20} color={selected ? colors.onAccent : colors.text}>
                      +{minutes}
                    </Txt>
                    <Txt variant="label" size={11} color={selected ? colors.onAccent : colors.textDim}>
                      min
                    </Txt>
                  </Pressable>
                );
              })}
            </View>
          </Section>
        )}

        {log && log.length > 0 && (
          <Section title="Log">
            {log.map((event) => (
              <View key={event.at + event.status} style={styles.logRow}>
                <Txt variant="mono" color={colors.textDim}>
                  {clock(event.at)}
                </Txt>
                <Txt>{STATUS_LABEL[event.status]}</Txt>
              </View>
            ))}
          </Section>
        )}
      </ScrollView>
      <PinnedBackButton title={assignment.id.toUpperCase()} label="Back to the board" onPress={back} />

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        <StatusControl assignment={assignment} />
      </View>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHead}>
        <Txt variant="label">{title}</Txt>
        <View style={styles.rule} />
      </View>
      {children}
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    missing: {
      flex: 1,
      justifyContent: 'center',
      padding: space.xl,
      gap: space.lg,
    },
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: space.lg, gap: space.xl, paddingBottom: space.xxl },
    hero: { gap: space.md },
    tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    timeRow: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    until: { flex: 1, gap: 2 },
    section: { gap: space.lg },
    sectionHead: { flexDirection: 'row', alignItems: 'center', gap: space.md },
    rule: { flex: 1, height: 1, backgroundColor: colors.line },
    actions: { flexDirection: 'row', gap: space.sm },
    facts: { flexDirection: 'row', gap: space.xl },
    fact: { flex: 1, gap: space.sm },
    seatBar: {
      height: 6,
      borderRadius: 3,
      backgroundColor: colors.line,
      overflow: 'hidden',
    },
    seatFill: { height: '100%', backgroundColor: colors.text },
    note: {
      gap: space.xs,
      borderLeftWidth: 3,
      borderLeftColor: colors.accentText,
      paddingLeft: space.md,
    },
    presets: { flexDirection: 'row', gap: space.sm },
    preset: {
      flex: 1,
      minHeight: 64,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.line,
      alignItems: 'center',
      justifyContent: 'center',
    },
    presetOn: { backgroundColor: colors.accent, borderColor: colors.accent },
    logRow: { flexDirection: 'row', gap: space.lg, alignItems: 'baseline' },
    footer: {
      paddingHorizontal: space.lg,
      paddingTop: space.md,
      borderTopWidth: 1,
      borderTopColor: colors.line,
      backgroundColor: colors.bg,
    },
  }),
);
