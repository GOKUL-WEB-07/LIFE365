export const DEFAULT_TIMEZONE = 'Asia/Kolkata';

export function getLocalDateString(date: Date = new Date(), timeZone: string = DEFAULT_TIMEZONE): string {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date); // YYYY-MM-DD
}

export function formatReadableDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatShortDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getGreeting(timeZone: string = DEFAULT_TIMEZONE): string {
  const hourStr = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr);
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function getDayOfYear(dateStr: string): { day: number; total: number; label: string } {
  const [y, m, d] = dateStr.split('-').map(Number);
  const current = new Date(y, (m || 1) - 1, d || 1);
  const start = new Date(y, 0, 1);
  const isLeap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
  const total = isLeap ? 366 : 365;
  const diffMs = current.getTime() - start.getTime();
  const day = Math.floor(diffMs / (1000 * 60 * 60 * 24)) + 1;
  return { day, total, label: `Day ${day}/${total}` };
}

export function getJourneyDay(dateStr: string, startDateStr: string): { day: number; total: number; label: string } {
  if (dateStr < startDateStr) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const [sy, sm, sd] = startDateStr.split('-').map(Number);
    const current = new Date(y, m - 1, d);
    const start = new Date(sy, sm - 1, sd);
    const daysUntil = Math.ceil((start.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
    return { day: 0, total: 365, label: `T-${daysUntil} to Day 1/365` };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const [sy, sm, sd] = startDateStr.split('-').map(Number);
  const current = new Date(y, m - 1, d);
  const start = new Date(sy, sm - 1, sd);
  const day = Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return { day: Math.min(day, 365), total: 365, label: `Day ${day}/365` };
}

export function getDayOfWeekIndex(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1).getDay(); // 0=Sun..6=Sat
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, (m || 1) - 1, d || 1);
  date.setDate(date.getDate() + days);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yy}-${mm}-${dd}`;
}

export function formatTime12h(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr || 0);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function calculateSleepDuration(bedtime: string, wakeTime: string): number {
  const [bh, bm] = bedtime.split(':').map(Number);
  const [wh, wm] = wakeTime.split(':').map(Number);
  let bedMins = bh * 60 + bm;
  let wakeMins = wh * 60 + wm;
  if (wakeMins <= bedMins) {
    wakeMins += 24 * 60;
  }
  return Math.round(((wakeMins - bedMins) / 60) * 10) / 10;
}

export function calculateBMI(weightKg?: number, heightCm?: number): number | null {
  if (!weightKg || !heightCm || heightCm <= 0) return null;
  const hM = heightCm / 100;
  return Math.round((weightKg / (hM * hM)) * 10) / 10;
}

export function generateId(prefix: string = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}
