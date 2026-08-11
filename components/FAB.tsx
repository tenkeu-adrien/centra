'use client';

import { useState } from 'react';
import { Plus, X, type LucideIcon } from 'lucide-react';

export interface FABOption {
  key: string;
  label: string;
  icon: LucideIcon;
  color: string;
}

interface FABProps {
  options: FABOption[];
  onSelect: (key: string) => void;
}

export default function FAB({ options, onSelect }: FABProps) {
  const [open, setOpen] = useState(false);

  const pick = (key: string) => {
    setOpen(false);
    onSelect(key);
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-ink/30 backdrop-blur-sm"
          onClick={() => setOpen(false)}
          aria-hidden
        />
      )}
      <div
        className="fixed z-40 flex flex-col items-center gap-2"
        style={{
          right: 'max(1rem, calc(50vw - 13rem))',
          bottom: 'calc(5.25rem + env(safe-area-inset-bottom))',
        }}
      >
        {open &&
          options.map((opt) => (
            <button
              key={opt.key}
              onClick={() => pick(opt.key)}
              className={`flex items-center gap-2 rounded-full ${opt.color} px-4 py-3 text-sm font-bold text-bg shadow-lg shadow-ink/20 transition-transform active:scale-95`}
            >
              <opt.icon className="h-5 w-5" strokeWidth={2.5} />
              {opt.label}
            </button>
          ))}
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Ajouter"
          aria-expanded={open}
          className={`flex h-14 w-14 items-center justify-center rounded-full text-bg shadow-xl shadow-brand/30 transition-transform active:scale-90 ${
            open ? 'rotate-45 bg-ink' : 'bg-brand'
          }`}
        >
          {open ? <X className="h-6 w-6" strokeWidth={2.5} /> : <Plus className="h-6 w-6" strokeWidth={2.5} />}
        </button>
      </div>
    </>
  );
}
