/**
 * Time helpers.
 *
 * Decision: the app shows the operator's wall-clock time, not the phone's.
 * A 05:20 pickup is 05:20 at the depot wherever the device thinks it is, so we
 * read the day and the clock straight from the ISO string and only use epoch
 * milliseconds for ordering and countdowns.
 *
 * Simplification: one fixed offset (CET, as in the sample data). A real build
 * would take an IANA zone from the backend to handle daylight saving.
 */
export const OPERATOR_OFFSET = '+01:00';
const OFFSET_MINUTES = 60;
const MINUTE = 60_000;
const DAY = 86_400_000;

const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const pad = (n: number) => String(n).padStart(2, '0');

/** Epoch ms → ISO string in the operator's offset. */
export function toOperatorIso(ms: number): string {
  return new Date(ms + OFFSET_MINUTES * MINUTE).toISOString().slice(0, 19) + OPERATOR_OFFSET;
}

export const toMs = (iso: string) => Date.parse(iso);
/** "2026-12-02" */
export const dayKey = (iso: string) => iso.slice(0, 10);
/** "05:20" */
export const clock = (iso: string) => iso.slice(11, 16);

export const at = (day: string, time: string) => `${day}T${time}:00${OPERATOR_OFFSET}`;

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);
}

export function shiftIso(iso: string, minutes: number): string {
  return toOperatorIso(toMs(iso) + minutes * MINUTE);
}

/** Shifts "HH:mm", wrapping around midnight. */
export function shiftClock(time: string, minutes: number): string {
  const [h, m] = time.split(':').map(Number);
  const total = (((h * 60 + m + minutes) % 1440) + 1440) % 1440;
  return `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
}

/** "THU 03 DEC" */
export function formatDate(day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  return `${WEEKDAYS[d.getUTCDay()]} ${pad(d.getUTCDate())} ${MONTHS[d.getUTCMonth()]}`;
}

/** "TODAY", "TOMORROW", "YESTERDAY", otherwise the weekday. */
export function relativeDay(day: string, today: string): string {
  const diff = daysBetween(today, day);
  if (diff === 0) return 'TODAY';
  if (diff === 1) return 'TOMORROW';
  if (diff === -1) return 'YESTERDAY';
  const names = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  return names[new Date(`${day}T00:00:00Z`).getUTCDay()];
}

export function minutesUntil(iso: string, nowMs: number): number {
  return Math.round((toMs(iso) - nowMs) / MINUTE);
}

/** 135 → "2 H 15 MIN", 40 → "40 MIN", 1500 → "1 D 1 H" */
export function formatDuration(minutes: number): string {
  const m = Math.abs(minutes);
  if (m < 60) return `${m} MIN`;
  if (m < 1440) return m % 60 === 0 ? `${m / 60} H` : `${Math.floor(m / 60)} H ${m % 60} MIN`;
  const hours = Math.floor((m % 1440) / 60);
  return hours === 0 ? `${Math.floor(m / 1440)} D` : `${Math.floor(m / 1440)} D ${hours} H`;
}
