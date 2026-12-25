import type { Metadata } from 'next';
import SanctuaryClient from '@/components/sanctuary/SanctuaryClient';
import { SANCTUARY_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: SANCTUARY_COPY.meta.title,
  description: SANCTUARY_COPY.meta.description,
  alternates: {
    canonical: '/sanctuary',
  },
  openGraph: {
    title: SANCTUARY_COPY.meta.title,
    description: SANCTUARY_COPY.meta.description,
    url: '/sanctuary',
  },
};

export default function SanctuaryPage() {
  return <SanctuaryClient />;
}
