import type { Metadata } from 'next';
import Link from 'next/link';
import WorldExperience from '@/components/world/WorldExperience';
import { SERVICES, STUDIO_INFO } from '@/data/renderx';
import { HOME_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: {
    absolute: HOME_COPY.meta.title,
  },
  description: HOME_COPY.meta.description,
  alternates: {
    canonical: '/',
  },
  openGraph: {
    title: HOME_COPY.meta.title,
    description: HOME_COPY.meta.description,
    url: '/',
  },
};

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="relative min-h-[100dvh] w-full overflow-x-clip bg-[#050505] text-white"
    >
      <WorldExperience />

      {/* Semantic SEO & No-JS Fallback Summary */}
      <noscript>
        <section className="relative z-50 mx-auto max-w-4xl space-y-6 bg-[#050505] px-6 py-16 text-white">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-crimson-text">
            {STUDIO_INFO.tagline}
          </p>
          <h1 className="font-display text-4xl font-bold tracking-[-0.03em]">
            {STUDIO_INFO.fullName} — Video, Motion, Branding &amp; Digital Production
          </h1>
          <p className="max-w-2xl text-base leading-relaxed text-zinc-300">
            {STUDIO_INFO.description}
          </p>

          <div>
            <h2 className="font-display text-xl font-semibold text-ivory">
              Services
            </h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {SERVICES.map((service) => (
                <li
                  key={service.id}
                  className="rounded-xl border border-hairline bg-void p-4"
                >
                  <p className="font-display text-sm font-semibold text-white">
                    {service.index} · {service.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-silver">
                    {service.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-2 border-t border-hairline pt-6 text-sm text-zinc-200">
            <p>
              Email:{' '}
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="underline decoration-crimson/70 underline-offset-4"
              >
                {STUDIO_INFO.email}
              </a>
            </p>
            <p>
              Phone:{' '}
              {STUDIO_INFO.phoneLinks.map((phone, i) => (
                <span key={phone.tel}>
                  {i > 0 && ' · '}
                  <a href={`tel:${phone.tel}`} className="underline">
                    {phone.display}
                  </a>
                </span>
              ))}
            </p>
            <nav className="flex flex-wrap gap-4 pt-3">
              <Link href="/portfolio" className="font-semibold text-ivory underline">
                View Portfolio Archive
              </Link>
              <Link href="/services" className="text-zinc-300 underline">
                Services
              </Link>
              <Link href="/about" className="text-zinc-300 underline">
                About
              </Link>
              <Link href="/contact" className="font-semibold text-crimson-text underline">
                Start a Project
              </Link>
              <Link href="/sanctuary" className="text-zinc-300 underline">
                Kyoto Sanctuary (3D)
              </Link>
            </nav>
          </div>
        </section>
      </noscript>
    </main>
  );
}
