import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Box } from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import {
  PODCAST_DATA,
  STUDIO_INFO,
  VERIFIED_COLLABORATIONS,
} from '@/data/renderx';
import { ABOUT_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: ABOUT_COPY.meta.title,
  description: ABOUT_COPY.meta.description,
  alternates: {
    canonical: '/about',
  },
  openGraph: {
    title: ABOUT_COPY.meta.title,
    description: ABOUT_COPY.meta.description,
    url: '/about',
  },
};

export default function AboutPage() {
  const collaboration = VERIFIED_COLLABORATIONS[0];

  return (
    <MarketingShell>
      {/* Page Header */}
      <section className="rx-hero-glow border-b border-hairline">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:px-8 md:py-20 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
              {ABOUT_COPY.header.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl">
              {ABOUT_COPY.header.heading}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {STUDIO_INFO.description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={ABOUT_COPY.header.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <span>{ABOUT_COPY.header.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={ABOUT_COPY.header.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-6 py-3 text-sm font-semibold text-white transition hover:border-ivory/50 hover:text-ivory"
              >
                <span>{ABOUT_COPY.header.secondaryCta.label}</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-3xl border border-hairline bg-void">
              <div className="relative aspect-[4/3] bg-obsidian">
                <Image
                  src={PODCAST_DATA.stageSpotlight.image}
                  alt={PODCAST_DATA.stageSpotlight.alt}
                  width={PODCAST_DATA.stageSpotlight.imageWidth}
                  height={PODCAST_DATA.stageSpotlight.imageHeight}
                  priority
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="border-t border-hairline px-5 py-3.5 text-xs text-silver">
                {ABOUT_COPY.header.visualCaption}
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 01 · Who We Serve */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {ABOUT_COPY.whoWeServe.index} · {ABOUT_COPY.whoWeServe.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {ABOUT_COPY.whoWeServe.heading}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-zinc-200 sm:text-lg">
            {STUDIO_INFO.audienceStatement}
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {ABOUT_COPY.whoWeServe.supportingPrinciples.map((principle, idx) => (
              <div
                key={principle.label}
                className="rounded-3xl border border-hairline bg-void p-6"
              >
                <span className="font-mono text-xs text-ivory">
                  0{idx + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-bold text-white">
                  {principle.label}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-silver">
                  {principle.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Verified Collaboration */}
      <section className="border-b border-hairline bg-[#08080a] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="rounded-3xl border border-hairline bg-void p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {ABOUT_COPY.collaboration.index} · {ABOUT_COPY.collaboration.eyebrow}
              </p>
              <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                {collaboration.badge}
              </span>
            </div>

            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              {collaboration.partners}
            </h2>
            <blockquote className="mt-5 max-w-4xl border-l-2 border-crimson pl-5 text-base leading-relaxed text-zinc-200 sm:text-lg">
              &ldquo;{collaboration.quote}&rdquo;
            </blockquote>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-6">
              <p className="text-xs text-silver">{collaboration.note}</p>
              <a
                href={collaboration.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-white"
              >
                <span>{collaboration.sourceLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 03 · Two-Tier Creative Stack */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {ABOUT_COPY.stack.index} · {ABOUT_COPY.stack.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {ABOUT_COPY.stack.heading}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-ivory/25 bg-void p-7">
              <h3 className="font-display text-xl font-bold text-ivory">
                {ABOUT_COPY.stack.verifiedLabel}
              </h3>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {STUDIO_INFO.creativeStack.verifiedProductionTools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-ivory/35 bg-ivory/10 px-4 py-2 font-mono text-xs font-medium text-ivory"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-hairline bg-void p-7">
              <h3 className="font-display text-xl font-bold text-white">
                {ABOUT_COPY.stack.extendedLabel}
              </h3>
              <div className="mt-5 flex flex-wrap gap-2.5">
                {STUDIO_INFO.creativeStack.extendedDigitalPipeline.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-hairline bg-obsidian px-4 py-2 font-mono text-xs text-zinc-200"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Connect & Explore */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="rounded-3xl border border-hairline bg-void p-8 md:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
              {ABOUT_COPY.connect.index} · {ABOUT_COPY.connect.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              {ABOUT_COPY.connect.heading}
            </h2>

            <div className="mt-6 flex flex-wrap gap-3">
              {STUDIO_INFO.socials.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-4 py-2 text-xs font-medium text-zinc-200 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <span>
                    {social.label} ({social.handle})
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
                </a>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3 border-t border-hairline pt-6">
              <Link
                href={ABOUT_COPY.connect.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <span>{ABOUT_COPY.connect.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={ABOUT_COPY.connect.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-6 py-3 text-sm font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>{ABOUT_COPY.connect.secondaryCta.label}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
