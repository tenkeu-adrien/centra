'use client';

import { useState } from 'react';
import { Trash2, Check } from 'lucide-react';
import type { Entry } from '@/lib/types';
import { getCategory, extraSummary } from '@/lib/categories';
import { fmtAmount } from '@/lib/format';
import { deleteEntry, useSettings } from '@/lib/store';

export default function EntryRow({ entry }: { entry: Entry }) {
  const { currency } = useSettings();
  const [confirm, setConfirm] = useState(false);
  const cat = getCategory(entry.type, entry.category);
  const positive = entry.type === 'entree';
  const { title: extraTitle, chips } = extraSummary(entry);
  const note = entry.note;

  const onDelete = () => {
    if (confirm) {
      deleteEntry(entry.id);
      return;
    }
    setConfirm(true);
    setTimeout(() => setConfirm(false), 3000);
  };

  return (
    <div className="flex items-center gap-3 rounded-2xl bg-card px-3 py-3">
      <div
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
        style={{ backgroundColor: cat.color + '22' }}
      >
        <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <p className="truncate text-sm font-medium text-ink">{cat.label}</p>
          <span
            className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${
              positive ? 'bg-up/15 text-up' : 'bg-down/15 text-down'
            }`}
          >
            {positive ? 'Entrée' : 'Dépense'}
          </span>
        </div>
        {!extraTitle && !note && chips.length === 0 ? (
          <p className="truncate text-xs text-muted">—</p>
        ) : (
          <>
            {extraTitle && (
              <p className="truncate text-xs font-medium text-ink">{extraTitle}</p>
            )}
            {(chips.length > 0 || note) && (
              <div className="mt-0.5 flex flex-wrap items-center gap-1">
                {chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ backgroundColor: cat.color + '22', color: cat.color }}
                  >
                    {chip}
                  </span>
                ))}
                {note && <span className="truncate text-xs text-muted">{note}</span>}
              </div>
            )}
          </>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <span
          className={`text-sm font-bold tabular-nums ${
            positive ? 'text-up' : 'text-down'
          }`}
        >
          {positive ? '+' : '−'}
          {fmtAmount(entry.amount, currency)}
        </span>
        <button
          onClick={onDelete}
          aria-label="Supprimer"
          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
            confirm
              ? 'bg-down text-bg'
              : 'text-muted hover:bg-line active:bg-line'
          }`}
        >
          {confirm ? <Check className="h-4 w-4" /> : <Trash2 className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
