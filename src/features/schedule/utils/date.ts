import type { DayEntry } from "../../schedule/types";

const WEEKDAY_LABELS = ["Zondag", "Maandag", "Dinsdag", "Woensdag", "Donderdag", "Vrijdag", "Zaterdag"] as const;

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function parseIsoLocal(iso: string): Date {
  // Safe parse YYYY-MM-DD as local date (avoids timezone UTC shifting)
  const [y, m, d] = iso.split('-').map((s) => parseInt(s, 10));
  return new Date(y, m - 1, d);
}

export function addMonths(date: Date, months: number): Date {
  const copy = new Date(date);
  copy.setMonth(copy.getMonth() + months);
  return copy;
}

export function isWorkday(date: Date): boolean {
  const day = date.getDay();
  return day !== 0 && day !== 6; // Mon-Fri
}

export function generateTwoMonthSchedule(startIso: string): DayEntry[] {
  const start = parseIsoLocal(startIso);
  const end = addMonths(start, 2);
  const result: DayEntry[] = [];

  const cursor = new Date(start);
  while (cursor <= end) {
    const id = toIsoDate(cursor);
    const weekdayIdx = cursor.getDay();
    result.push({
      id,
      date: id,
      weekdayLabel: WEEKDAY_LABELS[weekdayIdx],
      isWorkday: isWorkday(cursor),
      trainings: [],
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

function getMondayStart(d: Date): Date {
  const date = new Date(d);
  const day = (date.getDay() + 6) % 7; // 0 = Monday
  date.setDate(date.getDate() - day);
  date.setHours(0, 0, 0, 0);
  return date;
}

function getSundayEnd(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay(); // 0 Sun..6 Sat
  const delta = 7 - day - 1; // days to Sunday
  date.setDate(date.getDate() + delta);
  date.setHours(23, 59, 59, 999);
  return date;
}

export function generateTwoMonthCalendarSpan(startIso: string): DayEntry[] {
  const start = parseIsoLocal(startIso);
  // Exactly 9 weeks (63 days), starting from Monday of the selected date's week
  const gridStart = getMondayStart(start);

  const result: DayEntry[] = [];
  const cursor = new Date(gridStart);
  for (let i = 0; i < 63; i++) {
    const id = toIsoDate(cursor);
    const weekdayIdx = cursor.getDay();
    result.push({
      id,
      date: id,
      weekdayLabel: WEEKDAY_LABELS[weekdayIdx],
      isWorkday: isWorkday(cursor),
      trainings: [],
    });
    cursor.setDate(cursor.getDate() + 1);
  }
  return result;
}

