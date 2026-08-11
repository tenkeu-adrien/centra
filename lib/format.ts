export function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
    d.getDate(),
  ).padStart(2, '0')}`;
}

export function todayISO(): string {
  return toISO(new Date());
}

export function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function fmtAmount(n: number, currency: string): string {
  const s = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 }).format(n);
  return `${s} ${currency}`;
}

export function fmtAmountCompact(n: number): string {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.', ',')}M`;
  if (Math.abs(n) >= 1000) return `${Math.round(n / 1000)}k`;
  return String(Math.round(n));
}

export function fmtDate(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  return cap(d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));
}

export function fmtDateShort(iso: string): string {
  const d = new Date(iso + 'T00:00:00');
  if (iso === todayISO()) return 'Aujourd’hui';
  const y = new Date();
  y.setDate(y.getDate() - 1);
  if (iso === toISO(y)) return 'Hier';
  return cap(d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }));
}
