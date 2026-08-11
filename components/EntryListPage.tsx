'use client';

import { useEffect, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, TrendingUp, TrendingDown } from 'lucide-react';
import type { EntryType } from '@/lib/types';
import { useEntries, useSettings } from '@/lib/store';
import { sumByType, groupByDate } from '@/lib/stats';
import { fmtAmount, fmtDateShort } from '@/lib/format';
import PageHeader from './PageHeader';
import EntryRow from './EntryRow';
import EntryForm from './EntryForm';
import FAB, { type FABOption } from './FAB';
import EmptyState from './EmptyState';

export default function EntryListPage({ type }: { type: EntryType }) {
  const entries = useEntries();
  const { currency } = useSettings();
  const [openType, setOpenType] = useState<EntryType | null>(null);

  const fabOptions: FABOption[] = [
    { key: 'entree', label: 'Ajouter une entrée', icon: ArrowDownToLine, color: 'bg-up' },
    { key: 'depense', label: 'Ajouter une dépense', icon: ArrowUpFromLine, color: 'bg-down' },
  ];

  const isEntree = type === 'entree';
  const list = entries
    .filter((e) => e.type === type)
    .sort((a, b) => b.createdAt - a.createdAt);
  const total = sumByType(entries, type);
  const groups = groupByDate(list);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.search.includes('action=add')) {
      setOpenType(type);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [type]);

  return (
    <div className="pb-10">
      <PageHeader
        title={isEntree ? 'Entrées' : 'Dépenses'}
        subtitle={`${groups.length} jour${groups.length > 1 ? 's' : ''} enregistré${
          groups.length > 1 ? 's' : ''
        }`}
        icon={isEntree ? ArrowDownToLine : ArrowUpFromLine}
        right={
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wide text-muted">Total</p>
            <p
              className={`text-base font-bold tabular-nums ${
                isEntree ? 'text-up' : 'text-down'
              }`}
            >
              {isEntree ? '+' : '−'}
              {fmtAmount(total, currency)}
            </p>
          </div>
        }
      />

      <div className="space-y-5 px-5 pt-4">
        {groups.length === 0 ? (
          <EmptyState
            icon={isEntree ? TrendingUp : TrendingDown}
            title={isEntree ? 'Aucune entrée enregistrée' : 'Aucune dépense enregistrée'}
            text={`Appuyez sur le bouton + pour ajouter votre première ${
              isEntree ? 'entrée' : 'dépense'
            }.`}
          />
        ) : (
          groups.map((g) => (
            <section key={g.date}>
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="text-xs font-semibold text-muted">{fmtDateShort(g.date)}</p>
                <p
                  className={`text-xs font-bold tabular-nums ${
                    isEntree ? 'text-up' : 'text-down'
                  }`}
                >
                  {fmtAmount(sumByType(g.entries, type), currency)}
                </p>
              </div>
              <div className="space-y-2">
                {g.entries.map((e) => (
                  <EntryRow key={e.id} entry={e} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      <FAB options={fabOptions} onSelect={(key) => setOpenType(key as EntryType)} />
      <EntryForm type="entree" open={openType === 'entree'} onClose={() => setOpenType(null)} />
      <EntryForm type="depense" open={openType === 'depense'} onClose={() => setOpenType(null)} />
    </div>
  );
}
