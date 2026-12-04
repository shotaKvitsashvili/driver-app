import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  Modal,
  PanResponder,
  Platform,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { radius, space } from '@/theme/tokens';
import { themed } from '@/theme/use-theme';

import { Txt } from './txt';

const ENTER_MS = 280;
const EXIT_MS = 200;
/** Enough to push the sheet fully off-screen before it slides up. */
const HIDDEN_OFFSET = 1000;
/** The dimmed area is gone once the sheet has travelled this share of the screen down. */
const SCRIM_TRAVEL = 0.6;
/** Let go past this distance, or flick faster than this, and the sheet closes. */
const DISMISS_DISTANCE = 88;
const DISMISS_VELOCITY = 0.8;

/** Closes the sheet with its slide-down animation. */
export type DismissSheet = () => void;

interface Props {
  visible: boolean;
  title: string;
  /** Called once the sheet has finished sliding away. */
  onClose: () => void;
  /** Content that closes the sheet itself (an option list) takes `dismiss` as a function. */
  children: ReactNode | ((dismiss: DismissSheet) => ReactNode);
}

/**
 * A full-width sheet that slides up from the bottom over a dimmed page and slides back down to close.
 * Close it by dragging it down, tapping the dimmed area, or the system back gesture.
 */
export function BottomSheet({ visible, title, onClose, children }: Props) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // 0 is open, HIDDEN_OFFSET is off-screen. A drag moves the same value the animations use.
  const [offset] = useState(() => new Animated.Value(HIDDEN_OFFSET));

  useEffect(() => {
    if (!visible) return;
    offset.setValue(HIDDEN_OFFSET);
    Animated.timing(offset, {
      toValue: 0,
      duration: ENTER_MS,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [visible, offset]);

  // The sheet slides out first; only then does the owner hide the modal.
  const dismiss = useCallback<DismissSheet>(() => {
    Animated.timing(offset, {
      toValue: HIDDEN_OFFSET,
      duration: EXIT_MS,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(() => onClose());
  }, [offset, onClose]);

  const drag = useMemo(() => {
    const settle = () =>
      Animated.spring(offset, { toValue: 0, bounciness: 0, useNativeDriver: true }).start();
    return PanResponder.create({
      // Claim the touch as the finger lands: inside a Modal, a touch nothing claims
      // on touch-down goes to the Modal for good. A button inside still gets its own touch first.
      onStartShouldSetPanResponder: () => true,
      // A drag that starts on a button is taken over once it clearly moves down.
      onMoveShouldSetPanResponder: (_, g) => g.dy > 4 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderMove: (_, g) => offset.setValue(Math.max(0, g.dy)),
      onPanResponderRelease: (_, g) => {
        if (g.dy > DISMISS_DISTANCE || (g.dy > 0 && g.vy > DISMISS_VELOCITY)) dismiss();
        else settle();
      },
      onPanResponderTerminate: settle,
    }).panHandlers;
  }, [offset, dismiss]);

  // In a browser a mouse drag that starts on an option also clicks it,
  // so there the sheet is dragged by its header only. On a phone, anywhere on the sheet.
  const dragAnywhere = Platform.OS !== 'web';

  // The dimmed area rides the sheet: it fades in as the sheet rises and thins as it is pulled down.
  const scrim = offset.interpolate({
    inputRange: [0, Math.min(HIDDEN_OFFSET, height * SCRIM_TRAVEL)],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Modal visible={visible} transparent animationType="none" statusBarTranslucent onRequestClose={dismiss}>
      <Animated.View style={[styles.scrim, { opacity: scrim }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          style={styles.fill}
          onPress={dismiss}
        />
      </Animated.View>
      <Animated.View
        {...(dragAnywhere ? drag : null)}
        accessibilityViewIsModal
        style={[
          styles.sheet,
          { paddingBottom: Math.max(insets.bottom, space.lg) },
          { transform: [{ translateY: offset }] },
        ]}>
        <View {...(dragAnywhere ? null : drag)} style={styles.header}>
          <View style={styles.grabber} />
          <Txt variant="display" size={26} accessibilityRole="header">
            {title}
          </Txt>
        </View>
        {typeof children === 'function' ? children(dismiss) : children}
      </Animated.View>
    </Modal>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    fill: { flex: 1 },
    scrim: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)' },
    sheet: {
      // Pinned to the screen's edges, so it is always the full width.
      position: 'absolute',
      left: 0,
      right: 0,
      bottom: 0,
      // In a browser the app is a phone-width column in the middle of the window; the sheet matches it.
      ...(Platform.OS === 'web' ? { maxWidth: 480, marginHorizontal: 'auto' } : null),
      gap: space.md,
      paddingHorizontal: space.lg,
      paddingTop: space.md,
      // In a browser, a mouse drag would otherwise start selecting text instead of moving the sheet.
      userSelect: 'none',
      backgroundColor: colors.surface,
      borderTopLeftRadius: radius.lg + 8,
      borderTopRightRadius: radius.lg + 8,
      borderTopWidth: 1,
      borderColor: colors.line,
    },
    header: { gap: space.md },
    grabber: {
      alignSelf: 'center',
      width: 44,
      height: 5,
      borderRadius: 3,
      backgroundColor: colors.textFaint,
    },
  }),
);
