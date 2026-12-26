import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, FolderOpen, Mail, Phone } from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import CopyButton from '@/components/contact/CopyButton';
import ContactForm from '@/components/contact/ContactForm';
import { PORTFOLIO_DRIVE_URL, STUDIO_INFO } from '@/data/renderx';
import { CONTACT_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: CONTACT_COPY.meta.title,
  description: CONTACT_COPY.meta.description,
  alternates: {
    canonical: '/contact',
  },
  openGraph: {
    title: CONTACT_COPY.meta.title,
    description: CONTACT_COPY.meta.description,
    url: '/contact',
  },
};

export default function ContactPage() {
  return (
    <MarketingShell>
      {/* Page Header */}
      <section className="rx-hero-glow border-b border-hairline">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
            {CONTACT_COPY.header.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl">
            {CONTACT_COPY.header.heading}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300">
            {CONTACT_COPY.header.lead}
          </p>
        </div>
      </section>

      {/* 01 · Direct Channels */}
      <section className="border-b border-hairline py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {CONTACT_COPY.directChannels.index} · {CONTACT_COPY.directChannels.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {CONTACT_COPY.directChannels.heading}
          </h2>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Email Card */}
            <div className="min-w-0 rounded-3xl border border-hairline bg-void p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
                {CONTACT_COPY.directChannels.emailLabel}
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-hairline bg-obsidian px-3.5 py-3 sm:flex-nowrap sm:gap-3 sm:px-4">
                <a
                  href={`mailto:${STUDIO_INFO.email}`}
                  className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-white transition hover:text-ivory sm:text-sm"
                >
                  <Mail className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                  <span className="truncate">{STUDIO_INFO.email}</span>
                </a>
                <CopyButton
                  value={STUDIO_INFO.email}
                  label={CONTACT_COPY.directChannels.copyLabel}
                  copiedLabel={CONTACT_COPY.directChannels.copiedLabel}
                  ariaLabel={`Copy email address ${STUDIO_INFO.email}`}
                />
              </div>
            </div>

            {/* Phones Card */}
            <div className="min-w-0 rounded-3xl border border-hairline bg-void p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
                {CONTACT_COPY.directChannels.phoneLabel}
              </p>
              <div className="mt-3 space-y-3">
                {STUDIO_INFO.phoneLinks.map((phone) => (
                  <div
                    key={phone.tel}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-hairline bg-obsidian px-3.5 py-3 sm:gap-3 sm:px-4"
                  >
                    <a
                      href={`tel:${phone.tel}`}
                      className="flex min-w-0 items-center gap-2 text-[13px] font-semibold text-white transition hover:text-ivory sm:text-sm"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                      <span className="tabular-nums">{phone.display}</span>
                    </a>
                    <CopyButton
                      value={phone.display}
                      label={CONTACT_COPY.directChannels.copyLabel}
                      copiedLabel={CONTACT_COPY.directChannels.copiedLabel}
                      ariaLabel={`Copy phone number ${phone.display}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Social & Archive Card */}
            <div className="min-w-0 rounded-3xl border border-hairline bg-void p-5 sm:p-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ivory">
                {CONTACT_COPY.directChannels.socialLabel}
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                {STUDIO_INFO.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-xl border border-hairline bg-obsidian px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-ivory/40 hover:text-ivory"
                  >
                    <span>
                      {social.label} <span className="text-silver">· {social.handle}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
                  </a>
                ))}
                <a
                  href={PORTFOLIO_DRIVE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-xl border border-hairline bg-obsidian px-4 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-crimson/50 hover:text-white"
                >
                  <span className="flex items-center gap-2">
                    <FolderOpen className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
                    <span>{CONTACT_COPY.directChannels.driveLabel}</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-silver" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 02 · Project Brief Form */}
      <section className="border-b border-hairline bg-[#08080a] py-20">
        <div className="mx-auto max-w-4xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {CONTACT_COPY.form.index} · {CONTACT_COPY.form.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {CONTACT_COPY.form.heading}
          </h2>

          <div className="mt-8">
            <Suspense
              fallback={
                <div className="rounded-3xl border border-hairline bg-void p-8 text-sm text-silver">
                  Loading project brief form...
                </div>
              }
            >
              <ContactForm />
            </Suspense>
          </div>
        </div>
      </section>

      {/* 03 · Quick Links */}
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {CONTACT_COPY.quickLinks.index} · {CONTACT_COPY.quickLinks.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white">
            {CONTACT_COPY.quickLinks.heading}
          </h2>
          <div className="mt-6 flex flex-wrap gap-3">
            {CONTACT_COPY.quickLinks.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-5 py-2.5 text-sm font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
              >
                <span>{item.label}</span>
                <ArrowRight className="h-4 w-4 text-crimson-text" aria-hidden="true" />
              </Link>
            ))}
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
