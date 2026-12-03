import * as Haptics from 'expo-haptics';

/** Haptics are a bonus: never let a missing vibration motor break a status update. */
const safe = (run: () => Promise<void>) => () => {
  run().catch(() => {});
};

export const haptic = {
  tap: safe(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  confirm: safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  warn: safe(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};
