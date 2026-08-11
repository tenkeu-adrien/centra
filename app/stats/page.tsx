'use client';

import { useMemo, useState } from 'react';
import { BarChart3, Trophy, CalendarRange } from 'lucide-react';
import { useEntries, useSettings } from '@/lib/store';
import { fmtAmount, fmtDateShort, todayISO } from '@/lib/format';
import { sumByType, lastNDays, entriesSince, monthEntries } from '@/lib/stats';
import { CATEGORIES } from '@/lib/categories';
import type { Entry, EntryType } from '@/lib/types';
import PageHeader from '@/components/PageHeader';
import StatCard from '@/components/StatCard';
import TrendChart from '@/components/TrendChart';
import DonutChart from '@/components/DonutChart';
import type { Slice } from '@/components/DonutChart';

type Period = '7' | '30' | 'month';

const periods: { id: Period; label: string }[] = [
  { id: '7', label: '7 jours' },
  { id: '30', label: '30 jours' },
  { id: 'month', label: 'Ce mois' },
];

export default function StatsPage() {
  const entries = useEntries();
  const { currency } = useSettings();
  const [period, setPeriod] = useState<Period>('7');
  const [type, setType] = useState<EntryType>('entree');

  const { scoped, inTotal, outTotal, net } = useMemo(() => {
    let scoped: Entry[];
    if (period === 'month') {
      scoped = monthEntries(entries);
    } else {
      const start = new Date();
      start.setDate(start.getDate() - (Number(period) - 1));
      scoped = entriesSince(entries, start);
    }
    return {
      scoped,
      inTotal: sumByType(scoped, 'entree'),
      outTotal: sumByType(scoped, 'depense'),
      net: sumByType(scoped, 'entree') - sumByType(scoped, 'depense'),
    };
  }, [entries, period]);

  const chartData = useMemo(() => {
    if (period === '7') return lastNDays(entries, 7);
    if (period === '30') return lastNDays(entries, 30);
    const now = new Date();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    return lastNDays(entries, daysInMonth);
  }, [entries, period]);

  const slices: Slice[] = useMemo(() => {
    const byCat = new Map<string, number>();
    for (const e of scoped) {
      if (e.type !== type) continue;
      byCat.set(e.category, (byCat.get(e.category) ?? 0) + e.amount);
    }
    return Array.from(byCat.entries())
      .map(([id, value]) => {
        const c = CATEGORIES[type].find((x) => x.id === id);
        return {
          name: c?.label ?? id,
          value,
          color: c?.color ?? '#94a3b8',
        };
      })
      .sort((a, b) => b.value - a.value);
  }, [scoped, type]);

  const bestDay = useMemo(() => {
    let best: { date: string; amount: number } | null = null;
    for (const d of chartData) {
      if (d.entree > 0 && (!best || d.entree > best.amount)) best = { date: d.date, amount: d.entree };
    }
    return best;
  }, [chartData]);

  const activeDays = chartData.filter((d) => d.entree > 0 || d.depense > 0).length;
  const avgNet = activeDays > 0 ? net / activeDays : 0;

  return (
    <div className="pb-10">
      <PageHeader
        title="Statistiques"
        subtitle="Analyse de votre activité"
        icon={BarChart3}
      />

      <div className="px-5 pt-4">
        <div className="mb-4 grid grid-cols-3 gap-1 rounded-2xl bg-card p-1">
          {periods.map((p) => (
            <button
              key={p.id}
              onClick={() => setPeriod(p.id)}
              className={`rounded-xl py-2 text-xs font-semibold transition-colors ${
                period === p.id ? 'bg-brand text-bg' : 'text-muted'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <StatCard label="Entrées" value={fmtAmount(inTotal, currency)} icon="up" />
          <StatCard label="Dépenses" value={fmtAmount(outTotal, currency)} icon="down" />
          <StatCard label="Net" value={fmtAmount(net, currency)} icon="wallet" />
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4">
          <p className="mb-2 text-sm font-semibold text-ink">Évolution</p>
          <TrendChart data={chartData} />
        </div>

        <div className="mt-4 rounded-2xl border border-line bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Répartition</p>
            <div className="flex gap-1 rounded-xl bg-card2 p-1">
              <button
                onClick={() => setType('entree')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  type === 'entree' ? 'bg-brand text-bg' : 'text-muted'
                }`}
              >
                Entrées
              </button>
              <button
                onClick={() => setType('depense')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  type === 'depense' ? 'bg-down text-bg' : 'text-muted'
                }`}
              >
                Dépenses
              </button>
            </div>
          </div>
          <DonutChart data={slices} />
        </div>

        <div className="mt-4 space-y-2">
          {bestDay && (
            <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-warn/15 text-warn">
                <Trophy className="h-4 w-4" />
              </span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-ink">Meilleur jour d'entrées</p>
                <p className="text-xs text-muted">{fmtDateShort(bestDay.date)}</p>
              </div>
              <p className="text-sm font-bold text-up tabular-nums">
                {fmtAmount(bestDay.amount, currency)}
              </p>
            </div>
          )}
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-card p-4">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <CalendarRange className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-sm font-semibold text-ink">Moyenne par jour actif</p>
              <p className="text-xs text-muted">{activeDays} jour(s) avec activité</p>
            </div>
            <p className="text-sm font-bold text-brand tabular-nums">
              {fmtAmount(avgNet, currency)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
