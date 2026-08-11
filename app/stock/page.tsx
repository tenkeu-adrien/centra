'use client';

import { useMemo, useState } from 'react';
import {
  Package,
  Plus,
  Minus,
  Pencil,
  Trash2,
  Check,
  PackageCheck,
  AlertTriangle,
  Wallet,
  TrendingUp,
} from 'lucide-react';
import { useProducts, useSettings, deleteProduct, updateProduct } from '@/lib/store';
import { fmtAmount } from '@/lib/format';
import { getProductCategory } from '@/lib/categories';
import PageHeader from '@/components/PageHeader';
import EmptyState from '@/components/EmptyState';
import FAB from '@/components/FAB';
import ProductForm from '@/components/ProductForm';
import SellSheet from '@/components/SellSheet';
import type { Product } from '@/lib/types';

export default function StockPage() {
  const products = useProducts();
  const { currency } = useSettings();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [selling, setSelling] = useState<Product | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const { stockValue, potentialProfit, lowCount } = useMemo(() => {
    let stockValue = 0;
    let potentialProfit = 0;
    let lowCount = 0;
    for (const p of products) {
      stockValue += p.buyPrice * p.qty;
      potentialProfit += (p.sellPrice - p.buyPrice) * p.qty;
      if (p.alertAt > 0 && p.qty <= p.alertAt) lowCount++;
    }
    return { stockValue, potentialProfit, lowCount };
  }, [products]);

  const openAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setFormOpen(true);
  };

  const onDelete = (id: string) => {
    if (confirmId === id) {
      deleteProduct(id);
      setConfirmId(null);
      return;
    }
    setConfirmId(id);
    setTimeout(() => setConfirmId((c) => (c === id ? null : c)), 3000);
  };

  const adjust = (p: Product, delta: number) => {
    if (p.qty + delta < 0) return;
    updateProduct(p.id, { qty: p.qty + delta });
  };

  return (
    <div className="pb-10">
      <PageHeader
        title="Stock"
        subtitle={`${products.length} produit${products.length > 1 ? 's' : ''} enregistré${
          products.length > 1 ? 's' : ''
        }`}
        icon={Package}
      />

      <div className="space-y-4 px-5 pt-4">
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-line bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted">Valeur du stock</p>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand/15 text-brand">
                <Wallet className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-brand tabular-nums">
              {fmtAmount(stockValue, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-line bg-card p-4">
            <div className="flex items-center justify-between">
              <p className="text-xs font-medium text-muted">Profit potentiel</p>
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-up/15 text-up">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <p className="mt-2 text-xl font-bold text-up tabular-nums">
              {fmtAmount(potentialProfit, currency)}
            </p>
          </div>
        </div>

        {lowCount > 0 && (
          <div className="flex items-center gap-3 rounded-2xl border border-warn/40 bg-warn/10 p-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-warn" />
            <p className="text-sm font-medium text-ink">
              {lowCount} article{lowCount > 1 ? 's' : ''} en stock faible — pensez à réapprovisionner.
            </p>
          </div>
        )}

        {products.length === 0 ? (
          <EmptyState
            icon={Package}
            title="Aucun produit en stock"
            text="Ajoutez vos tablettes, PC et accessoires avec le bouton +. Chaque vente décrémente le stock et génère une entrée automatiquement."
          />
        ) : (
          <div className="space-y-2">
            {products.map((p) => {
              const cat = getProductCategory(p.category);
              const low = p.alertAt > 0 && p.qty <= p.alertAt;
              return (
                <div key={p.id} className="rounded-2xl border border-line bg-card p-3">
                  <div className="flex items-center gap-3">
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: cat.color + '22' }}
                    >
                      <cat.icon className="h-5 w-5" style={{ color: cat.color }} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">{p.name}</p>
                      <p className="text-xs text-muted">
                        {cat.label} · achat {fmtAmount(p.buyPrice, currency)} · vente{' '}
                        {fmtAmount(p.sellPrice, currency)}
                      </p>
                    </div>
                    <button
                      onClick={() => setSelling(p)}
                      aria-label={`Vendre ${p.name}`}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-up/15 text-up active:bg-up/25"
                    >
                      <PackageCheck className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => adjust(p, -1)}
                        aria-label="Retirer du stock"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-card2 text-muted active:bg-line"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span
                        className={`min-w-10 rounded-lg px-2 py-1 text-center text-sm font-bold tabular-nums ${
                          low ? 'bg-warn/15 text-warn' : 'bg-card2 text-ink'
                        }`}
                      >
                        {p.qty}
                      </span>
                      <button
                        onClick={() => adjust(p, 1)}
                        aria-label="Ajouter au stock"
                        className="flex h-7 w-7 items-center justify-center rounded-lg bg-card2 text-muted active:bg-line"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <span className="ml-1 text-[10px] text-muted">en stock</span>
                      {low && (
                        <span className="flex items-center gap-1 rounded-full bg-warn/15 px-2 py-0.5 text-[10px] font-bold text-warn">
                          <AlertTriangle className="h-3 w-3" /> Stock faible
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEdit(p)}
                        aria-label="Modifier"
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-muted active:bg-line"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => onDelete(p.id)}
                        aria-label="Supprimer le produit"
                        className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                          confirmId === p.id ? 'bg-down text-bg' : 'text-muted active:bg-line'
                        }`}
                      >
                        {confirmId === p.id ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <FAB
        options={[{ key: 'add', label: 'Ajouter un produit', icon: Package, color: 'bg-brand' }]}
        onSelect={openAdd}
      />
      <ProductForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        existing={editing}
      />
      <SellSheet product={selling} onClose={() => setSelling(null)} />
    </div>
  );
}
