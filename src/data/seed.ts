/**
 * Loads the local JSON and turns it into the brief's data shape.
 *
 * The file stores each waypoint as a day offset plus a wall-clock time instead
 * of a fixed ISO date, so the demo always has jobs "today" whenever it is run.
 * After this step the data is exactly what a backend would send.
 */
import type {
  Assignment,
  AssignmentStatus,
  AssignmentType,
  DutyPayload,
  ItineraryStop,
} from '@/types/models';
import { addDays, at, dayKey, toOperatorIso } from '@/lib/time';

import raw from './duty.json';

interface SeedWaypoint {
  day: number;
  time: string;
  place: string;
}

interface SeedAssignment {
  id: string;
  type: string;
  client: string;
  bus: { plate: string; seats: number };
  start: SeedWaypoint;
  end: SeedWaypoint;
  passengers: number;
  itinerary: ItineraryStop[];
  status: string;
  notes?: string;
}

export function buildDuty(nowMs: number): DutyPayload {
  const today = dayKey(toOperatorIso(nowMs));
  const issuedAt = at(addDays(today, -1), '18:00');
  const waypoint = (w: SeedWaypoint) => ({ time: at(addDays(today, w.day), w.time), place: w.place });

  const assignments = (raw.assignments as SeedAssignment[]).map((a): Assignment => ({
    ...a,
    type: a.type as AssignmentType,
    status: a.status as AssignmentStatus,
    start: waypoint(a.start),
    end: waypoint(a.end),
    updatedAt: issuedAt,
  }));

  return { driver: raw.driver, dispatch: raw.dispatch, assignments };
}
