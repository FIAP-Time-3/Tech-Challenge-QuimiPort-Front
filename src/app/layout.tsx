import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/index.css';

export const metadata: Metadata = {
  title: 'QuimiPort | Operações',
  description:
    'Acompanhe cargas químicas, operações portuárias e indicadores da QuimiPort.',
};

export const viewport: Viewport = {
  themeColor: '#f5f8f5',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
