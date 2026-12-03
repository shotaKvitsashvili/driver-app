/** Pure assignment logic: status flow, grouping, next-up, change diff. No React, no storage. */
import type { Assignment, AssignmentStatus, ChangeKind, PendingChange } from '@/types/models';

import { addDays, at, clock, dayKey, formatDate, formatDuration, toMs } from './time';

export const STATUS_FLOW: AssignmentStatus[] = [
  'not_started',
  'on_the_way',
  'arrived_at_pickup',
  'in_progress',
  'completed',
];

export const STATUS_LABEL: Record<AssignmentStatus, string> = {
  not_started: 'Not started',
  on_the_way: 'On the way',
  arrived_at_pickup: 'At pickup',
  in_progress: 'In progress',
  completed: 'Completed',
};

/** What the big button says: the action that leads to the next status. */
export const NEXT_ACTION: Record<AssignmentStatus, string | null> = {
  not_started: 'Set off to pickup',
  on_the_way: 'Arrived at pickup',
  arrived_at_pickup: 'Passengers on · Start trip',
  in_progress: 'Complete trip',
  completed: null,
};

export function nextStatus(status: AssignmentStatus): AssignmentStatus | null {
  return STATUS_FLOW[STATUS_FLOW.indexOf(status) + 1] ?? null;
}

/** The driver is physically busy with this job. */
export function isActive(a: Assignment): boolean {
  return !a.cancelled && a.status !== 'not_started' && a.status !== 'completed';
}

export const crossesMidnight = (a: Assignment) => dayKey(a.start.time) !== dayKey(a.end.time);

const byStart = (a: Assignment, b: Assignment) => toMs(a.start.time) - toMs(b.start.time);

/**
 * What the list shows: anything that ends today or later, plus unfinished jobs
 * from earlier (an overnight run still in progress must not vanish at 00:00).
 * Cancelled jobs stay only until the driver has acknowledged the cancellation.
 */
export function visibleAssignments(
  assignments: Assignment[],
  today: string,
  pending: Record<string, PendingChange>,
): Assignment[] {
  return assignments
    .filter((a) => {
      if (a.cancelled) return Boolean(pending[a.id]);
      return dayKey(a.end.time) >= today || a.status !== 'completed';
    })
    .sort(byStart);
}

export interface DayGroup {
  day: string;
  items: Assignment[];
}

/** Groups by the day the job starts, so a 23:15 → 00:50 run belongs to the evening it begins. */
export function groupByDay(sorted: Assignment[]): DayGroup[] {
  const groups: DayGroup[] = [];
  for (const a of sorted) {
    const day = dayKey(a.start.time);
    const last = groups[groups.length - 1];
    if (last?.day === day) last.items.push(a);
    else groups.push({ day, items: [a] });
  }
  return groups;
}

/** The job the driver should be looking at: the active one, else the earliest unfinished. */
export function pickNextUp(assignments: Assignment[]): Assignment | null {
  const open = assignments.filter((a) => !a.cancelled && a.status !== 'completed').sort(byStart);
  return open.find(isActive) ?? open[0] ?? null;
}

/* ---- Itinerary ---- */

export interface TimedStop {
  time: string;
  stop: string;
  /** Days after the assignment's start day (1 once the route passes midnight). */
  dayOffset: number;
  ms: number;
}

/** Itinerary stops only carry "HH:mm"; a clock that goes backwards means a new day. */
export function timedStops(a: Assignment): TimedStop[] {
  const startDay = dayKey(a.start.time);
  let dayOffset = 0;
  let previous = '';
  return a.itinerary.map(({ time, stop }) => {
    if (previous && time < previous) dayOffset += 1;
    previous = time;
    return { time, stop, dayOffset, ms: toMs(at(addDays(startDay, dayOffset), time)) };
  });
}

export type StopState = 'done' | 'next' | 'upcoming';

export function stopStates(a: Assignment, stops: TimedStop[], nowMs: number): StopState[] {
  if (a.status === 'completed') return stops.map(() => 'done');
  if (a.status === 'not_started') return stops.map(() => 'upcoming');
  if (a.status !== 'in_progress') return stops.map((_, i) => (i === 0 ? 'next' : 'upcoming'));
  // In progress: the pickup is behind us; estimate the rest from the timetable.
  const nextIndex = stops.findIndex((s, i) => i > 0 && s.ms > nowMs);
  const target = nextIndex === -1 ? stops.length - 1 : nextIndex;
  return stops.map((_, i) => (i < target ? 'done' : i === target ? 'next' : 'upcoming'));
}

/* ---- Dispatch changes ---- */

export interface ChangeLine {
  label: string;
  before: string;
  after: string;
}

const when = (iso: string, otherIso: string) =>
  dayKey(iso) === dayKey(otherIso) ? clock(iso) : `${formatDate(dayKey(iso))} ${clock(iso)}`;

const routeText = (a: Assignment) => a.itinerary.map((s) => `${s.time} ${s.stop}`).join('\n');

/** Field-by-field comparison the driver reads before acknowledging. */
export function diffAssignments(before: Assignment, after: Assignment): ChangeLine[] {
  const lines: ChangeLine[] = [];
  const add = (label: string, b: string, a: string) => {
    if (b !== a) lines.push({ label, before: b, after: a });
  };
  add('Start time', when(before.start.time, after.start.time), when(after.start.time, before.start.time));
  add('Pickup', before.start.place, after.start.place);
  add('End time', when(before.end.time, after.end.time), when(after.end.time, before.end.time));
  add('Drop-off', before.end.place, after.end.place);
  add(
    'Bus',
    `${before.bus.plate} · ${before.bus.seats} seats`,
    `${after.bus.plate} · ${after.bus.seats} seats`,
  );
  add('Passengers', String(before.passengers), String(after.passengers));
  add('Client', before.client, after.client);
  add('Itinerary', routeText(before), routeText(after));
  add('Note', before.notes ?? '—', after.notes ?? '—');
  return lines;
}

export function changeKind(assignment: Assignment, change: PendingChange): ChangeKind {
  if (assignment.cancelled) return 'cancelled';
  return change.before ? 'changed' : 'new';
}

export const CHANGE_TITLE: Record<ChangeKind, string> = {
  changed: 'Changed by dispatch',
  new: 'New assignment',
  cancelled: 'Cancelled by dispatch',
};

/** Labels of the changed fields. Empty for new and cancelled jobs. */
export function changedLabels(assignment: Assignment, change: PendingChange): string[] {
  if (!change.before || assignment.cancelled) return [];
  return diffAssignments(change.before, assignment).map((line) => line.label);
}

/* ---- Timing line ("Departs in 40 min", "12 min late") ---- */

export interface Timing {
  text: string;
  late: boolean;
}

export function describeTiming(a: Assignment, nowMs: number): Timing | null {
  if (a.cancelled || a.status === 'completed') return null;
  const minutes = (iso: string) => Math.round((toMs(iso) - nowMs) / 60_000);
  if (a.status === 'in_progress') {
    const m = minutes(a.end.time);
    return m >= 0
      ? { text: `Arrives in ${formatDuration(m)}`, late: false }
      : { text: `${formatDuration(m)} over`, late: true };
  }
  const m = minutes(a.start.time);
  if (m < 0) return { text: `${formatDuration(m)} late`, late: true };
  return { text: m === 0 ? 'Departs now' : `Departs in ${formatDuration(m)}`, late: false };
}
