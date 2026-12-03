/**
 * The driver's duty: what dispatch sent, and what the driver did about it.
 * Persisted to AsyncStorage (localStorage on web), so statuses, delays and
 * change acknowledgements survive a restart.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { buildDuty } from '@/data/seed';
import { changedLabels, changeKind, nextStatus, STATUS_FLOW } from '@/lib/assignments';
import { toOperatorIso } from '@/lib/time';
import type {
  Acknowledgement,
  Assignment,
  DispatchContact,
  PendingChange,
  StatusEvent,
} from '@/types/models';

interface DutyData {
  assignments: Assignment[];
  dispatch: DispatchContact;
  /** Unconfirmed dispatch changes, by assignment id. */
  pendingChanges: Record<string, PendingChange>;
  /** Audit trail of confirmations. */
  acknowledgements: Acknowledgement[];
  /** When each status was set, by assignment id. */
  statusLog: Record<string, StatusEvent[]>;
  /** Delay the driver reported, in minutes, by assignment id. */
  delays: Record<string, number>;
}

interface DutyActions {
  advanceStatus: (id: string) => void;
  undoStatus: (id: string) => void;
  /** Entry point for anything coming from dispatch. Today only the simulator calls it. */
  applyDispatchUpdate: (next: Assignment) => void;
  acknowledgeChange: (id: string) => void;
  reportDelay: (id: string, minutes: number) => void;
  resetDemo: () => void;
}

const now = () => toOperatorIso(Date.now());

function initialData(): DutyData {
  const { assignments, dispatch } = buildDuty(Date.now());
  return { assignments, dispatch, pendingChanges: {}, acknowledgements: [], statusLog: {}, delays: {} };
}

const setStatus = (assignments: Assignment[], id: string, status: Assignment['status']) =>
  assignments.map((a) => (a.id === id ? { ...a, status } : a));

export const useDuty = create<DutyData & DutyActions>()(
  persist(
    (set) => ({
      ...initialData(),

      advanceStatus: (id) =>
        set((s) => {
          const current = s.assignments.find((a) => a.id === id);
          const next = current && nextStatus(current.status);
          if (!next) return s;
          return {
            assignments: setStatus(s.assignments, id, next),
            statusLog: { ...s.statusLog, [id]: [...(s.statusLog[id] ?? []), { status: next, at: now() }] },
          };
        }),

      undoStatus: (id) =>
        set((s) => {
          const current = s.assignments.find((a) => a.id === id);
          const index = current ? STATUS_FLOW.indexOf(current.status) : 0;
          if (index <= 0) return s;
          return {
            assignments: setStatus(s.assignments, id, STATUS_FLOW[index - 1]),
            statusLog: { ...s.statusLog, [id]: (s.statusLog[id] ?? []).slice(0, -1) },
          };
        }),

      applyDispatchUpdate: (next) =>
        set((s) => {
          const current = s.assignments.find((a) => a.id === next.id);
          // Status belongs to the driver; a dispatch edit never resets it.
          const merged = current ? { ...next, status: current.status } : next;
          // If an earlier change is still unconfirmed, keep comparing against the
          // last version the driver actually saw.
          const pending = s.pendingChanges[next.id] ?? { before: current ?? null, receivedAt: now() };
          return {
            assignments: current
              ? s.assignments.map((a) => (a.id === next.id ? merged : a))
              : [...s.assignments, merged],
            pendingChanges: { ...s.pendingChanges, [next.id]: pending },
          };
        }),

      acknowledgeChange: (id) =>
        set((s) => {
          const assignment = s.assignments.find((a) => a.id === id);
          const change = s.pendingChanges[id];
          if (!assignment || !change) return s;
          const { [id]: _confirmed, ...pendingChanges } = s.pendingChanges;
          return {
            pendingChanges,
            acknowledgements: [
              ...s.acknowledgements,
              {
                assignmentId: id,
                revision: assignment.updatedAt,
                acknowledgedAt: now(),
                kind: changeKind(assignment, change),
                client: assignment.client,
                changed: changedLabels(assignment, change),
              },
            ],
          };
        }),

      reportDelay: (id, minutes) =>
        set((s) => {
          const { [id]: _previous, ...rest } = s.delays;
          return { delays: minutes > 0 ? { ...rest, [id]: minutes } : rest };
        }),

      resetDemo: () => set(initialData()),
    }),
    {
      name: 'dutyboard/duty',
      version: 2,
      storage: createJSONStorage(() => AsyncStorage),
      // v2 added a snapshot to each acknowledgement; older ones cannot be shown.
      migrate: (persisted, version) =>
        version < 2 ? { ...(persisted as DutyData), acknowledgements: [] } : (persisted as DutyData),
    },
  ),
);
