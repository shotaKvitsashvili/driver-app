import {
  addDays,
  at,
  clock,
  dayKey,
  daysBetween,
  formatDate,
  formatDuration,
  relativeDay,
  shiftClock,
  shiftIso,
  toOperatorIso,
} from '../time';

describe('operator time', () => {
  it('reads day and clock from the ISO string, not the device zone', () => {
    const iso = '2026-12-02T05:20:00+01:00';
    expect(dayKey(iso)).toBe('2026-12-02');
    expect(clock(iso)).toBe('05:20');
  });

  it('converts an instant to the operator offset', () => {
    // 23:30 UTC is already the next day at +01:00
    expect(toOperatorIso(Date.parse('2026-12-02T23:30:00Z'))).toBe('2026-12-03T00:30:00+01:00');
  });

  it('builds an ISO string from a day and a time', () => {
    expect(at('2026-12-02', '05:20')).toBe('2026-12-02T05:20:00+01:00');
  });
});

describe('day arithmetic', () => {
  it('adds days across month and year ends', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });

  it('counts days between two keys', () => {
    expect(daysBetween('2026-12-02', '2026-12-05')).toBe(3);
    expect(daysBetween('2026-12-02', '2026-12-01')).toBe(-1);
  });

  it('names days relative to today', () => {
    expect(relativeDay('2026-12-03', '2026-12-03')).toBe('TODAY');
    expect(relativeDay('2026-12-04', '2026-12-03')).toBe('TOMORROW');
    expect(relativeDay('2026-12-02', '2026-12-03')).toBe('YESTERDAY');
    expect(relativeDay('2026-12-06', '2026-12-03')).toBe('SUNDAY');
  });

  it('formats a date for the board', () => {
    expect(formatDate('2026-12-03')).toBe('THU 03 DEC');
  });
});

describe('shifting', () => {
  it('moves an ISO time past midnight and keeps the offset', () => {
    expect(shiftIso('2026-12-02T23:50:00+01:00', 25)).toBe('2026-12-03T00:15:00+01:00');
  });

  it('wraps a clock time around midnight in both directions', () => {
    expect(shiftClock('23:50', 25)).toBe('00:15');
    expect(shiftClock('00:10', -20)).toBe('23:50');
  });
});

describe('formatDuration', () => {
  it.each([
    [0, '0 MIN'],
    [40, '40 MIN'],
    [120, '2 H'],
    [135, '2 H 15 MIN'],
    [-18, '18 MIN'],
    [1440, '1 D'],
    [1500, '1 D 1 H'],
  ])('%i minutes → %s', (minutes, text) => {
    expect(formatDuration(minutes)).toBe(text);
  });
});
