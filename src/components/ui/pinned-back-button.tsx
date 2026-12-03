import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { haptic } from '@/lib/haptics';
import { space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';

import { Txt } from './txt';

const SIZE = 48;
const TOP_GAP = 8;

/** Where a page's content starts under the pinned header: its top gap, height and a gap below. */
export const PINNED_BACK_CONTENT_TOP = TOP_GAP + SIZE + space.lg;

interface Props {
  title: string;
  /** Accessibility label, e.g. "Back to the board". */
  label: string;
  onPress: () => void;
}

/**
 * A back button and page title that stay put. Scrolling moves only the content,
 * which slides under the header and fades out beneath it. Render it after the
 * page's scroll view and start the content `insets.top + PINNED_BACK_CONTENT_TOP` down.
 */
export function PinnedBackButton({ title, label, onPress }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={[colors.bg, `${colors.bg}F2`, `${colors.bg}00`]}
        locations={[0, 0.65, 1]}
        style={[styles.fade, { height: insets.top + PINNED_BACK_CONTENT_TOP }]}
      />
      <View pointerEvents="box-none" style={[styles.row, { top: insets.top + TOP_GAP }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          hitSlop={10}
          onPress={() => {
            haptic.tap();
            onPress();
          }}
          style={({ pressed }) => [styles.control, pressed && styles.pressed]}>
          <View style={styles.chevron} />
        </Pressable>
        <Txt
          variant="mono"
          size={15}
          color={colors.textDim}
          numberOfLines={1}
          accessibilityRole="header"
          style={styles.title}>
          {title}
        </Txt>
      </View>
    </>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    fade: { position: 'absolute', top: 0, left: 0, right: 0 },
    row: {
      position: 'absolute',
      left: space.lg,
      right: space.lg,
      height: SIZE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: space.lg,
    },
    control: {
      width: SIZE,
      height: SIZE,
      borderRadius: SIZE / 2,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.glass,
      borderWidth: 1,
      borderColor: colors.glassBorder,
      boxShadow: '0px 8px 32px 0px rgba(0,0,0,0.35)',
    },
    pressed: { opacity: 0.6 },
    // A chevron drawn from two borders of a rotated square.
    chevron: {
      width: 12,
      height: 12,
      marginLeft: 5,
      borderLeftWidth: 2.5,
      borderBottomWidth: 2.5,
      borderColor: colors.text,
      borderRadius: 1,
      transform: [{ rotate: '45deg' }],
    },
    title: { flex: 1 },
  }),
);
