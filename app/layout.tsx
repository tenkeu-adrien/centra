import type { Metadata, Viewport } from 'next';
import './globals.css';
import BottomNav from '@/components/BottomNav';
import SWRegister from '@/components/SWRegister';

export const metadata: Metadata = {
  title: 'Centra',
  description:
    'Toutes vos entrées et dépenses, tous secteurs confondus, centralisées au même endroit.',
  manifest: '/manifest.json',
  applicationName: 'Centra',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Centra',
  },
  icons: {
    icon: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
    apple: [{ url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' }],
  },
};

export const viewport: Viewport = {
  themeColor: '#0a0e14',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>
        <div className="relative mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-bg text-ink shadow-2xl">
          <main className="no-scrollbar flex-1 overflow-y-auto overscroll-contain">{children}</main>
          <BottomNav />
        </div>
        <SWRegister />
      </body>
    </html>
  );
}
