'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import {
  TrendingUp,
  ChevronRight,
  Sparkles,
  ShoppingCart,
  Target,
  AlertTriangle,
  CalendarRange,
  Package,
} from 'lucide-react';
import { useEntries, useSettings, useProducts } from '@/lib/store';
import { fmtAmount, fmtDate, todayISO } from '@/lib/format';
import { sumByType, lastNDays, monthEntries } from '@/lib/stats';
import { getProductCategory } from '@/lib/categories';
import StatCard from '@/components/StatCard';
import TrendChart from '@/components/TrendChart';
import EntryRow from '@/components/EntryRow';
import EmptyState from '@/components/EmptyState';

function greeting(): string {
  const h = new Date().getHours();
  if (h < 5) return 'Bonne nuit';
  if (h < 12) return 'Bonjour';
  if (h < 18) return 'Bon après-midi';
  return 'Bonsoir';
}

export default function HomePage() {
  const entries = useEntries();
  const products = useProducts();
  const { businessName, currency, dailyGoal } = useSettings();
  const today = todayISO();

  const {
    todayIn,
    todayOut,
    balance,
    totalIn,
    totalOut,
    last7,
    recent,
    monthIn,
    monthOut,
    monthNet,
  } = useMemo(() => {
    const todayIn = sumByType(entries, 'entree', today);
    const todayOut = sumByType(entries, 'depense', today);
    const totalIn = sumByType(entries, 'entree');
    const totalOut = sumByType(entries, 'depense');
    const month = monthEntries(entries);
    return {
      todayIn,
      todayOut,
      balance: totalIn - totalOut,
      totalIn,
      totalOut,
      last7: lastNDays(entries, 7),
      recent: [...entries].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6),
      monthIn: sumByType(month, 'entree'),
      monthOut: sumByType(month, 'depense'),
      monthNet: sumByType(month, 'entree') - sumByType(month, 'depense'),
    };
  }, [entries, today]);

  const lowStock = useMemo(
    () =>
      products
        .filter((p) => p.alertAt > 0 && p.qty <= p.alertAt)
        .sort((a, b) => a.qty - b.qty)
        .slice(0, 4),
    [products],
  );

  const goalPct = dailyGoal > 0 ? Math.min(100, Math.round((todayIn / dailyGoal) * 100)) : 0;
  const goalDone = dailyGoal > 0 && todayIn >= dailyGoal;

  return (
    <div className="pb-8">
      <header className="px-5 pt-safe">
        <div className="flex items-center justify-between py-4">
          <div>
            <p className="text-sm text-muted">{greeting()} 👋</p>
            <h1 className="text-lg font-bold text-ink">{businessName}</h1>
            <p className="text-xs capitalize text-muted">{fmtDate(today)}</p>
          </div>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/15 text-brand">
            <TrendingUp className="h-5 w-5" />
          </span>
        </div>
      </header>

      <div className="space-y-4 px-5">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand2 via-brand to-teal-500 p-5 text-bg shadow-xl shadow-brand/20">
          <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
          <div className="absolute -bottom-10 -right-2 h-24 w-24 rounded-full bg-white/10" />
          <div className="relative">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-bg/70">
              <Sparkles className="h-3.5 w-3.5" /> Bilan global
            </p>
            <p className="mt-2 text-4xl font-black tabular-nums">
              {balance < 0 ? '−' : '+'}
              {fmtAmount(Math.abs(balance), currency)}
            </p>
            <p className="mt-1 text-xs font-medium text-bg/70">
              {fmtAmount(totalIn, currency)} entré · {fmtAmount(totalOut, currency)} dépensé
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <StatCard
            label="Entrées du jour"
            value={fmtAmount(todayIn, currency)}
            icon="up"
            sub={todayIn > 0 ? '👍 Belle journée' : 'Aucune entrée'}
          />
          <StatCard
            label="Dépenses du jour"
            value={fmtAmount(todayOut, currency)}
            icon="down"
            sub={todayOut > 0 ? 'A surveiller' : 'Aucune dépense'}
          />
        </div>

        {dailyGoal > 0 && (
          <div className="rounded-2xl border border-line bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <Target className="h-4 w-4 text-brand" /> Objectif du jour
              </p>
              <p className="text-xs font-bold text-muted">
                {fmtAmount(todayIn, currency)} / {fmtAmount(dailyGoal, currency)}
              </p>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-card2">
              <div
                className={`h-full rounded-full transition-all ${
                  goalDone ? 'bg-up' : 'bg-brand'
                }`}
                style={{ width: `${Math.max(4, goalPct)}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs text-muted">
              {goalDone
                ? '🎉 Objectif atteint, bravo !'
                : `Encore ${fmtAmount(Math.max(0, dailyGoal - todayIn), currency)} pour l'atteindre`}
            </p>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <CalendarRange className="h-4 w-4 text-brand2" /> Bilan du mois
            </p>
            <Link href="/stats" className="text-xs font-medium text-brand">
              Détails
            </Link>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">Entrées</p>
              <p className="mt-0.5 text-sm font-bold text-up tabular-nums">
                {fmtAmount(monthIn, currency)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">Dépenses</p>
              <p className="mt-0.5 text-sm font-bold text-down tabular-nums">
                {fmtAmount(monthOut, currency)}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted">Net</p>
              <p className="mt-0.5 text-sm font-bold text-brand tabular-nums">
                {monthNet < 0 ? '−' : '+'}
                {fmtAmount(Math.abs(monthNet), currency)}
              </p>
            </div>
          </div>
        </div>

        {lowStock.length > 0 && (
          <div className="rounded-2xl border border-warn/40 bg-card p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-warn">
                <AlertTriangle className="h-4 w-4" /> Stock faible
              </p>
              <Link href="/stock" className="flex items-center gap-0.5 text-xs font-medium text-brand">
                Voir <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="space-y-1.5">
              {lowStock.map((p) => {
                const cat = getProductCategory(p.category);
                return (
                  <div key={p.id} className="flex items-center gap-2 text-xs">
                    <cat.icon className="h-3.5 w-3.5" style={{ color: cat.color }} />
                    <span className="flex-1 truncate text-ink">{p.name}</span>
                    <span className="font-bold text-warn tabular-nums">
                      {p.qty} restant{p.qty > 1 ? 's' : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-line bg-card p-4">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Activité – 7 derniers jours</p>
            <Link
              href="/stats"
              className="flex items-center gap-0.5 text-xs font-medium text-brand"
            >
              Détails <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <TrendChart data={last7} />
        </div>

        <div className="rounded-2xl border border-line bg-card p-4">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-sm font-semibold text-ink">Dernières opérations</p>
            <Link href="/stats" className="text-xs font-medium text-brand">
              Tout voir
            </Link>
          </div>
          {recent.length === 0 ? (
            <EmptyState
              icon={ShoppingCart}
              title="Rien pour l'instant"
              text="Ajoutez votre première entrée ou dépense avec le bouton + de l'onglet Opérations."
            />
          ) : (
            <div className="space-y-2">
              {recent.map((e) => (
                <EntryRow key={e.id} entry={e} />
              ))}
            </div>
          )}
        </div>

        {products.length === 0 && (
          <div className="flex items-center justify-between rounded-2xl border border-dashed border-line px-4 py-3">
            <p className="flex items-center gap-2 text-xs text-muted">
              <Package className="h-4 w-4" /> Aucun produit en stock pour le moment.
            </p>
            <Link href="/stock" className="text-xs font-bold text-brand">
              Ouvrir le stock
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
