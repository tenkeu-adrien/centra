'use client';

import { useState } from 'react';
import { PRODUCT_CATEGORIES } from '@/lib/categories';
import { addProduct, updateProduct, useSettings } from '@/lib/store';
import type { Product } from '@/lib/types';
import Sheet from './Sheet';

interface ProductFormProps {
  open: boolean;
  onClose: () => void;
  existing?: Product | null;
}

export default function ProductForm({ open, onClose, existing }: ProductFormProps) {
  const { currency } = useSettings();
  const [name, setName] = useState(existing?.name ?? '');
  const [category, setCategory] = useState(existing?.category ?? 'tablette');
  const [buyPrice, setBuyPrice] = useState(existing ? String(existing.buyPrice) : '');
  const [sellPrice, setSellPrice] = useState(existing ? String(existing.sellPrice) : '');
  const [qty, setQty] = useState(existing ? String(existing.qty) : '1');
  const [alertAt, setAlertAt] = useState(existing ? String(existing.alertAt) : '3');
  const [error, setError] = useState(false);

  const submit = () => {
    const buy = parseFloat(buyPrice.replace(',', '.'));
    const sell = parseFloat(sellPrice.replace(',', '.'));
    const q = parseInt(qty, 10);
    const a = parseInt(alertAt, 10) || 0;
    if (!name.trim() || !sell || sell <= 0 || !q || q < 0) {
      setError(true);
      return;
    }
    const data = {
      name: name.trim(),
      category,
      buyPrice: isNaN(buy) || buy < 0 ? 0 : Math.round(buy * 100) / 100,
      sellPrice: Math.round(sell * 100) / 100,
      qty: q,
      alertAt: a,
    };
    if (existing) updateProduct(existing.id, data);
    else addProduct(data);
    onClose();
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={existing ? 'Modifier le produit' : 'Nouveau produit'}
    >
      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted">
            Nom du produit
          </label>
          <input
            autoFocus
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(false);
            }}
            placeholder="Ex : Samsung Galaxy Tab A9"
            className={`w-full rounded-2xl border bg-card px-3 py-2.5 text-sm text-ink outline-none transition-colors ${
              error && !name.trim() ? 'border-down' : 'border-line focus:border-brand'
            }`}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-muted">Catégorie</label>
          <div className="grid grid-cols-4 gap-2">
            {PRODUCT_CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={`flex flex-col items-center gap-1 rounded-2xl border px-1 py-2 text-xs font-medium transition-colors ${
                  category === c.id
                    ? 'border-brand bg-brand/10 text-ink'
                    : 'border-line bg-card text-muted'
                }`}
              >
                <c.icon className="h-4 w-4" style={{ color: c.color }} />
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">
              Prix d'achat ({currency})
            </label>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="0"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">
              Prix de vente ({currency})
            </label>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              placeholder="0"
              value={sellPrice}
              onChange={(e) => {
                setSellPrice(e.target.value);
                setError(false);
              }}
              className={`w-full rounded-2xl border bg-card px-3 py-2.5 text-sm text-ink outline-none transition-colors ${
                error && (!sellPrice || parseFloat(sellPrice) <= 0)
                  ? 'border-down'
                  : 'border-line focus:border-brand'
              }`}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">Quantité</label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={qty}
              onChange={(e) => setQty(e.target.value)}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">
              Alerte si ≤
            </label>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={alertAt}
              onChange={(e) => setAlertAt(e.target.value)}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs font-medium text-down">
            Renseignez au minimum le nom, un prix de vente et une quantité.
          </p>
        )}

        <button
          onClick={submit}
          className="w-full rounded-2xl bg-brand py-3.5 text-base font-bold text-bg transition-all active:scale-[0.98]"
        >
          {existing ? 'Enregistrer' : 'Ajouter au stock'}
        </button>
        <button
          onClick={onClose}
          className="w-full rounded-2xl py-3 text-sm font-medium text-muted active:opacity-70"
        >
          Annuler
        </button>
      </div>
    </Sheet>
  );
}
