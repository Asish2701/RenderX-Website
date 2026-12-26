import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Box } from 'lucide-react';
import MarketingShell from '@/components/layout/MarketingShell';
import {
  SERVICES,
  STUDIO_INFO,
  WORKFLOW_NOTE,
  WORKFLOW_STEPS,
} from '@/data/renderx';
import { SERVICES_COPY } from '@/data/copy';

export const metadata: Metadata = {
  title: SERVICES_COPY.meta.title,
  description: SERVICES_COPY.meta.description,
  alternates: {
    canonical: '/services',
  },
  openGraph: {
    title: SERVICES_COPY.meta.title,
    description: SERVICES_COPY.meta.description,
    url: '/services',
  },
};

export default function ServicesPage() {
  return (
    <MarketingShell>
      {/* Page Header */}
      <section className="rx-hero-glow border-b border-hairline">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-20">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
            {SERVICES_COPY.header.eyebrow}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-4xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-5xl">
            {SERVICES_COPY.header.heading}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-zinc-300">
            {SERVICES_COPY.header.lead}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href={SERVICES_COPY.header.primaryCta.href}
              className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
            >
              <span>{SERVICES_COPY.header.primaryCta.label}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href={SERVICES_COPY.header.secondaryCta.href}
              className="inline-flex items-center gap-2 rounded-full border border-hairline bg-void px-6 py-3 text-sm font-semibold text-white transition hover:border-ivory/50 hover:text-ivory"
            >
              <span>{SERVICES_COPY.header.secondaryCta.label}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* 01 · Service Pillars */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {SERVICES_COPY.pillars.index} · {SERVICES_COPY.pillars.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {SERVICES_COPY.pillars.heading}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <article
                key={service.id}
                className="flex flex-col rounded-3xl border border-hairline bg-void p-6 transition hover:border-ivory/35 md:p-7"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs tracking-[0.18em] text-ivory">
                    {service.index}
                  </span>
                  <Link
                    href={service.portfolioHref}
                    className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] text-silver transition hover:text-ivory"
                  >
                    <span>{SERVICES_COPY.pillars.viewExamplesLabel}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>

                <h3 className="mt-4 font-display text-xl font-bold text-white">
                  {service.title}
                </h3>
                <p className="mt-1.5 text-xs font-medium text-ivory/90">
                  {service.tagline}
                </p>
                <p className="mt-3 flex-1 text-sm leading-relaxed text-silver">
                  {service.description}
                </p>

                <ul className="mt-5 flex flex-wrap gap-1.5">
                  {service.deliverables.map((item) => (
                    <li
                      key={item}
                      className="rounded-full border border-hairline bg-obsidian px-2.5 py-1 font-mono text-[10px] text-zinc-300"
                    >
                      {item}
                    </li>
                  ))}
                </ul>

                <div className="mt-6 border-t border-hairline pt-5">
                  <Link
                    href={`/contact?service=${service.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-crimson px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
                  >
                    <span>
                      {SERVICES_COPY.pillars.inquirePrefix} {service.shortName}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · The 3-Step Workflow */}
      <section className="border-b border-hairline bg-[#08080a] py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {SERVICES_COPY.workflow.index} · {SERVICES_COPY.workflow.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {SERVICES_COPY.workflow.heading}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {WORKFLOW_STEPS.map((step) => (
              <div
                key={step.index}
                className="flex flex-col rounded-3xl border border-hairline bg-void p-7"
              >
                <span className="font-mono text-xs tracking-[0.2em] text-crimson-text">
                  Step {step.index}
                </span>
                <h3 className="mt-3 font-display text-2xl font-bold text-white">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-sm font-medium text-ivory">
                  {step.tagline}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-silver">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <p className="mt-6 rounded-2xl border border-hairline bg-obsidian px-4 py-3 text-xs leading-relaxed text-silver">
            {WORKFLOW_NOTE}
          </p>
        </div>
      </section>

      {/* 03 · Two-Tier Creative Stack */}
      <section className="border-b border-hairline py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-crimson-text">
            {SERVICES_COPY.stack.index} · {SERVICES_COPY.stack.eyebrow}
          </p>
          <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl">
            {SERVICES_COPY.stack.heading}
          </h2>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-ivory/25 bg-void p-7">
              <h3 className="font-display text-xl font-bold text-ivory">
                {SERVICES_COPY.stack.verifiedTitle}
              </h3>
              <p className="mt-1.5 text-xs text-silver">
                {SERVICES_COPY.stack.verifiedSubtitle}
              </p>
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
                {SERVICES_COPY.stack.extendedTitle}
              </h3>
              <p className="mt-1.5 text-xs text-silver">
                {SERVICES_COPY.stack.extendedSubtitle}
              </p>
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

      {/* 04 · Closing CTA */}
      <section className="py-20 md:py-24">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="rounded-3xl border border-crimson/35 bg-[radial-gradient(circle_at_80%_35%,rgba(127,29,29,0.45)_0%,rgba(17,17,20,0.96)_58%,#050505_100%)] p-8 md:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.22em] text-ivory">
              {SERVICES_COPY.closing.index} · {SERVICES_COPY.closing.eyebrow}
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
              {SERVICES_COPY.closing.heading}
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-relaxed text-zinc-200 sm:text-base">
              {SERVICES_COPY.closing.body}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={SERVICES_COPY.closing.primaryCta.href}
                className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
              >
                <span>{SERVICES_COPY.closing.primaryCta.label}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href={SERVICES_COPY.closing.secondaryCta.href}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-obsidian/60 px-6 py-3 text-sm font-semibold text-white transition hover:border-ivory/60 hover:text-ivory"
              >
                <Box className="h-4 w-4" aria-hidden="true" />
                <span>{SERVICES_COPY.closing.secondaryCta.label}</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </MarketingShell>
  );
}
