'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, ArrowLeftRight, Settings } from 'lucide-react';

const items = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/operations', label: 'Opérations', icon: ArrowLeftRight },
  { href: '/parametres', label: 'Réglages', icon: Settings },
];

export default function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="relative z-30 shrink-0 border-t border-line bg-surface/95 backdrop-blur">
      <div className="grid grid-cols-3 pb-safe">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname.replace(/\/+$/, '') === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-0.5 py-2"
              aria-label={label}
            >
              <div
                className={`flex h-7 w-11 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-brand/15' : ''
                }`}
              >
                <Icon
                  className={`h-[18px] w-[18px] transition-colors ${
                    active ? 'text-brand' : 'text-muted'
                  }`}
                  strokeWidth={active ? 2.4 : 2}
                />
              </div>
              <span
                className={`text-[9px] font-medium ${
                  active ? 'text-brand' : 'text-muted'
                }`}
              >
                {label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
