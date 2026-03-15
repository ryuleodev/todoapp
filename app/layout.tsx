import type { Metadata, Viewport } from 'next';
import './globals.css';
import BottomNav from '@/components/ui/BottomNav';

export const metadata: Metadata = {
  title: 'TodoApp',
  description: 'シンプルで使いやすいタスク管理アプリ',
  manifest: '/manifest.json',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  themeColor: '#534AB7',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <div className="min-h-screen">
          <main className="max-w-app mx-auto px-4 pt-6 pb-nav page-enter">
            {children}
          </main>
          <BottomNav />
        </div>
      </body>
    </html>
  );
}
