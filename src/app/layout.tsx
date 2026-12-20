import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import '@/styles/index.css';

const description =
  'Acompanhe cargas químicas, operações portuárias e indicadores da QuimiPort.';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  ),
  title: {
    default: 'QuimiPort | Operações',
    template: '%s | QuimiPort',
  },
  description,
  applicationName: 'QuimiPort',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/favicon.png', type: 'image/png', sizes: '512x512' },
    ],
    apple: { url: '/apple-touch-icon.png', sizes: '180x180' },
  },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    siteName: 'QuimiPort',
    title: 'QuimiPort | Gestão de cargas químicas',
    description,
    images: [
      {
        url: '/logo-vertical.png',
        width: 700,
        height: 593,
        alt: 'Logo QuimiPort - Gestão de cargas químicas',
      },
    ],
  },
  twitter: {
    card: 'summary',
    title: 'QuimiPort | Gestão de cargas químicas',
    description,
    images: ['/logo-vertical.png'],
  },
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
