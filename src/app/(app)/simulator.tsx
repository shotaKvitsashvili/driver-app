import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { HazardStripe } from '@/components/ui/hazard-stripe';
import { PINNED_BACK_CONTENT_TOP, PinnedBackButton } from '@/components/ui/pinned-back-button';
import { Txt } from '@/components/ui/txt';
import { SCENARIOS, type Scenario } from '@/data/dispatch-scenarios';
import { haptic } from '@/lib/haptics';
import { useDuty } from '@/store/duty';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

/** Plays the dispatcher: builds the changed assignment from the current data. */
const buildUpdate = (scenario: Scenario) => scenario.build(useDuty.getState().assignments, Date.now());

/** Debug tool that stands in for the missing backend. Each button pushes one dispatch change. */
export default function SimulatorScreen() {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const applyDispatchUpdate = useDuty((s) => s.applyDispatchUpdate);
  const resetDemo = useDuty((s) => s.resetDemo);
  const [message, setMessage] = useState<string | null>(null);

  const back = () => (router.canGoBack() ? router.back() : router.replace('/menu'));

  const run = (scenario: Scenario) => {
    const update = buildUpdate(scenario);
    if (!update) {
      setMessage('Nothing to change: no upcoming job that has not started.');
      return;
    }
    applyDispatchUpdate(update);
    haptic.warn();
    router.dismissTo('/'); // the board now shows the change banner
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + PINNED_BACK_CONTENT_TOP, paddingBottom: insets.bottom + space.xxl },
        ]}>
        <View style={styles.card}>
          <HazardStripe />
          <View style={styles.body}>
            <Txt variant="display" size={28}>
              Dispatcher simulator
            </Txt>
            <Txt color={colors.textDim}>
              Debug only. There is no backend, so these buttons play the dispatcher and push a change to this
              driver.
            </Txt>
            {SCENARIOS.map((scenario) => (
              <Pressable
                key={scenario.id}
                accessibilityRole="button"
                onPress={() => run(scenario)}
                style={({ pressed }) => [styles.scenario, pressed && { backgroundColor: colors.surfaceHi }]}>
                <View style={styles.flex}>
                  <Txt variant="title">{scenario.title}</Txt>
                  <Txt size={17} color={colors.textDim}>
                    {scenario.detail}
                  </Txt>
                </View>
                <Txt variant="display" size={28} color={colors.accentText}>
                  ›
                </Txt>
              </Pressable>
            ))}
            {message && <Txt color={colors.accentText}>{message}</Txt>}
          </View>
        </View>

        <Button
          label="Reset demo data"
          onPress={() => {
            resetDemo();
            setMessage('Demo data rebuilt for today.');
          }}
        />
      </ScrollView>
      <PinnedBackButton title="DEBUG" label="Back to the menu" onPress={back} />
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: space.lg, gap: space.xl },
    card: {
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.line,
      overflow: 'hidden',
      backgroundColor: colors.surface,
    },
    body: { padding: space.lg, gap: space.md },
    scenario: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      minHeight: 72,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      paddingHorizontal: space.lg,
      paddingVertical: space.md,
    },
  }),
);
