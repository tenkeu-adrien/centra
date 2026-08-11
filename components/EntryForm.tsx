'use client';

import { useState } from 'react';
import type { EntryType } from '@/lib/types';
import { CATEGORIES } from '@/lib/categories';
import type { Category } from '@/lib/categories';
import { todayISO } from '@/lib/format';
import { addEntry, useClients, useSettings } from '@/lib/store';
import Sheet from './Sheet';

interface EntryFormProps {
  type: EntryType;
  open: boolean;
  onClose: () => void;
}

export default function EntryForm({ type, open, onClose }: EntryFormProps) {
  const { currency } = useSettings();
  const clients = useClients();
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES[type][0].id);
  const [extra, setExtra] = useState<Record<string, string>>({});
  const [note, setNote] = useState('');
  const [date, setDate] = useState(todayISO());
  const [error, setError] = useState(false);

  const activeCategory: Category | undefined = CATEGORIES[type].find(
    (c) => c.id === category,
  );

  const reset = () => {
    setAmount('');
    setCategory(CATEGORIES[type][0].id);
    setExtra({});
    setNote('');
    setDate(todayISO());
    setError(false);
  };

  const selectCategory = (id: string) => {
    setCategory(id);
    setExtra({});
    setError(false);
  };

  const setExtraValue = (key: string, value: string) => {
    setExtra((prev) => ({ ...prev, [key]: value }));
  };

  const close = () => {
    reset();
    onClose();
  };

  const submit = () => {
    const n = parseFloat(amount.replace(',', '.'));
    if (!n || n <= 0 || !date) {
      setError(true);
      return;
    }
    addEntry({
      type,
      amount: Math.round(n * 100) / 100,
      category,
      note: note.trim(),
      date,
      extra: Object.keys(extra).length > 0 ? extra : undefined,
    });
    close();
  };

  return (
    <Sheet open={open} onClose={close} title={type === 'entree' ? 'Ajouter une entrée' : 'Ajouter une dépense'}>
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted">Montant</label>
          <div className="relative">
            <input
              autoFocus
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              placeholder="0"
              value={amount}
              onChange={(e) => {
                setAmount(e.target.value);
                setError(false);
              }}
              className={`w-full rounded-2xl border bg-card px-4 py-3 text-2xl font-bold text-ink outline-none transition-colors ${
                error ? 'border-down' : 'border-line focus:border-brand'
              }`}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-muted">
              {currency}
            </span>
          </div>
          {error && (
            <p className="mt-1.5 text-xs font-medium text-down">Montant invalide.</p>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted">Catégorie</label>
          <div className="grid grid-cols-3 gap-2">
            {CATEGORIES[type].map((c) => (
              <button
                key={c.id}
                onClick={() => selectCategory(c.id)}
                className={`flex flex-col items-center gap-1.5 rounded-2xl border px-2 py-2.5 text-xs font-medium transition-colors ${
                  category === c.id
                    ? 'border-brand bg-brand/10 text-ink'
                    : 'border-line bg-card text-muted'
                }`}
              >
                <c.icon className="h-5 w-5" style={{ color: c.color }} />
                <span className="text-center leading-tight">{c.label}</span>
              </button>
            ))}
          </div>
        </div>

        {category === 'dev_web' && (
          <div className="space-y-2 rounded-2xl border border-brand/30 bg-brand/5 p-3">
            <p className="text-sm font-semibold text-ink">Client</p>
            {clients.length === 0 ? (
              <p className="text-xs text-muted">
                Aucun client enregistré. Ajoutez-les dans l'onglet Réglages.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {clients.map((c) => (
                  <button
                    key={c.id}
                    onClick={() =>
                      setExtraValue('client', extra.client === c.name ? '' : c.name)
                    }
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors ${
                      extra.client === c.name
                        ? 'border-brand bg-brand/15 text-brand'
                        : 'border-line bg-card text-muted'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            )}
            {clients.length > 0 && (
              <input
                type="text"
                value={extra.client ?? ''}
                onChange={(e) => setExtraValue('client', e.target.value)}
                placeholder="Ou saisir un autre nom…"
                className="w-full rounded-2xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted/60 focus:border-brand"
              />
            )}
          </div>
        )}

        {activeCategory?.extraFields && activeCategory.extraFields.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-brand/30 bg-brand/5 p-3">
            <p className="text-sm font-semibold text-ink">
              {category === 'dev_web' ? 'Détails du projet' : 'Détails'}
            </p>
            {activeCategory.extraFields.map((field) =>
              field.type === 'text' ? (
                <div key={field.key}>
                  <label className="mb-1.5 block text-sm font-medium text-muted">
                    {field.label}
                  </label>
                  <input
                    type="text"
                    value={extra[field.key] ?? ''}
                    onChange={(e) => setExtraValue(field.key, e.target.value)}
                    placeholder={field.placeholder}
                    className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted/60 focus:border-brand"
                  />
                </div>
              ) : (
                <div key={field.key}>
                  <label className="mb-1.5 block text-sm font-medium text-muted">
                    {field.label}
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {field.options?.map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => setExtraValue(field.key, opt.value)}
                        className={`rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                          extra[field.key] === opt.value
                            ? 'border-brand bg-brand/15 text-brand'
                            : 'border-line bg-card text-muted'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ),
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Date</label>
            <input
              type="date"
              value={date}
              max={todayISO()}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Note</label>
            <input
              type="text"
              placeholder="Optionnel"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted/60 focus:border-brand"
            />
          </div>
        </div>

        <button
          onClick={submit}
          className={`flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-bold text-bg transition-all active:scale-[0.98] ${
            type === 'entree'
              ? 'bg-up shadow-lg shadow-up/20'
              : 'bg-down shadow-lg shadow-down/20'
          }`}
        >
          {type === 'entree' ? 'Valider l’entrée' : 'Valider la dépense'}
        </button>

        <button
          onClick={close}
          className="w-full rounded-2xl py-3 text-sm font-medium text-muted active:opacity-70"
        >
          Annuler
        </button>
      </div>
    </Sheet>
  );
}
