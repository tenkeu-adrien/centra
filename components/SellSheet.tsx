'use client';

import { useState } from 'react';
import { PackageCheck } from 'lucide-react';
import { addEntry, updateProduct, useSettings } from '@/lib/store';
import { getProductCategory } from '@/lib/categories';
import { fmtAmount, todayISO } from '@/lib/format';
import type { Product } from '@/lib/types';
import Sheet from './Sheet';

interface SellSheetProps {
  product: Product | null;
  onClose: () => void;
}

export default function SellSheet({ product, onClose }: SellSheetProps) {
  const { currency } = useSettings();
  const [qty, setQty] = useState('1');
  const [price, setPrice] = useState(product ? String(product.sellPrice) : '');
  const [error, setError] = useState(false);

  if (!product) return null;

  const cat = getProductCategory(product.category);
  const n = parseInt(qty, 10) || 0;
  const p = parseFloat(price.replace(',', '.')) || 0;

  const submit = () => {
    if (!n || n <= 0 || n > product.qty || !p || p <= 0) {
      setError(true);
      return;
    }
    addEntry({
      type: 'entree',
      amount: Math.round(p * 100) / 100,
      category: cat.entryCategory,
      note: product.name,
      date: todayISO(),
    });
    updateProduct(product.id, { qty: product.qty - n });
    onClose();
  };

  return (
    <Sheet open onClose={onClose} title="Vendre un article">
      <div className="space-y-4">
        <div className="flex items-center gap-3 rounded-2xl bg-card p-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl"
            style={{ backgroundColor: cat.color + '22' }}
          >
            <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink">{product.name}</p>
            <p className="text-xs text-muted">
              {product.qty} en stock · prix habituel {fmtAmount(product.sellPrice, currency)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">
              Quantité (max {product.qty})
            </label>
            <input
              autoFocus
              type="number"
              inputMode="numeric"
              min={1}
              max={product.qty}
              value={qty}
              onChange={(e) => {
                setQty(e.target.value);
                setError(false);
              }}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-muted">
              Prix unitaire ({currency})
            </label>
            <input
              type="number"
              inputMode="decimal"
              min={0}
              value={price}
              onChange={(e) => {
                setPrice(e.target.value);
                setError(false);
              }}
              className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            />
          </div>
        </div>

        <div className="flex items-center justify-between rounded-2xl border border-line bg-card px-4 py-3">
          <p className="text-sm font-medium text-muted">Total encaissé</p>
          <p className="text-lg font-bold text-up tabular-nums">
            {fmtAmount(n * p, currency)}
          </p>
        </div>

        {error && (
          <p className="text-xs font-medium text-down">
            Vérifiez la quantité (1 à {product.qty}) et le prix.
          </p>
        )}

        <button
          onClick={submit}
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-up py-3.5 text-base font-bold text-bg shadow-lg shadow-up/20 transition-all active:scale-[0.98]"
        >
          <PackageCheck className="h-5 w-5" />
          Enregistrer la vente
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
