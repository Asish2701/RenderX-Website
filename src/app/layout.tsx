import type { Metadata } from 'next';
import { Inter, Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import JsonLd from '@/components/seo/JsonLd';
import { SITE_METADATA } from '@/data/copy';
import './globals.css';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'http://localhost:3000'
).replace(/\/+$/, '');

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_METADATA.defaultTitle,
    template: SITE_METADATA.titleTemplate,
  },
  description: SITE_METADATA.defaultDescription,
  alternates: {
    canonical: '/',
  },
  icons: {
    icon: [
      { url: '/brand/xr-monogram-light.png', type: 'image/png' },
      { url: '/brand/renderx-logo.png', type: 'image/png' },
    ],
    apple: [{ url: '/brand/xr-monogram-light.png', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: SITE_METADATA.brandName,
    title: SITE_METADATA.defaultTitle,
    description: SITE_METADATA.defaultDescription,
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_METADATA.defaultTitle,
    description: SITE_METADATA.defaultDescription,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen overflow-x-clip bg-obsidian font-sans text-white antialiased">
        <JsonLd />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120] focus:rounded-full focus:bg-ivory focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-obsidian focus:shadow-lg"
        >
          {SITE_METADATA.skipToContent}
        </a>
        {children}
      </body>
    </html>
  );
}
