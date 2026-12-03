/** Data models. The brief's shape, plus the extensions listed in the README. */

export type AssignmentStatus =
  'not_started' | 'on_the_way' | 'arrived_at_pickup' | 'in_progress' | 'completed';

export type AssignmentType = 'shuttle' | 'transfer';

export interface Driver {
  id: string;
  name: string;
}

export interface Waypoint {
  /** ISO 8601 with the operator's UTC offset, e.g. 2026-12-02T05:20:00+01:00 */
  time: string;
  place: string;
}

export interface ItineraryStop {
  /** Wall-clock "HH:mm". A time earlier than the previous stop means the next day. */
  time: string;
  stop: string;
}

export interface Assignment {
  id: string;
  type: AssignmentType;
  client: string;
  bus: { plate: string; seats: number };
  start: Waypoint;
  end: Waypoint;
  passengers: number;
  itinerary: ItineraryStop[];
  status: AssignmentStatus;
  /** Revision stamp set by dispatch. Acknowledgements are recorded against it. */
  updatedAt: string;
  /** Extension: free-text note from the dispatcher. */
  notes?: string;
  /** Extension: dispatch withdrew the job. */
  cancelled?: boolean;
}

/** Extension: who the driver calls when something goes wrong. */
export interface DispatchContact {
  name: string;
  phone: string;
}

export interface DutyPayload {
  driver: Driver;
  dispatch: DispatchContact;
  assignments: Assignment[];
}

/* ---- Driver-side state, kept apart from what dispatch sends ---- */

/** A dispatch change the driver has not confirmed yet. */
export interface PendingChange {
  /** The last version the driver had seen. `null` means the assignment is new. */
  before: Assignment | null;
  receivedAt: string;
}

export type ChangeKind = 'changed' | 'new' | 'cancelled';

export interface Acknowledgement {
  assignmentId: string;
  /** The assignment's `updatedAt` at the moment it was acknowledged. */
  revision: string;
  acknowledgedAt: string;
  /** Snapshot for the Updates history, so it reads well after the job is gone. */
  kind: ChangeKind;
  client: string;
  /** Labels of the fields that changed, e.g. ["Start time", "Pickup"]. */
  changed: string[];
}

export interface StatusEvent {
  status: AssignmentStatus;
  at: string;
}
