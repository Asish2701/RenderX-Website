import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, FolderOpen, Mail, Phone } from 'lucide-react';
import { PORTFOLIO_DRIVE_URL, STUDIO_INFO } from '@/data/renderx';
import { SITE_METADATA } from '@/data/copy';

export default function SiteFooter() {
  return (
    <footer className="border-t border-hairline bg-[#070709]">
      <div className="mx-auto max-w-7xl px-5 py-14 md:px-8 md:py-16">
        <div className="grid gap-12 lg:grid-cols-12">
          {/* Brand column */}
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-block rounded-lg transition hover:opacity-90"
              aria-label={`${STUDIO_INFO.fullName} — Home`}
            >
              <Image
                src="/brand/renderx-logo.png"
                alt={STUDIO_INFO.fullName}
                width={200}
                height={56}
                loading="lazy"
                className="h-11 w-auto object-contain mix-blend-screen md:h-12"
              />
            </Link>
            <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.22em] text-ivory">
              {STUDIO_INFO.tagline}
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-silver">
              {STUDIO_INFO.description}
            </p>
          </div>

          {/* Navigation + Archive links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ivory">
                {SITE_METADATA.footer.navHeading}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/" className="text-silver transition hover:text-white">
                    Home
                  </Link>
                </li>
                {SITE_METADATA.navLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-silver transition hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    href={SITE_METADATA.sanctuaryNavLink.href}
                    className="text-crimson-text transition hover:text-ivory"
                  >
                    {SITE_METADATA.sanctuaryNavLink.label}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ivory">
                {SITE_METADATA.footer.portfolioHeading}
              </h2>
              <ul className="mt-4 space-y-2.5 text-sm">
                {SITE_METADATA.footer.portfolioLinks.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-silver transition hover:text-white">
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Verified Connect Now column */}
          <div className="lg:col-span-3">
            <h2 className="font-mono text-[11px] uppercase tracking-[0.2em] text-ivory">
              {SITE_METADATA.footer.connectHeading}
            </h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="flex items-center gap-2.5 text-zinc-200 transition hover:text-ivory"
              >
                <Mail className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                <span className="break-all">{STUDIO_INFO.email}</span>
              </a>
              {STUDIO_INFO.phoneLinks.map((phone) => (
                <a
                  key={phone.tel}
                  href={`tel:${phone.tel}`}
                  className="flex items-center gap-2.5 text-zinc-200 transition hover:text-ivory"
                >
                  <Phone className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                  <span className="tabular-nums">{phone.display}</span>
                </a>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              {STUDIO_INFO.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full border border-hairline bg-void px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <span>{social.label}</span>
                  <ArrowUpRight className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                </a>
              ))}
              <a
                href={PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-void px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-crimson/60 hover:text-white"
              >
                <FolderOpen className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                <span>Drive Vault</span>
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-hairline pt-6 text-xs text-silver sm:flex-row sm:items-center sm:justify-between">
          <p>{SITE_METADATA.footer.copyright}</p>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-zinc-400">
            {STUDIO_INFO.tagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
