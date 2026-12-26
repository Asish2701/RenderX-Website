'use client';

import { useEffect, useState } from 'react';
import type { PortfolioFilterItem } from '@/data/copy';

const SECTION_IDS = ['podcasts', 'reels', 'branding', 'apparel', 'graphics', 'qblocks'];

export default function PortfolioFilter({
  filters,
}: {
  filters: PortfolioFilterItem[];
}) {
  const [active, setActive] = useState<string>('all');

  const applyFilterVisibility = (selectedId: string) => {
    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;
      if (selectedId === 'all' || selectedId === id) {
        el.hidden = false;
      } else {
        el.hidden = true;
      }
    }
  };

  useEffect(() => {
    const syncFromHash = () => {
      const rawHash = window.location.hash.replace(/^#/, '');
      if (rawHash && SECTION_IDS.includes(rawHash)) {
        setActive(rawHash);
        applyFilterVisibility(rawHash);
      } else {
        setActive('all');
        applyFilterVisibility('all');
      }
    };

    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const handleSelect = (item: PortfolioFilterItem) => {
    setActive(item.id);
    applyFilterVisibility(item.id);

    if (item.hash) {
      window.history.replaceState(null, '', `#${item.hash}`);
      const target = document.getElementById(item.hash);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  return (
    <div className="sticky top-16 z-40 border-b border-hairline bg-obsidian/90 backdrop-blur-xl md:top-[72px]">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div
          role="tablist"
          aria-label="Filter portfolio sections"
          className="no-scrollbar flex items-center gap-2 overflow-x-auto py-3"
        >
          {filters.map((item) => {
            const isSelected = active === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => handleSelect(item)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-medium tracking-[0.03em] transition ${
                  isSelected
                    ? 'bg-ivory font-semibold text-obsidian'
                    : 'border border-hairline bg-void text-zinc-300 hover:border-ivory/40 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
