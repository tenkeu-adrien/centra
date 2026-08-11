'use client';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export default function Sheet({ open, onClose, title, children }: SheetProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center">
      <div
        className="animate-fade-in absolute inset-0 bg-black/70"
        onClick={onClose}
        aria-hidden
      />
      <div className="animate-slide-up relative z-10 flex max-h-[90dvh] w-full max-w-md flex-col rounded-t-3xl border-t border-line bg-surface px-5 pb-8 pt-3 shadow-2xl">
        <div className="mx-auto mb-4 h-1 w-10 shrink-0 rounded-full bg-line" />
        <h2 className="mb-4 shrink-0 text-lg font-bold text-ink">{title}</h2>
        <div className="no-scrollbar overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
