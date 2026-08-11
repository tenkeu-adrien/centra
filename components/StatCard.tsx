'use client';

import { ArrowDownToLine, ArrowUpFromLine, Wallet, TrendingUp } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  icon?: 'up' | 'down' | 'wallet' | 'trend';
}

const icons = {
  up: <ArrowDownToLine className="h-4 w-4" />,
  down: <ArrowUpFromLine className="h-4 w-4" />,
  wallet: <Wallet className="h-4 w-4" />,
  trend: <TrendingUp className="h-4 w-4" />,
};

const styles = {
  up: { chip: 'bg-up/15 text-up', value: 'text-up' },
  down: { chip: 'bg-down/15 text-down', value: 'text-down' },
  wallet: { chip: 'bg-brand/15 text-brand', value: 'text-brand' },
  trend: { chip: 'bg-brand2/15 text-brand2', value: 'text-brand2' },
};

export default function StatCard({ label, value, sub, icon = 'wallet' }: StatCardProps) {
  const s = styles[icon];
  return (
    <div className="rounded-2xl border border-line bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted">{label}</p>
        <span className={`flex h-7 w-7 items-center justify-center rounded-lg ${s.chip}`}>
          {icons[icon]}
        </span>
      </div>
      <p className={`mt-2 text-xl font-bold tabular-nums ${s.value}`}>{value}</p>
      {sub && <p className="mt-1 text-[11px] text-muted">{sub}</p>}
    </div>
  );
}
