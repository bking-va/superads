/**
 * Date utilities — mirrors client/src/utils/index.ts getDateRangeFromPreset
 * so the server resolves the same preset strings to { start, end }.
 */

export function getDateRangeFromPreset(preset: string): { start: string; end: string } {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const end = toISODate(today);

  const sub = (days: number): string => {
    const d = new Date(today);
    d.setDate(d.getDate() - days);
    return toISODate(d);
  };

  const startOfWeek = (): string => {
    const d = new Date(today);
    d.setDate(d.getDate() - d.getDay());
    return toISODate(d);
  };

  const startOfMonth = (): string =>
    toISODate(new Date(today.getFullYear(), today.getMonth(), 1));

  switch (preset) {
    case 'this_week':    return { start: startOfWeek(), end };
    case 'this_month':   return { start: startOfMonth(), end };
    case 'previous_week': {
      const d = new Date(today);
      d.setDate(d.getDate() - d.getDay() - 7);
      const e = new Date(d);
      e.setDate(e.getDate() + 6);
      return { start: toISODate(d), end: toISODate(e) };
    }
    case 'previous_month': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const endD  = new Date(today.getFullYear(), today.getMonth(), 0);
      return { start: toISODate(start), end: toISODate(endD) };
    }
    case 'last_7_days':  return { start: sub(6),  end };
    case 'last_14_days': return { start: sub(13), end };
    case 'last_30_days': return { start: sub(29), end };
    case 'last_90_days': return { start: sub(89), end };
    default:             return { start: sub(29), end };
  }
}

export function resolveDateRange(range: { preset?: string; start: string; end: string }): { start: string; end: string } {
  if (range.preset) return getDateRangeFromPreset(range.preset);
  return { start: range.start, end: range.end };
}

/** Returns yesterday in YYYY-MM-DD (server timezone) */
export function yesterday(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toISODate(d);
}

export function toISODate(d: Date): string {
  return d.toISOString().split('T')[0];
}

/** Subtract N days from a date string, returning a new date string */
export function subtractDays(dateStr: string, days: number): string {
  const d = new Date(dateStr);
  d.setDate(d.getDate() - days);
  return toISODate(d);
}

/** Number of calendar days between two date strings (inclusive) */
export function daysBetween(start: string, end: string): number {
  const ms = new Date(end).getTime() - new Date(start).getTime();
  return Math.ceil(ms / 86_400_000) + 1;
}
