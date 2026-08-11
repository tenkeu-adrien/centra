'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { fmtAmountCompact, fmtAmount } from '@/lib/format';

interface Point {
  label: string;
  entree: number;
  depense: number;
}

export default function TrendChart({ data }: { data: Point[] }) {
  return (
    <div className="h-52 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={2} margin={{ top: 8, right: 0, left: -16, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#26303f" vertical={false} />
          <XAxis
            dataKey="label"
            tick={{ fill: '#8b97a9', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: '#8b97a9', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(v: number) => fmtAmountCompact(v)}
          />
          <Tooltip
            cursor={{ fill: '#ffffff0d' }}
            contentStyle={{
              background: '#1b2535',
              border: '1px solid #26303f',
              borderRadius: 12,
              fontSize: 12,
            }}
            formatter={(value, name) => [fmtAmount(Number(value), ''), String(name)]}
            labelStyle={{ color: '#e7ecf3', fontWeight: 600 }}
          />
          <Legend wrapperStyle={{ fontSize: 12, paddingTop: 4 }} />
          <Bar dataKey="entree" name="Entrées" fill="#34d399" radius={[4, 4, 0, 0]} />
          <Bar dataKey="depense" name="Dépenses" fill="#fb7185" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
