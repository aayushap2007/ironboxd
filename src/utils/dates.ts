export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function offsetDateISO(daysDelta: number): string {
  const dt = new Date();
  dt.setHours(12, 0, 0, 0);
  dt.setDate(dt.getDate() + daysDelta);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}

export function formatMonthYear(iso: string): string {
  const dt = parseISODate(iso);
  return dt.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }).toUpperCase();
}

export function formatLongDate(iso: string): string {
  const dt = parseISODate(iso);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortMonthDay(iso: string): { month: string; day: string; weekday: string } {
  const dt = parseISODate(iso);
  return {
    month: dt.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    day: String(dt.getDate()).padStart(2, '0'),
    weekday: dt.toLocaleDateString('en-US', { weekday: 'short' }),
  };
}

export function daysBetweenISO(olderISO: string, newerISO: string): number {
  const a = parseISODate(olderISO).getTime();
  const b = parseISODate(newerISO).getTime();
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function computeStreaks(dates: string[]): { current: number; longest: number } {
  if (!dates.length) return { current: 0, longest: 0 };
  const unique = Array.from(new Set(dates)).sort();
  let longest = 1;
  let run = 1;

  for (let i = 1; i < unique.length; i++) {
    const diff = daysBetweenISO(unique[i - 1], unique[i]);
    if (diff === 1) {
      run += 1;
      longest = Math.max(longest, run);
    } else if (diff > 1) {
      run = 1;
    }
  }

  const today = getTodayISO();
  const latest = unique[unique.length - 1];
  const gapToToday = daysBetweenISO(latest, today);
  let current = 0;
  if (gapToToday <= 1) {
    current = 1;
    for (let i = unique.length - 2; i >= 0; i--) {
      if (daysBetweenISO(unique[i], unique[i + 1]) === 1) {
        current += 1;
      } else {
        break;
      }
    }
  }

  return { current, longest };
}

export function buildCalendarDays(year: number, monthIndex: number): Array<{ iso: string; day: number; inMonth: boolean }> {
  const firstDay = new Date(year, monthIndex, 1, 12, 0, 0);
  const startWeekday = firstDay.getDay(); // 0 = Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const result: Array<{ iso: string; day: number; inMonth: boolean }> = [];

  for (let i = startWeekday - 1; i >= 0; i--) {
    const dt = new Date(year, monthIndex, -i, 12, 0, 0);
    result.push({
      iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`,
      day: dt.getDate(),
      inMonth: false,
    });
  }

  for (let d = 1; d <= daysInMonth; d++) {
    result.push({
      iso: `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      day: d,
      inMonth: true,
    });
  }

  while (result.length % 7 !== 0) {
    const nextIdx = result.length - startWeekday - daysInMonth + 1;
    const dt = new Date(year, monthIndex + 1, nextIdx, 12, 0, 0);
    result.push({
      iso: `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`,
      day: dt.getDate(),
      inMonth: false,
    });
  }

  return result;
}
