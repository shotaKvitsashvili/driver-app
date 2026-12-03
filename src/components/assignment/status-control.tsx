import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { isActive, NEXT_ACTION, STATUS_FLOW, STATUS_LABEL } from '@/lib/assignments';
import { clock } from '@/lib/time';
import { useDuty } from '@/store/duty';
import { MIN_TAP, radius, space } from '@/theme/tokens';
import { themed, useColors } from '@/theme/use-theme';
import type { Assignment } from '@/types/models';

import { Button } from '../ui/button';
import { HoldButton } from '../ui/hold-button';
import { Txt } from '../ui/txt';

const UNDO_WINDOW_MS = 8000;

interface Props {
  assignment: Assignment;
  /** Shown instead of the status button while a dispatch change is unconfirmed. */
  onReviewChange?: () => void;
}

/**
 * The one control that moves an assignment through its statuses.
 * Used on the home card and on the details screen, so the rules live here:
 *  - a changed job must be acknowledged before the driver sets off
 *  - one job at a time: finish the active one first
 *  - every step can be undone for a few seconds
 */
export function StatusControl({ assignment, onReviewChange }: Props) {
  const colors = useColors();
  const styles = useStyles();
  const { id, status } = assignment;
  const advance = useDuty((s) => s.advanceStatus);
  const undo = useDuty((s) => s.undoStatus);
  const hasPendingChange = useDuty((s) => Boolean(s.pendingChanges[id]));
  const otherActive = useDuty((s) => s.assignments.find((a) => a.id !== id && isActive(a)));
  const lastEvent = useDuty((s) => s.statusLog[id]?.at(-1));

  const [canUndo, setCanUndo] = useState(false);
  useEffect(() => {
    if (!canUndo) return;
    const timer = setTimeout(() => setCanUndo(false), UNDO_WINDOW_MS);
    return () => clearTimeout(timer);
  }, [canUndo, status]);

  const action = NEXT_ACTION[status];
  const previous = STATUS_FLOW[STATUS_FLOW.indexOf(status) - 1];

  let body;
  if (assignment.cancelled) {
    body = <Notice text="Cancelled by dispatch" color={colors.danger} />;
  } else if (!action) {
    body = <Notice text={`✓ Completed${lastEvent ? ` · ${clock(lastEvent.at)}` : ''}`} color={colors.ok} />;
  } else if (status === 'not_started' && hasPendingChange) {
    body = onReviewChange ? (
      <Button label="Review change to start" variant="solid" tone="accent" onPress={onReviewChange} />
    ) : (
      <Notice text="Acknowledge the change above to start" color={colors.accentText} />
    );
  } else if (status === 'not_started' && otherActive) {
    body = <Notice text={`Finish ${otherActive.client} first`} color={colors.textDim} />;
  } else {
    body = (
      <HoldButton
        label={action}
        onConfirm={() => {
          advance(id);
          setCanUndo(true);
        }}
      />
    );
  }

  return (
    <View>
      {body}
      {canUndo && previous && (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            undo(id);
            setCanUndo(false);
          }}
          style={styles.undo}>
          <Txt variant="label" color={colors.text}>
            Undo · back to {STATUS_LABEL[previous]}
          </Txt>
        </Pressable>
      )}
    </View>
  );
}

function Notice({ text, color }: { text: string; color: string }) {
  const styles = useStyles();
  return (
    <View style={[styles.notice, { borderColor: color }]}>
      <Txt variant="display" size={22} color={color} style={styles.noticeText}>
        {text}
      </Txt>
    </View>
  );
}

const useStyles = themed((colors) =>
  StyleSheet.create({
    notice: {
      minHeight: MIN_TAP,
      borderRadius: radius.md,
      borderWidth: 1.5,
      borderStyle: 'dashed',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: space.lg,
    },
    noticeText: { letterSpacing: 1, textAlign: 'center' },
    undo: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  }),
);
