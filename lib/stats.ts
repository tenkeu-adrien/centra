import type { Entry } from './types';
import { toISO } from './format';

export interface DayPoint {
  date: string;
  label: string;
  entree: number;
  depense: number;
}

export function sumByType(entries: Entry[], type: Entry['type'], date?: string): number {
  return entries
    .filter((e) => e.type === type && (!date || e.date === date))
    .reduce((s, e) => s + e.amount, 0);
}

export function lastNDays(entries: Entry[], n: number): DayPoint[] {
  const days: DayPoint[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    days.push({
      date: toISO(d),
      label: i === 0 ? 'Ajd' : d.toLocaleDateString('fr-FR', { weekday: 'narrow' }),
      entree: 0,
      depense: 0,
    });
  }
  for (const e of entries) {
    const day = days.find((d) => d.date === e.date);
    if (day) day[e.type] += e.amount;
  }
  return days;
}

export function entriesSince(entries: Entry[], start: Date): Entry[] {
  const startISO = toISO(start);
  return entries.filter((e) => e.date >= startISO);
}

export function monthEntries(entries: Entry[]): Entry[] {
  const now = new Date();
  return entriesSince(entries, new Date(now.getFullYear(), now.getMonth(), 1));
}

export function groupByDate(entries: Entry[]): { date: string; entries: Entry[] }[] {
  const map = new Map<string, Entry[]>();
  for (const e of entries) {
    const arr = map.get(e.date) ?? [];
    arr.push(e);
    map.set(e.date, arr);
  }
  return Array.from(map.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, list]) => ({ date, entries: list }));
}
