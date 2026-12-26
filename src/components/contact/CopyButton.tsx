'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyButton({
  value,
  label = 'Copy',
  copiedLabel = 'Copied',
  ariaLabel,
}: {
  value: string;
  label?: string;
  copiedLabel?: string;
  ariaLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(value).catch(() => {});
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={ariaLabel}
      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-void px-3 py-1.5 font-mono text-[11px] text-zinc-200 transition hover:border-ivory/50 hover:text-ivory"
    >
      {copied ? (
        <>
          <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
          <span aria-live="polite">{copiedLabel}</span>
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5 text-ivory" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
