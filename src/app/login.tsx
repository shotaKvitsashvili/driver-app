import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import { Button } from '@/components/ui/button';
import { FlapDisplay } from '@/components/ui/flap-display';
import { HazardStripe } from '@/components/ui/hazard-stripe';
import { Screen } from '@/components/ui/screen';
import { Txt } from '@/components/ui/txt';
import { DEMO_LOGIN, signIn } from '@/data/auth';
import { haptic } from '@/lib/haptics';
import { useSession } from '@/store/session';
import { fonts, radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

export default function LoginScreen() {
  const colors = useColors();
  const styles = useStyles();
  const startSession = useSession((s) => s.signIn);
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const result = await signIn(identifier, password);
    setBusy(false);
    if (result.ok) {
      haptic.confirm();
      startSession(result.driver); // the root layout swaps to the board
    } else {
      haptic.warn();
      setError(result.error);
    }
  };

  const fillDemo = () => {
    setIdentifier(DEMO_LOGIN.email);
    setPassword(DEMO_LOGIN.password);
    setError(null);
  };

  return (
    <Screen>
      <HazardStripe height={12} />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brand}>
            <Txt variant="label" color={colors.accentText}>
              Driver terminal
            </Txt>
            <FlapDisplay text="DUTY" size="lg" color={colors.accent} />
            <FlapDisplay text="BOARD" size="lg" />
            <Txt color={colors.textDim} style={styles.tagline}>
              Your jobs, your bus, your next stop.
            </Txt>
          </View>

          <View style={styles.form}>
            <Field label="Phone or email">
              <TextInput
                value={identifier}
                onChangeText={setIdentifier}
                style={styles.input}
                placeholder="name@company.com or +49…"
                placeholderTextColor={colors.textFaint}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                textContentType="username"
                returnKeyType="next"
              />
            </Field>
            <Field label="Password">
              <TextInput
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                placeholder="••••••••"
                placeholderTextColor={colors.textFaint}
                secureTextEntry
                textContentType="password"
                returnKeyType="go"
                onSubmitEditing={submit}
              />
            </Field>

            {error && (
              <Txt color={colors.danger} accessibilityLiveRegion="polite">
                {error}
              </Txt>
            )}

            <Button
              label={busy ? 'Signing on…' : 'Sign on'}
              variant="solid"
              tone="accent"
              disabled={busy}
              onPress={submit}
              style={styles.submit}
            />

            <Pressable accessibilityRole="button" onPress={fillDemo} style={styles.demo}>
              <Txt variant="label" color={colors.text}>
                Use demo login
              </Txt>
              <Txt variant="mono" size={13} color={colors.textDim}>
                {DEMO_LOGIN.email} · {DEMO_LOGIN.password}
              </Txt>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  const styles = useStyles();
  return (
    <View style={styles.field}>
      <Txt variant="label">{label}</Txt>
      {children}
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    flex: { flex: 1 },
    content: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: space.xl,
      gap: space.xxl,
    },
    brand: { gap: space.sm },
    tagline: { marginTop: space.sm },
    form: { gap: space.lg },
    field: { gap: space.sm },
    input: {
      height: 64,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderColor: colors.line,
      backgroundColor: colors.surface,
      paddingHorizontal: space.lg,
      color: colors.text,
      fontFamily: fonts.mono,
      fontSize: 18,
    },
    submit: { minHeight: 68, marginTop: space.sm },
    demo: {
      minHeight: 60,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 4,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.line,
      borderStyle: 'dashed',
    },
  }),
);
