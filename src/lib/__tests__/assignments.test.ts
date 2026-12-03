import type { Assignment, PendingChange } from '@/types/models';

import {
  crossesMidnight,
  describeTiming,
  diffAssignments,
  groupByDay,
  nextStatus,
  pickNextUp,
  stopStates,
  timedStops,
  visibleAssignments,
} from '../assignments';
import { at, toMs } from '../time';

const TODAY = '2026-12-03';
const TOMORROW = '2026-12-04';
const YESTERDAY = '2026-12-02';

function job(
  id: string,
  startDay: string,
  start: string,
  endDay: string,
  end: string,
  extra: Partial<Assignment> = {},
): Assignment {
  return {
    id,
    type: 'shuttle',
    client: `Client ${id}`,
    bus: { plate: 'ABC-123', seats: 49 },
    start: { time: at(startDay, start), place: 'Depot' },
    end: { time: at(endDay, end), place: 'Plant' },
    passengers: 40,
    itinerary: [
      { time: start, stop: 'Depot' },
      { time: end, stop: 'Plant' },
    ],
    status: 'not_started',
    updatedAt: at(YESTERDAY, '18:00'),
    ...extra,
  };
}

const morning = job('morning', TODAY, '05:20', TODAY, '06:10', { status: 'completed' });
const afternoon = job('afternoon', TODAY, '14:30', TODAY, '15:20');
const overnight = job('overnight', TODAY, '23:15', TOMORROW, '00:50', {
  itinerary: [
    { time: '23:15', stop: 'Station' },
    { time: '23:40', stop: 'Park & Ride' },
    { time: '00:20', stop: 'Harbour Gate' },
    { time: '00:50', stop: 'Terminal' },
  ],
});
const nextDay = job('next-day', TOMORROW, '05:20', TOMORROW, '06:10');

describe('status flow', () => {
  it('moves forward one step and stops at completed', () => {
    expect(nextStatus('not_started')).toBe('on_the_way');
    expect(nextStatus('in_progress')).toBe('completed');
    expect(nextStatus('completed')).toBeNull();
  });
});

describe('visibleAssignments', () => {
  const none: Record<string, PendingChange> = {};

  it('orders by start time whatever the input order', () => {
    const ids = visibleAssignments([nextDay, overnight, afternoon, morning], TODAY, none).map((a) => a.id);
    expect(ids).toEqual(['morning', 'afternoon', 'overnight', 'next-day']);
  });

  it('drops finished jobs from earlier days but keeps unfinished ones', () => {
    const done = job('old-done', YESTERDAY, '08:00', YESTERDAY, '09:00', { status: 'completed' });
    const open = job('old-open', YESTERDAY, '10:00', YESTERDAY, '11:00', { status: 'in_progress' });
    const ids = visibleAssignments([done, open, afternoon], TODAY, none).map((a) => a.id);
    expect(ids).toEqual(['old-open', 'afternoon']);
  });

  it('keeps an overnight job that started yesterday and ends today', () => {
    const late = job('late', YESTERDAY, '23:15', TODAY, '00:50', { status: 'completed' });
    expect(visibleAssignments([late], TODAY, none)).toHaveLength(1);
  });

  it('shows a cancelled job only until it is acknowledged', () => {
    const cancelled = { ...afternoon, cancelled: true };
    const pending = { afternoon: { before: afternoon, receivedAt: at(TODAY, '10:00') } };
    expect(visibleAssignments([cancelled], TODAY, pending)).toHaveLength(1);
    expect(visibleAssignments([cancelled], TODAY, none)).toHaveLength(0);
  });

  it('returns an empty list when there is nothing assigned', () => {
    expect(visibleAssignments([], TODAY, none)).toEqual([]);
    expect(groupByDay([])).toEqual([]);
  });
});

describe('groupByDay', () => {
  it('groups by the day a job starts, so an overnight run stays with its evening', () => {
    const groups = groupByDay([morning, afternoon, overnight, nextDay]);
    expect(groups.map((g) => g.day)).toEqual([TODAY, TOMORROW]);
    expect(groups[0].items.map((a) => a.id)).toEqual(['morning', 'afternoon', 'overnight']);
    expect(crossesMidnight(overnight)).toBe(true);
    expect(crossesMidnight(afternoon)).toBe(false);
  });
});

describe('pickNextUp', () => {
  it('picks the earliest unfinished job', () => {
    expect(pickNextUp([nextDay, overnight, afternoon, morning])?.id).toBe('afternoon');
  });

  it('prefers the job the driver is already on', () => {
    const active = { ...overnight, status: 'on_the_way' as const };
    expect(pickNextUp([morning, afternoon, active])?.id).toBe('overnight');
  });

  it('skips cancelled jobs and returns null when everything is done', () => {
    expect(pickNextUp([{ ...afternoon, cancelled: true }, nextDay])?.id).toBe('next-day');
    expect(pickNextUp([morning])).toBeNull();
  });
});

describe('itinerary', () => {
  it('reads a clock that goes backwards as the next day', () => {
    const stops = timedStops(overnight);
    expect(stops.map((s) => s.dayOffset)).toEqual([0, 0, 1, 1]);
    expect(stops[2].ms).toBe(toMs(at(TOMORROW, '00:20')));
  });

  it('marks the next stop from the timetable while in progress', () => {
    const running = { ...overnight, status: 'in_progress' as const };
    const stops = timedStops(running);
    expect(stopStates(running, stops, toMs(at(TODAY, '23:50')))).toEqual([
      'done',
      'done',
      'next',
      'upcoming',
    ]);
    // running behind the timetable: the last stop is still ahead
    expect(stopStates(running, stops, toMs(at(TOMORROW, '02:00')))).toEqual(['done', 'done', 'done', 'next']);
  });

  it('points at the pickup before the trip and marks everything done after', () => {
    const stops = timedStops(overnight);
    const now = toMs(at(TODAY, '22:00'));
    expect(stopStates(overnight, stops, now)).toEqual(['upcoming', 'upcoming', 'upcoming', 'upcoming']);
    expect(stopStates({ ...overnight, status: 'on_the_way' }, stops, now)[0]).toBe('next');
    expect(stopStates({ ...overnight, status: 'completed' }, stops, now)).toEqual([
      'done',
      'done',
      'done',
      'done',
    ]);
  });
});

describe('diffAssignments', () => {
  it('lists only the fields that changed', () => {
    const after: Assignment = {
      ...afternoon,
      start: { time: at(TODAY, '14:55'), place: 'Depot, Bay 7' },
      bus: { plate: 'XYZ-789', seats: 57 },
    };
    expect(diffAssignments(afternoon, after)).toEqual([
      { label: 'Start time', before: '14:30', after: '14:55' },
      { label: 'Pickup', before: 'Depot', after: 'Depot, Bay 7' },
      { label: 'Bus', before: 'ABC-123 · 49 seats', after: 'XYZ-789 · 57 seats' },
    ]);
  });

  it('shows the date when a job moves to another day', () => {
    const after = { ...afternoon, start: { ...afternoon.start, time: at(TOMORROW, '14:30') } };
    expect(diffAssignments(afternoon, after)[0]).toEqual({
      label: 'Start time',
      before: 'THU 03 DEC 14:30',
      after: 'FRI 04 DEC 14:30',
    });
  });

  it('is empty when nothing changed', () => {
    expect(diffAssignments(afternoon, { ...afternoon })).toEqual([]);
  });
});

describe('describeTiming', () => {
  it('counts down to departure and flags a late start', () => {
    expect(describeTiming(afternoon, toMs(at(TODAY, '13:50')))).toEqual({
      text: 'Departs in 40 MIN',
      late: false,
    });
    expect(describeTiming(afternoon, toMs(at(TODAY, '14:42')))).toEqual({ text: '12 MIN late', late: true });
  });

  it('counts down to arrival across midnight while in progress', () => {
    const running = { ...overnight, status: 'in_progress' as const };
    expect(describeTiming(running, toMs(at(TODAY, '23:50')))).toEqual({
      text: 'Arrives in 1 H',
      late: false,
    });
  });

  it('says nothing for finished or cancelled jobs', () => {
    expect(describeTiming(morning, toMs(at(TODAY, '12:00')))).toBeNull();
    expect(describeTiming({ ...afternoon, cancelled: true }, toMs(at(TODAY, '12:00')))).toBeNull();
  });
});
