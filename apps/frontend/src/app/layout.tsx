import type { Metadata } from 'next';
import type { ReactNode } from 'react';

import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'WCA Connect',
    template: '%s | WCA Connect',
  },
  description:
    'Plataforma de comércio exterior e logística internacional da World Cargo Agency — CRM, TMS, Portal do Cliente, Financeiro, BI e IA.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground">{children}</body>
    </html>
  );
}
