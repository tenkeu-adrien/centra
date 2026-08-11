import type { LucideIcon } from 'lucide-react';

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  icon?: LucideIcon;
}

export default function PageHeader({ title, subtitle, right, icon: Icon }: PageHeaderProps) {
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-bg/90 pt-safe backdrop-blur">
      <div className="flex items-center justify-between px-5 py-4">
        <div className="flex items-center gap-3">
          {Icon && (
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand/15 text-brand">
              <Icon className="h-5 w-5" />
            </span>
          )}
          <div>
            <h1 className="text-lg font-bold leading-tight text-ink">{title}</h1>
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
        </div>
        {right}
      </div>
    </header>
  );
}
