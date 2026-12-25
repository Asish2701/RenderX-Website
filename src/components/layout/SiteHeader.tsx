'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Box, Menu, X } from 'lucide-react';
import { SITE_METADATA } from '@/data/copy';

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-hairline/80 bg-obsidian/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 md:h-[72px] md:px-8">
        {/* Brand lockup */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 rounded-lg py-1 text-white transition hover:opacity-90"
          aria-label={`${SITE_METADATA.brandName} — Home`}
        >
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-hairline bg-void p-1.5 transition group-hover:border-ivory/40">
            <Image
              src="/brand/xr-monogram.svg"
              alt=""
              width={28}
              height={28}
              className="h-full w-full object-contain"
              priority
            />
          </span>
          <span className="font-display text-sm font-bold uppercase tracking-[0.14em] text-ivory sm:text-[15px]">
            RenderX <span className="font-medium text-white">Visuals</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          {SITE_METADATA.navLinks.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-3.5 py-2 text-xs font-medium tracking-[0.04em] transition ${
                  active
                    ? 'bg-white/10 text-ivory'
                    : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href={SITE_METADATA.sanctuaryNavLink.href}
            className="ml-2 inline-flex items-center gap-1.5 rounded-full border border-crimson/60 bg-crimson/10 px-4 py-2 text-xs font-semibold tracking-[0.04em] text-ivory transition hover:border-ivory/50 hover:bg-crimson hover:text-white"
          >
            <Box className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
            <span>{SITE_METADATA.sanctuaryNavLink.label}</span>
          </Link>
        </nav>

        {/* Mobile menu trigger */}
        <button
          ref={toggleBtnRef}
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Toggle navigation menu'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-hairline bg-void text-zinc-200 transition hover:border-ivory/40 hover:text-white md:hidden"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav"
          aria-label="Mobile navigation"
          className="border-t border-hairline bg-obsidian px-5 pb-6 pt-4 md:hidden"
        >
          <div className="flex flex-col gap-1.5">
            {SITE_METADATA.navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-xl px-4 py-3 text-sm font-medium transition ${
                    active
                      ? 'border border-hairline bg-void text-ivory'
                      : 'text-zinc-300 hover:bg-void hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href={SITE_METADATA.sanctuaryNavLink.href}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-xl border border-crimson/60 bg-crimson px-4 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>{SITE_METADATA.sanctuaryNavLink.label}</span>
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
