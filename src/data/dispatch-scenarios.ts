/**
 * Dispatcher simulation. Each scenario returns the assignment as dispatch would
 * re-send it (or null when there is nothing to change). No backend involved:
 * the debug menu feeds the result into the store exactly like a server push.
 */
import type { Assignment } from '@/types/models';
import { addDays, at, dayKey, shiftClock, shiftIso, toOperatorIso } from '@/lib/time';

export interface Scenario {
  id: string;
  title: string;
  detail: string;
  build: (assignments: Assignment[], nowMs: number) => Assignment | null;
}

/** Dispatch only changes jobs the driver has not started. */
const upcoming = (assignments: Assignment[]) =>
  assignments
    .filter((a) => a.status === 'not_started' && !a.cancelled)
    .sort((a, b) => Date.parse(a.start.time) - Date.parse(b.start.time));

export const SCENARIOS: Scenario[] = [
  {
    id: 'retime',
    title: 'Retime next job',
    detail: 'Pickup 25 min later, different bay, itinerary shifted',
    build: (assignments, nowMs) => {
      const target = upcoming(assignments)[0];
      if (!target) return null;
      const bay = /Bay \d+/.test(target.start.place)
        ? target.start.place.replace(/Bay \d+/, 'Bay 7')
        : target.start.place.includes('(north side)')
          ? target.start.place
          : `${target.start.place} (north side)`;
      return {
        ...target,
        start: { time: shiftIso(target.start.time, 25), place: bay },
        end: { ...target.end, time: shiftIso(target.end.time, 25) },
        itinerary: target.itinerary.map((s) => ({ ...s, time: shiftClock(s.time, 25) })),
        notes: 'Client moved the pickup 25 minutes later.',
        updatedAt: toOperatorIso(nowMs),
      };
    },
  },
  {
    id: 'swap-bus',
    title: 'Swap the bus',
    detail: 'Different vehicle and a larger group',
    build: (assignments, nowMs) => {
      const target = upcoming(assignments)[0];
      if (!target) return null;
      const plate = target.bus.plate === 'XYZ-789' ? 'RST-305' : 'XYZ-789';
      return {
        ...target,
        bus: { plate, seats: 57 },
        passengers: Math.min(57, target.passengers + 6),
        updatedAt: toOperatorIso(nowMs),
      };
    },
  },
  {
    id: 'add',
    title: 'Add a new job',
    detail: 'A transfer appears tomorrow at 13:15',
    build: (assignments, nowMs) => {
      const tomorrow = addDays(dayKey(toOperatorIso(nowMs)), 1);
      return {
        id: `asg-${2000 + assignments.length}`,
        type: 'transfer',
        client: 'Harbour Hotel Group',
        bus: { plate: 'KLM-482', seats: 53 },
        start: { time: at(tomorrow, '13:15'), place: 'Central Station, Coach Bay A' },
        end: { time: at(tomorrow, '14:05'), place: 'Harbour Hotel' },
        passengers: 27,
        itinerary: [
          { time: '13:15', stop: 'Central Station' },
          { time: '13:40', stop: 'Museum Quarter' },
          { time: '14:05', stop: 'Harbour Hotel' },
        ],
        status: 'not_started',
        updatedAt: toOperatorIso(nowMs),
      };
    },
  },
  {
    id: 'cancel',
    title: 'Cancel a job',
    detail: 'The last upcoming job is withdrawn',
    build: (assignments, nowMs) => {
      const target = upcoming(assignments).at(-1);
      return target ? { ...target, cancelled: true, updatedAt: toOperatorIso(nowMs) } : null;
    },
  },
];
