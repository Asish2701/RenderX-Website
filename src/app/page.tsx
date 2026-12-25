import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  ArrowUpRight,
  Box,
  Clock,
  FolderOpen,
  Mail,
  Phone,
  Play,
} from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import {
  PODCAST_DATA,
  PORTFOLIO_DRIVE_URL,
  SERVICES,
  STUDIO_INFO,
  VERIFIED_COLLABORATIONS,
} from '@/data/renderx';
import { DISCLAIMERS, HOME_COPY } from '@/data/copy';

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
  const collaboration = VERIFIED_COLLABORATIONS[0];

  return (
    <MarketingShell>
      {/* Hero (Unnumbered Intro) */}
      <section className="rx-hero-glow relative border-b border-hairline">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:px-8 md:py-24 lg:grid-cols-12 lg:gap-12 lg:py-28">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs uppercase tracking-[0.24em] text-ivory">
              {HOME_COPY.hero.eyebrow}
            </p>
            <h1 className="mt-5 font-display text-4xl font-bold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[62px]">
              {HOME_COPY.hero.heading}
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
              {HOME_COPY.hero.lead}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={HOME_COPY.hero.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <span>{HOME_COPY.hero.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={HOME_COPY.hero.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-6 py-3 text-sm font-semibold text-white transition hover:border-ivory/50 hover:text-ivory"
              >
                <span>{HOME_COPY.hero.secondaryCta.label}</span>
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href={HOME_COPY.hero.tertiaryCta.href}
                className="group inline-flex items-center gap-2.5 text-sm font-medium text-ivory transition hover:text-white"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full border border-crimson/60 bg-crimson/15">
                  <Box className="h-3 w-3 text-crimson-text" aria-hidden="true" />
                </span>
                <span className="underline decoration-crimson/60 underline-offset-4 group-hover:decoration-ivory">
                  {HOME_COPY.hero.tertiaryCta.label}
                </span>
              </Link>
              <span className="text-xs text-silver">
                · {HOME_COPY.hero.tertiaryCta.note}
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <figure className="overflow-hidden rounded-3xl border border-hairline bg-void shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-obsidian">
                <Image
                  src={PODCAST_DATA.stageSpotlight.image}
                  alt={PODCAST_DATA.stageSpotlight.alt}
                  width={PODCAST_DATA.stageSpotlight.imageWidth}
                  height={PODCAST_DATA.stageSpotlight.imageHeight}
                  priority
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
                <span className="absolute bottom-3 left-3 rounded-full border border-white/15 bg-obsidian/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory backdrop-blur-md">
                  {PODCAST_DATA.stageSpotlight.badge}
                </span>
              </div>
              <figcaption className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3.5 text-xs text-silver">
                <span className="font-medium text-zinc-200">
                  {HOME_COPY.hero.visualCaption}
                </span>
                <Link
                  href="/portfolio#podcasts"
                  className="inline-flex items-center gap-1 font-mono text-[11px] uppercase tracking-[0.12em] text-crimson-text transition hover:text-ivory"
                >
                  <span>Inspect</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 01 · Featured Work */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {HOME_COPY.featuredWork.index} · {HOME_COPY.featuredWork.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                {HOME_COPY.featuredWork.heading}
              </h2>
            </div>
            <Link
              href={HOME_COPY.featuredWork.viewAllHref}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-ivory transition hover:text-white"
            >
              <span>{HOME_COPY.featuredWork.viewAllLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {HOME_COPY.featuredWork.cards.map((card) => {
              const isApparel = card.id === 'home-apparel';
              const isReels = card.id === 'home-reels';

              return (
                <Link
                  key={card.id}
                  href={card.href}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-hairline bg-void transition hover:-translate-y-0.5 hover:border-ivory/35"
                >
                  <div
                    className={`relative flex aspect-[16/10] w-full items-center justify-center overflow-hidden border-b border-hairline ${
                      isApparel
                        ? 'bg-[radial-gradient(circle_at_50%_40%,#24242c_0%,#111114_78%)] p-6'
                        : isReels
                        ? 'bg-[radial-gradient(circle_at_50%_45%,rgba(127,29,29,0.42)_0%,#0d0d10_72%)] p-10'
                        : 'bg-obsidian'
                    }`}
                  >
                    {card.image && (
                      <Image
                        src={card.image}
                        alt={card.imageAlt ?? card.title}
                        width={isReels ? 240 : isApparel ? 485 : 800}
                        height={isReels ? 240 : isApparel ? 400 : 500}
                        loading="lazy"
                        className={
                          isReels
                            ? 'h-32 w-32 object-contain opacity-95 transition duration-300 group-hover:scale-105'
                            : isApparel
                            ? 'h-full w-auto max-w-full object-contain transition duration-300 group-hover:scale-105'
                            : 'h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]'
                        }
                      />
                    )}
                    <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-obsidian/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory backdrop-blur-sm">
                      {card.badge}
                    </span>
                    {isReels && (
                      <span
                        className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-crimson text-white shadow-lg"
                        aria-hidden="true"
                      >
                        <Play className="h-4 w-4 fill-current" />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h3 className="font-display text-xl font-bold text-white transition group-hover:text-ivory sm:text-2xl">
                      {card.title}
                    </h3>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-silver">
                      {card.description}
                    </p>
                    <div className="mt-5 inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-crimson-text transition group-hover:text-ivory">
                      <span>{card.ctaLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" aria-hidden="true" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 02 · Core Capabilities Preview */}
      <section className="border-b border-hairline bg-[#08080a] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {HOME_COPY.capabilities.index} · {HOME_COPY.capabilities.eyebrow}
              </p>
              <h2 className="mt-3 max-w-2xl font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                {HOME_COPY.capabilities.heading}
              </h2>
            </div>
            <Link
              href={HOME_COPY.capabilities.ctaHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-void px-5 py-2.5 text-xs font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
            >
              <span>{HOME_COPY.capabilities.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <Link
                key={service.id}
                href={`/contact?service=${service.slug}`}
                className="group flex flex-col rounded-2xl border border-hairline bg-void p-6 transition hover:border-ivory/35"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.18em] text-ivory">
                    {service.index}
                  </span>
                  <ArrowUpRight
                    className="h-4 w-4 text-silver transition group-hover:text-crimson-text"
                    aria-hidden="true"
                  />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-silver">
                  {service.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-1.5">
                  {service.deliverables.slice(0, 3).map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-hairline bg-obsidian px-2.5 py-1 font-mono text-[10px] text-zinc-300"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 03 · Verified Collaboration */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="rounded-3xl border border-hairline bg-void p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {HOME_COPY.collaboration.index} · {HOME_COPY.collaboration.eyebrow}
              </p>
              <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory">
                {collaboration.badge}
              </span>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-12 lg:items-end">
              <div className="lg:col-span-8">
                <h2 className="font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                  {collaboration.partners}
                </h2>
                <blockquote className="mt-5 border-l-2 border-crimson pl-5 text-base leading-relaxed text-zinc-200 sm:text-lg">
                  &ldquo;{collaboration.quote}&rdquo;
                </blockquote>
                <p className="mt-4 text-xs text-silver">
                  {collaboration.note}
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row lg:col-span-4 lg:flex-col lg:items-end">
                <a
                  href={collaboration.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-ivory px-5 py-2.5 text-xs font-semibold text-obsidian transition hover:bg-white"
                >
                  <span>{collaboration.sourceLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <Link
                  href={HOME_COPY.collaboration.aboutLinkHref}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-hairline px-5 py-2.5 text-xs font-medium text-zinc-200 transition hover:border-ivory/40 hover:text-ivory"
                >
                  <span>{HOME_COPY.collaboration.aboutLinkLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · Podcast Spotlight */}
      <section className="border-b border-hairline bg-[#08080a] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {HOME_COPY.podcasts.index} · {HOME_COPY.podcasts.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
                {HOME_COPY.podcasts.heading}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-silver sm:text-base">
                {HOME_COPY.podcasts.subcopy}
              </p>
            </div>
            <Link
              href={HOME_COPY.podcasts.ctaHref}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-void px-5 py-2.5 text-xs font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
            >
              <span>{HOME_COPY.podcasts.ctaLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PODCAST_DATA.episodes.map((ep) => (
              <article
                key={ep.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-hairline bg-void sm:flex-row sm:items-stretch"
              >
                <div className="flex shrink-0 items-center justify-center bg-[#0d0d10] p-4 sm:w-[220px] md:w-[250px]">
                  <Image
                    src={ep.thumbnail}
                    alt={`${ep.channel} YouTube episode thumbnail`}
                    width={ep.thumbnailWidth}
                    height={ep.thumbnailHeight}
                    loading="lazy"
                    className="h-auto w-full max-w-[340px] rounded-xl border border-hairline object-contain"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ivory">
                      <span>{ep.channel}</span>
                      <span className="inline-flex items-center gap-1 text-silver">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        {ep.duration}
                      </span>
                    </div>
                    <h3 className="mt-3 font-display text-lg font-bold leading-snug text-white">
                      {ep.title}
                    </h3>
                  </div>

                  <div className="mt-5">
                    <a
                      href={ep.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-text transition hover:text-ivory"
                    >
                      <span>Watch on YouTube</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <p className="mt-5 text-xs leading-relaxed text-silver">
            {DISCLAIMERS.insights}
          </p>
        </div>
      </section>

      {/* 05 · Interactive 3D Sanctuary Teaser (Pure CSS glow, zero WebGL!) */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-crimson/35 bg-[radial-gradient(circle_at_82%_50%,rgba(127,29,29,0.52)_0%,rgba(17,17,20,0.98)_55%,#050505_100%)] p-8 md:p-12 lg:p-14">
            <div className="grid items-center gap-10 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
                  {HOME_COPY.sanctuaryTeaser.index} · {HOME_COPY.sanctuaryTeaser.eyebrow}
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
                  {HOME_COPY.sanctuaryTeaser.heading}
                </h2>
                <p className="mt-4 max-w-2xl text-sm leading-relaxed text-zinc-200 sm:text-base">
                  {HOME_COPY.sanctuaryTeaser.body}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href={HOME_COPY.sanctuaryTeaser.primaryCta.href}
                    className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
                  >
                    <Box className="h-4 w-4" aria-hidden="true" />
                    <span>{HOME_COPY.sanctuaryTeaser.primaryCta.label}</span>
                  </Link>
                  <Link
                    href={HOME_COPY.sanctuaryTeaser.secondaryCta.href}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-obsidian/60 px-6 py-3 text-sm font-semibold text-white transition hover:border-ivory/60 hover:text-ivory"
                  >
                    <span>{HOME_COPY.sanctuaryTeaser.secondaryCta.label}</span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="flex justify-center lg:col-span-4 lg:justify-end">
                <div className="flex h-44 w-44 items-center justify-center rounded-full border border-ivory/25 bg-obsidian/60 p-10 shadow-[0_0_80px_rgba(225,29,46,0.22)] sm:h-52 sm:w-52">
                  <Image
                    src="/brand/xr-monogram.svg"
                    alt="RenderX Visuals XR Monogram"
                    width={140}
                    height={140}
                    loading="lazy"
                    className="h-full w-full object-contain opacity-95"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 06 · Connect Now */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="grid gap-10 rounded-3xl border border-hairline bg-void p-8 md:p-12 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {HOME_COPY.connect.index} · {HOME_COPY.connect.eyebrow}
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
                {HOME_COPY.connect.heading}
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-silver sm:text-base">
                {HOME_COPY.connect.body}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href={HOME_COPY.connect.primaryCta.href}
                  className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
                >
                  <span>{HOME_COPY.connect.primaryCta.label}</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href={STUDIO_INFO.linktree}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-6 py-3 text-sm font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
                >
                  <span>{HOME_COPY.connect.secondaryCtaLabel}</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-3 lg:col-span-5">
              <a
                href={`mailto:${STUDIO_INFO.email}`}
                className="flex items-center gap-3 rounded-2xl border border-hairline bg-obsidian px-5 py-4 text-sm text-zinc-100 transition hover:border-ivory/40 hover:text-ivory"
              >
                <Mail className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                <span className="break-all font-medium">{STUDIO_INFO.email}</span>
              </a>
              <div className="grid gap-3 sm:grid-cols-2">
                {STUDIO_INFO.phoneLinks.map((phone) => (
                  <a
                    key={phone.tel}
                    href={`tel:${phone.tel}`}
                    className="flex items-center gap-2.5 rounded-2xl border border-hairline bg-obsidian px-5 py-4 text-sm text-zinc-100 transition hover:border-ivory/40 hover:text-ivory"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-crimson-text" aria-hidden="true" />
                    <span className="font-medium tabular-nums">{phone.display}</span>
                  </a>
                ))}
              </div>
              <a
                href={PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-3 rounded-2xl border border-hairline bg-obsidian px-5 py-4 text-sm text-zinc-200 transition hover:border-crimson/50 hover:text-white"
              >
                <span className="flex items-center gap-2.5">
                  <FolderOpen className="h-4 w-4 shrink-0 text-ivory" aria-hidden="true" />
                  <span>Full Google Drive Vault</span>
                </span>
                <ArrowUpRight className="h-4 w-4 text-silver" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
