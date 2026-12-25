import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, Box, Clock, FolderOpen } from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import PortfolioFilter from '@/components/portfolio/PortfolioFilter';
import ReelModalTrigger from '@/components/portfolio/ReelModalTrigger';
import {
  APPAREL_COLLECTIONS,
  BREWVA_CASE_STUDY,
  DRIVE_VAULT_CATEGORIES,
  GRAPHICS_SAMPLES,
  PODCAST_DATA,
  PORTFOLIO_DRIVE_URL,
  PROJECTS,
  VERIFIED_COLLABORATIONS,
} from '@/data/renderx';
import { DISCLAIMERS, PORTFOLIO_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: PORTFOLIO_COPY.meta.title,
  description: PORTFOLIO_COPY.meta.description,
  alternates: {
    canonical: '/portfolio',
  },
  openGraph: {
    title: PORTFOLIO_COPY.meta.title,
    description: PORTFOLIO_COPY.meta.description,
    url: '/portfolio',
  },
};

export default function PortfolioPage() {
  const collaboration = VERIFIED_COLLABORATIONS[0];

  return (
    <MarketingShell>
      {/* Page Header */}
      <section className="rx-hero-glow border-b border-hairline">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
            {PORTFOLIO_COPY.header.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl">
            {PORTFOLIO_COPY.header.heading}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300">
            {PORTFOLIO_COPY.header.lead}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={PORTFOLIO_COPY.header.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
            >
              <span>{PORTFOLIO_COPY.header.primaryCta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href={PORTFOLIO_DRIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-5 py-3 text-sm font-semibold text-white transition hover:border-ivory/50 hover:text-ivory"
            >
              <FolderOpen className="h-4 w-4 text-ivory" aria-hidden="true" />
              <span>{PORTFOLIO_COPY.header.driveCtaLabel}</span>
            </a>
            <Link
              href={PORTFOLIO_COPY.header.sanctuaryCta.href}
              className="inline-flex items-center gap-2 rounded-full border border-crimson/50 bg-crimson/10 px-5 py-3 text-sm font-semibold text-ivory transition hover:bg-crimson hover:text-white"
            >
              <Box className="h-4 w-4" aria-hidden="true" />
              <span>{PORTFOLIO_COPY.header.sanctuaryCta.label}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Hash-synced accessible filter tabs */}
      <PortfolioFilter filters={PORTFOLIO_COPY.filters} />

      {/* 01 · Podcasts & Live Production */}
      <section id="podcasts" className="scroll-mt-32 border-b border-hairline py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {PORTFOLIO_COPY.sections.podcasts.index} · {PORTFOLIO_COPY.sections.podcasts.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {PORTFOLIO_COPY.sections.podcasts.heading}
          </h2>
          <p className="mt-2 font-mono text-xs uppercase tracking-[0.16em] text-ivory">
            {PODCAST_DATA.subhead}
          </p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-300 sm:text-base">
            {PODCAST_DATA.tagline}
          </p>

          {/* Stage Spotlight */}
          <figure className="mt-10 overflow-hidden rounded-3xl border border-hairline bg-void">
            <div className="grid lg:grid-cols-12">
              <div className="relative aspect-[4/3] bg-obsidian lg:col-span-7">
                <Image
                  src={PODCAST_DATA.stageSpotlight.image}
                  alt={PODCAST_DATA.stageSpotlight.alt}
                  width={PODCAST_DATA.stageSpotlight.imageWidth}
                  height={PODCAST_DATA.stageSpotlight.imageHeight}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-obsidian/85 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-ivory">
                  {PODCAST_DATA.stageSpotlight.badge}
                </span>
              </div>
              <figcaption className="flex flex-col justify-between p-6 md:p-8 lg:col-span-5">
                <div>
                  <h3 className="font-display text-2xl font-bold text-white">
                    {PODCAST_DATA.stageSpotlight.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-silver">
                    {PODCAST_DATA.stageSpotlight.caption}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {PODCAST_DATA.stageSpotlight.visibleElements.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-hairline bg-obsidian px-3 py-1 font-mono text-[10px] text-zinc-300"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="mt-6 border-t border-hairline pt-4 text-xs text-ivory">
                  {PODCAST_DATA.capabilities.join(' · ')}
                </div>
              </figcaption>
            </div>
          </figure>

          {/* Episodes — capped cleanly to native thumbnail widths */}
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {PODCAST_DATA.episodes.map((ep) => (
              <article
                key={ep.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-hairline bg-void p-6"
              >
                <div className="mx-auto w-full max-w-[353px] overflow-hidden rounded-2xl border border-hairline bg-obsidian">
                  <Image
                    src={ep.thumbnail}
                    alt={`${ep.channel} episode thumbnail`}
                    width={ep.thumbnailWidth}
                    height={ep.thumbnailHeight}
                    loading="lazy"
                    className="h-auto w-full object-contain"
                  />
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full border border-hairline bg-obsidian px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                    {ep.badge}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-xs text-silver">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {ep.duration}
                  </span>
                </div>
                <p className="mt-3 font-mono text-xs text-ivory">{ep.channel}</p>
                <h3 className="mt-1.5 font-display text-lg font-bold leading-snug text-white">
                  {ep.title}
                </h3>
                {ep.titleTruncated && (
                  <p className="mt-1.5 text-xs text-silver">
                    {PORTFOLIO_COPY.sections.podcasts.truncatedNote}
                  </p>
                )}
                <div className="mt-5">
                  <a
                    href={ep.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-obsidian px-4 py-2 text-xs font-semibold text-white transition hover:border-ivory/50 hover:text-ivory"
                  >
                    <span>{PORTFOLIO_COPY.sections.podcasts.watchEpisodeLabel}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-crimson-text" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>

          {/* Instagram Insights Snapshots */}
          <div className="mt-14">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-display text-2xl font-bold text-white">
                {PORTFOLIO_COPY.sections.podcasts.insightsHeading}
              </h3>
              <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                {PODCAST_DATA.insightsBadge}
              </span>
            </div>

            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {PODCAST_DATA.insights.map((card) => (
                <article
                  key={card.id}
                  className="flex flex-col rounded-3xl border border-hairline bg-void p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-ivory">
                      {card.label}
                    </span>
                    <span className="font-mono text-[11px] text-silver">
                      {card.dateWindow}
                    </span>
                  </div>
                  <div className="mt-2 flex items-baseline gap-2">
                    <p className="font-display text-3xl font-bold text-white">
                      {card.primaryValue}
                    </p>
                    {card.delta && (
                      <span className="font-mono text-xs font-semibold text-emerald-400">
                        {card.delta}
                      </span>
                    )}
                  </div>
                  <dl className="mt-3 space-y-1.5 border-t border-hairline pt-3 text-xs">
                    {card.details.map((d) => (
                      <div key={d.label} className="flex items-center justify-between gap-2">
                        <dt className="text-silver">{d.label}</dt>
                        <dd className="font-mono text-zinc-100">
                          {d.value}
                          {d.delta ? (
                            <span className="ml-1.5 text-emerald-400">{d.delta}</span>
                          ) : null}
                        </dd>
                      </div>
                    ))}
                  </dl>
                  <div className="mt-4 overflow-hidden rounded-2xl border border-hairline bg-obsidian p-2">
                    <Image
                      src={card.image}
                      alt={card.alt}
                      width={card.imageWidth}
                      height={card.imageHeight}
                      loading="lazy"
                      className="h-auto w-full rounded-xl object-contain"
                    />
                  </div>
                </article>
              ))}
            </div>

            <p className="mt-5 rounded-2xl border border-hairline bg-obsidian px-4 py-3 text-xs leading-relaxed text-silver">
              {DISCLAIMERS.insights}
            </p>
          </div>
        </div>
      </section>

      {/* 02 · Motion & Reels */}
      <section id="reels" className="scroll-mt-32 border-b border-hairline bg-[#08080a] py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {PORTFOLIO_COPY.sections.reels.index} · {PORTFOLIO_COPY.sections.reels.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {PORTFOLIO_COPY.sections.reels.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver sm:text-base">
            {PORTFOLIO_COPY.sections.reels.lead}
          </p>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {PROJECTS.map((project) => (
              <ReelModalTrigger key={project.id} project={project} />
            ))}
          </div>

          <div className="mt-14">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ivory">
                  {PORTFOLIO_COPY.sections.reels.vaultEyebrow}
                </p>
                <h3 className="mt-2 font-display text-2xl font-bold text-white">
                  {PORTFOLIO_COPY.sections.reels.vaultHeading}
                </h3>
              </div>
              <a
                href={PORTFOLIO_DRIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-crimson-text transition hover:text-ivory"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{PORTFOLIO_COPY.header.driveCtaLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {DRIVE_VAULT_CATEGORIES.map((cat) => (
                <a
                  key={cat.title}
                  href={cat.folderUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex flex-col rounded-2xl border border-hairline bg-void p-5 transition hover:-translate-y-0.5 hover:border-ivory/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full border border-hairline bg-obsidian px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                      {cat.countLabel}
                    </span>
                    <ArrowUpRight
                      className="h-4 w-4 text-silver transition group-hover:text-crimson-text"
                      aria-hidden="true"
                    />
                  </div>
                  <h4 className="mt-3 font-display text-lg font-bold text-white">
                    {cat.title}
                  </h4>
                  <p className="mt-2 flex-1 text-xs leading-relaxed text-zinc-300">
                    {cat.highlights.join(' · ')}
                  </p>
                  {cat.note && (
                    <p className="mt-3 border-t border-hairline pt-2.5 text-[11px] leading-relaxed text-silver">
                      {cat.note}
                    </p>
                  )}
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 03 · Branding Case Study: Brewva */}
      <section id="branding" className="scroll-mt-32 border-b border-hairline py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
              {PORTFOLIO_COPY.sections.branding.index} · {PORTFOLIO_COPY.sections.branding.eyebrow}
            </p>
            <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
              {BREWVA_CASE_STUDY.badge}
            </span>
          </div>

          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {BREWVA_CASE_STUDY.title}
          </h2>
          <p className="mt-2 text-sm text-ivory">{BREWVA_CASE_STUDY.subtitle}</p>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver sm:text-base">
            {BREWVA_CASE_STUDY.description}
          </p>

          {/* Sampled HTML Color Palette Swatches */}
          <div className="mt-8 rounded-3xl border border-hairline bg-void p-6">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <h3 className="font-mono text-xs uppercase tracking-[0.18em] text-ivory">
                {PORTFOLIO_COPY.sections.branding.paletteHeading}
              </h3>
              <p className="text-xs text-silver">
                {PORTFOLIO_COPY.sections.branding.paletteNote}
              </p>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {BREWVA_CASE_STUDY.palette.map((swatch) => (
                <div
                  key={swatch.hex}
                  className="flex items-end justify-between rounded-2xl border border-white/10 p-4"
                  style={{
                    backgroundColor: swatch.hex,
                    color:
                      swatch.hex.toLowerCase() === '#7f8864'
                        ? '#050505'
                        : swatch.textColor,
                  }}
                >
                  <div>
                    <p className="font-display text-sm font-bold">{swatch.name}</p>
                    <p className="font-mono text-xs">{swatch.hex}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7 clean photo/layout panels */}
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {BREWVA_CASE_STUDY.assets.map((asset, index) => {
              const isCover = index === 0;
              return (
                <figure
                  key={asset.id}
                  className={`flex flex-col overflow-hidden rounded-3xl border border-hairline bg-void p-4 ${
                    isCover ? 'sm:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <div className="flex flex-1 items-center justify-center rounded-2xl bg-[#161311] p-3">
                    <Image
                      src={asset.image}
                      alt={asset.alt}
                      width={asset.width}
                      height={asset.height}
                      loading="lazy"
                      className="h-auto w-full rounded-xl object-contain"
                      style={
                        asset.maxDisplayWidth
                          ? { maxWidth: `${asset.maxDisplayWidth}px` }
                          : undefined
                      }
                    />
                  </div>
                  <figcaption className="mt-4 px-1">
                    <p className="font-display text-base font-bold text-white">
                      {asset.title}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-silver">
                      {asset.caption}
                    </p>
                    {asset.note && (
                      <p className="mt-1.5 text-[11px] leading-relaxed text-ivory/80">
                        Note: {asset.note}
                      </p>
                    )}
                  </figcaption>
                </figure>
              );
            })}
          </div>
        </div>
      </section>

      {/* 04 · Apparel Design */}
      <section id="apparel" className="scroll-mt-32 border-b border-hairline bg-[#08080a] py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {PORTFOLIO_COPY.sections.apparel.index} · {PORTFOLIO_COPY.sections.apparel.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {PORTFOLIO_COPY.sections.apparel.heading}
          </h2>

          <div className="mt-10 space-y-12">
            {APPAREL_COLLECTIONS.map((collection) => (
              <div
                key={collection.id}
                className="rounded-3xl border border-hairline bg-void p-6 md:p-8"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold text-white">
                    {collection.name}
                  </h3>
                  <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                    {collection.badge}
                  </span>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-silver">
                  {collection.description}
                </p>

                <dl className="mt-5 flex flex-wrap gap-6 border-t border-hairline pt-4 text-xs">
                  {collection.meta.map((m) => (
                    <div key={m.label}>
                      <dt className="font-mono uppercase tracking-[0.14em] text-ivory">
                        {m.label}
                      </dt>
                      <dd className="mt-1 text-zinc-200">{m.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-8 grid gap-6 md:grid-cols-2">
                  {collection.items.map((item) => {
                    const isWhiteTee = item.id === 'cinematic-archive-white';
                    const isTallCutout = item.id === 'flower-tee';

                    return (
                      <figure
                        key={item.id}
                        className="flex flex-col overflow-hidden rounded-2xl border border-hairline bg-obsidian p-4"
                      >
                        <div
                          className={`flex h-[360px] items-center justify-center rounded-xl p-5 sm:h-[420px] ${
                            isWhiteTee
                              ? 'bg-[#141418]'
                              : 'bg-[radial-gradient(circle_at_50%_40%,#2a2a34_0%,#141419_80%)]'
                          }`}
                        >
                          <Image
                            src={item.image}
                            alt={item.alt}
                            width={item.width}
                            height={item.height}
                            loading="lazy"
                            className={`object-contain ${
                              isTallCutout ? 'h-full w-auto' : 'max-h-full w-auto max-w-full'
                            }`}
                          />
                        </div>
                        <figcaption className="mt-4 flex items-center justify-between gap-2 px-1">
                          <span className="font-display text-sm font-bold text-white">
                            {item.title}
                          </span>
                          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-silver">
                            {collection.badge}
                          </span>
                        </figcaption>
                      </figure>
                    );
                  })}
                </div>

                {collection.disclaimer && (
                  <p className="mt-5 rounded-2xl border border-hairline bg-obsidian px-4 py-3 text-xs leading-relaxed text-silver">
                    {collection.disclaimer}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 05 · Graphic Works & Sample Studies */}
      <section id="graphics" className="scroll-mt-32 border-b border-hairline py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
              {PORTFOLIO_COPY.sections.graphics.index} · {PORTFOLIO_COPY.sections.graphics.eyebrow}
            </p>
            <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
              {GRAPHICS_SAMPLES.badge}
            </span>
          </div>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {PORTFOLIO_COPY.sections.graphics.heading}
          </h2>

          <div className="mt-10 grid justify-items-center gap-6 md:grid-cols-3">
            {GRAPHICS_SAMPLES.items.map((item) => (
              <figure
                key={item.id}
                className="flex w-full max-w-[380px] flex-col overflow-hidden rounded-3xl border border-hairline bg-void p-4"
              >
                <div className="overflow-hidden rounded-2xl bg-obsidian">
                  <Image
                    src={item.image}
                    alt={item.alt}
                    width={item.width}
                    height={item.height}
                    loading="lazy"
                    className="h-auto w-full object-contain"
                  />
                </div>
                <figcaption className="mt-4 flex flex-1 flex-col px-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                    {item.badge}
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-silver">
                    {item.caption}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>

          <p className="mt-8 rounded-2xl border border-hairline bg-void px-4 py-3 text-xs leading-relaxed text-silver">
            {DISCLAIMERS.graphicsSamples}
          </p>
        </div>
      </section>

      {/* 06 · Verified Collaboration */}
      <section id="qblocks" className="scroll-mt-32 py-20">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="rounded-3xl border border-hairline bg-void p-8 md:p-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
                {PORTFOLIO_COPY.sections.qblocks.index} · {PORTFOLIO_COPY.sections.qblocks.eyebrow}
              </p>
              <span className="rounded-full border border-ivory/30 bg-ivory/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ivory">
                {collaboration.badge}
              </span>
            </div>

            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
              {collaboration.partners}
            </h2>
            <p className="mt-1 font-mono text-xs text-ivory">{collaboration.title}</p>

            <blockquote className="mt-6 max-w-4xl border-l-2 border-crimson pl-5 text-base leading-relaxed text-zinc-200 sm:text-lg">
              &ldquo;{collaboration.quote}&rdquo;
            </blockquote>

            <div className="mt-6 flex flex-wrap gap-2">
              {collaboration.hashtags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-hairline bg-obsidian px-3 py-1 font-mono text-[11px] text-zinc-300"
                >
                  {tag}
                </span>
              ))}
            </div>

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
    </MarketingShell>
  );
}
