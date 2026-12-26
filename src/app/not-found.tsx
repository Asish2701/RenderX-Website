import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import { NOT_FOUND_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: NOT_FOUND_COPY.meta.title,
  description: NOT_FOUND_COPY.meta.description,
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <MarketingShell>
      <section className="rx-hero-glow flex min-h-[70vh] items-center">
        <div className="mx-auto max-w-3xl px-5 py-24 text-center md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-crimson-text">
            {NOT_FOUND_COPY.eyebrow}
          </p>
          <h1 className="mt-4 font-display text-5xl font-bold tracking-[-0.03em] text-white sm:text-6xl">
            {NOT_FOUND_COPY.heading}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-silver">
            {NOT_FOUND_COPY.body}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {NOT_FOUND_COPY.links.map((item, idx) => (
              <Link
                key={item.href}
                href={item.href}
                className={
                  idx === 0
                    ? 'inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian'
                    : 'inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-5 py-3 text-sm font-semibold text-ivory transition hover:border-ivory/50 hover:text-white'
                }
              >
                <span>{item.label}</span>
                {idx === 0 && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
