'use client';

import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { fmtAmount, fmtAmountCompact } from '@/lib/format';

export interface Slice {
  name: string;
  value: number;
  color: string;
}

export default function DonutChart({ data }: { data: Slice[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="flex items-center gap-4">
      <div className="relative h-36 w-36 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={48}
              outerRadius={68}
              paddingAngle={2}
              strokeWidth={0}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: '#1b2535',
                border: '1px solid #26303f',
                borderRadius: 12,
                fontSize: 12,
              }}
              formatter={(value) => [fmtAmount(Number(value), ''), 'Montant']}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[10px] uppercase tracking-wide text-muted">Total</span>
          <span className="text-sm font-bold text-ink">{fmtAmountCompact(total)}</span>
        </div>
      </div>
      <div className="min-w-0 flex-1 space-y-1.5">
        {data.length === 0 && (
          <p className="text-sm text-muted">Aucune donnée sur la période.</p>
        )}
        {data.slice(0, 6).map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-xs">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: d.color }} />
            <span className="flex-1 truncate text-muted">{d.name}</span>
            <span className="font-semibold text-ink tabular-nums">{fmtAmountCompact(d.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
