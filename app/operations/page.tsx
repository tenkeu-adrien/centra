'use client';

import { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpFromLine,
  ArrowLeftRight,
  TrendingUp,
} from 'lucide-react';
import type { EntryType } from '@/lib/types';
import { useEntries, useSettings } from '@/lib/store';
import { sumByType, groupByDate } from '@/lib/stats';
import { fmtAmount, fmtDateShort } from '@/lib/format';
import PageHeader from '@/components/PageHeader';
import EntryRow from '@/components/EntryRow';
import EntryForm from '@/components/EntryForm';
import FAB, { type FABOption } from '@/components/FAB';
import EmptyState from '@/components/EmptyState';

export default function OperationsPage() {
  const entries = useEntries();
  const { currency } = useSettings();
  const [openType, setOpenType] = useState<EntryType | null>(null);

  const fabOptions: FABOption[] = [
    { key: 'entree', label: 'Ajouter une entrée', icon: ArrowDownToLine, color: 'bg-up' },
    { key: 'depense', label: 'Ajouter une dépense', icon: ArrowUpFromLine, color: 'bg-down' },
  ];

  const list = [...entries].sort((a, b) => b.createdAt - a.createdAt);
  const totalIn = sumByType(entries, 'entree');
  const totalOut = sumByType(entries, 'depense');
  const net = totalIn - totalOut;
  const groups = groupByDate(list);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const search = window.location.search;
    if (search.includes('action=add-depense')) setOpenType('depense');
    else if (search.includes('action=add')) setOpenType('entree');
    if (search.includes('action=add')) {
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  return (
    <div className="pb-10">
      <PageHeader
        title="Opérations"
        subtitle={`${groups.length} jour${groups.length > 1 ? 's' : ''} enregistré${
          groups.length > 1 ? 's' : ''
        }`}
        icon={ArrowLeftRight}
        right={
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wide text-muted">Bilan</p>
            <p
              className={`text-base font-bold tabular-nums ${net < 0 ? 'text-down' : 'text-up'}`}
            >
              {net < 0 ? '−' : '+'}
              {fmtAmount(Math.abs(net), currency)}
            </p>
          </div>
        }
      />

      <div className="space-y-5 px-5 pt-4">
        {groups.length === 0 ? (
          <EmptyState
            icon={TrendingUp}
            title="Aucune opération"
            text="Appuyez sur le bouton + pour ajouter votre première entrée ou dépense."
          />
        ) : (
          groups.map((g) => {
            const dayNet = sumByType(g.entries, 'entree') - sumByType(g.entries, 'depense');
            return (
              <section key={g.date}>
                <div className="mb-2 flex items-center justify-between px-1">
                  <p className="text-xs font-semibold text-muted">{fmtDateShort(g.date)}</p>
                  <p
                    className={`text-xs font-bold tabular-nums ${
                      dayNet < 0 ? 'text-down' : 'text-up'
                    }`}
                  >
                    {dayNet < 0 ? '−' : '+'}
                    {fmtAmount(Math.abs(dayNet), currency)}
                  </p>
                </div>
                <div className="space-y-2">
                  {g.entries.map((e) => (
                    <EntryRow key={e.id} entry={e} />
                  ))}
                </div>
              </section>
            );
          })
        )}
      </div>

      <FAB options={fabOptions} onSelect={(key) => setOpenType(key as EntryType)} />
      <EntryForm type="entree" open={openType === 'entree'} onClose={() => setOpenType(null)} />
      <EntryForm type="depense" open={openType === 'depense'} onClose={() => setOpenType(null)} />
    </div>
  );
}
