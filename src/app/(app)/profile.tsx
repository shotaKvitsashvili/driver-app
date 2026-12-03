import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { PINNED_BACK_CONTENT_TOP, PinnedBackButton } from '@/components/ui/pinned-back-button';
import { Txt } from '@/components/ui/txt';
import { useDuty } from '@/store/duty';
import { useSession } from '@/store/session';
import { radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

/** Who is signed on, what they have done, and who to call. */
export default function ProfileScreen() {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const driver = useSession((s) => s.driver);
  const dispatch = useDuty((s) => s.dispatch);
  const acknowledged = useDuty((s) => s.acknowledgements.length);
  const completed = useDuty((s) => s.assignments.filter((a) => a.status === 'completed').length);
  const passengers = useDuty((s) =>
    s.assignments.filter((a) => a.status === 'completed').reduce((sum, a) => sum + a.passengers, 0),
  );
  const stats = [
    { label: 'Trips done', value: completed },
    { label: 'Passengers', value: passengers },
    { label: 'Changes ok’d', value: acknowledged },
  ];
  const back = () => (router.canGoBack() ? router.back() : router.replace('/menu'));
  const callDispatch = () => {
    Linking.openURL(`tel:${dispatch.phone.replace(/\s/g, '')}`).catch(() => {});
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + PINNED_BACK_CONTENT_TOP, paddingBottom: insets.bottom + space.xxl },
        ]}>
        <View style={styles.identity}>
          <Txt variant="label" color={colors.accentText}>
            Signed on
          </Txt>
          <Txt variant="display" size={40}>
            {driver?.name}
          </Txt>
          <Txt variant="mono" color={colors.textDim}>
            Driver {driver?.id}
          </Txt>
        </View>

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

        <View style={styles.contact}>
          <View style={styles.flex}>
            <Txt variant="label">{dispatch.name}</Txt>
            <Txt variant="monoBold" size={20}>
              {dispatch.phone}
            </Txt>
          </View>
          <Button label="Call" tone="accent" onPress={callDispatch} style={styles.call} />
        </View>
      </ScrollView>
      <PinnedBackButton title="PROFILE" label="Back to the menu" onPress={back} />
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    screen: { flex: 1, backgroundColor: colors.bg },
    content: { padding: space.lg, gap: space.xl },
    identity: { gap: space.xs },
    stats: { flexDirection: 'row', gap: space.sm },
    stat: {
      flex: 1,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      padding: space.md,
      gap: 2,
    },
    contact: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      padding: space.lg,
    },
    call: { paddingHorizontal: space.xl },
  }),
);
