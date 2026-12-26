'use client';

import { type FormEvent, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Check, Copy, Mail } from 'lucide-react';
import { STUDIO_INFO } from '@/data/renderx';
import { CONTACT_COPY } from '@/data/copy';

interface FormErrors {
  name?: string;
  email?: string;
  details?: string;
}

const VALID_SERVICES = new Set(
  CONTACT_COPY.form.fields.service.options.map((opt) => opt.value),
);

export default function ContactForm() {
  const searchParams = useSearchParams();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [service, setService] = useState('video-editing');
  const [details, setDetails] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedBrief, setCopiedBrief] = useState(false);

  useEffect(() => {
    const param = searchParams.get('service');
    if (param && VALID_SERVICES.has(param)) {
      setService(param);
    }
  }, [searchParams]);

  const serviceLabel = useMemo(() => {
    return (
      CONTACT_COPY.form.fields.service.options.find((opt) => opt.value === service)?.label ??
      'Project Inquiry'
    );
  }, [service]);

  const formatBrief = () => {
    const lines = [
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      company.trim() ? `Company / Brand: ${company.trim()}` : null,
      `Service Interest: ${serviceLabel}`,
      '',
      'Project Details:',
      details.trim(),
    ].filter((line): line is string => line !== null);

    return lines.join('\n');
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!name.trim()) {
      next.name = CONTACT_COPY.form.fields.name.requiredError;
    }
    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      next.email = CONTACT_COPY.form.fields.email.requiredError;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
      next.email = CONTACT_COPY.form.fields.email.invalidError;
    }
    if (!details.trim()) {
      next.details = CONTACT_COPY.form.fields.details.requiredError;
    }
    return next;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (honeypot.trim().length > 0) return;

    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage(null);
      return;
    }

    const subject = encodeURIComponent(
      `[RenderX Inquiry] ${serviceLabel} — ${name.trim()}`,
    );
    const body = encodeURIComponent(formatBrief());
    window.location.href = `mailto:${STUDIO_INFO.email}?subject=${subject}&body=${body}`;
    setStatusMessage(CONTACT_COPY.form.draftOpenedMessage);
  };

  const handleCopyBrief = () => {
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setStatusMessage(null);
      return;
    }

    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(formatBrief()).catch(() => {});
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2200);
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-hairline bg-void p-6 md:p-8"
    >
      {/* Hidden honeypot field */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="rx-website">Website</label>
        <input
          id="rx-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ivory"
          >
            {CONTACT_COPY.form.fields.name.label} <span className="text-crimson-text">*</span>
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            autoComplete="name"
            placeholder={CONTACT_COPY.form.fields.name.placeholder}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={`mt-2 w-full rounded-xl border bg-obsidian px-4 py-3 text-sm text-white placeholder-zinc-400 transition ${
              errors.name
                ? 'border-crimson focus:border-crimson'
                : 'border-hairline focus:border-ivory'
            }`}
          />
          {errors.name && (
            <p id="contact-name-error" className="mt-1.5 text-xs text-crimson-text" role="alert">
              {errors.name}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ivory"
          >
            {CONTACT_COPY.form.fields.email.label} <span className="text-crimson-text">*</span>
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={CONTACT_COPY.form.fields.email.placeholder}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={`mt-2 w-full rounded-xl border bg-obsidian px-4 py-3 text-sm text-white placeholder-zinc-400 transition ${
              errors.email
                ? 'border-crimson focus:border-crimson'
                : 'border-hairline focus:border-ivory'
            }`}
          />
          {errors.email && (
            <p id="contact-email-error" className="mt-1.5 text-xs text-crimson-text" role="alert">
              {errors.email}
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-company"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ivory"
          >
            {CONTACT_COPY.form.fields.company.label}
          </label>
          <input
            id="contact-company"
            name="company"
            type="text"
            autoComplete="organization"
            placeholder={CONTACT_COPY.form.fields.company.placeholder}
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            className="mt-2 w-full rounded-xl border border-hairline bg-obsidian px-4 py-3 text-sm text-white placeholder-zinc-400 transition focus:border-ivory"
          />
        </div>

        <div>
          <label
            htmlFor="contact-service"
            className="block text-xs font-semibold uppercase tracking-[0.12em] text-ivory"
          >
            {CONTACT_COPY.form.fields.service.label}
          </label>
          <select
            id="contact-service"
            name="service"
            value={service}
            onChange={(e) => setService(e.target.value)}
            className="mt-2 w-full rounded-xl border border-hairline bg-obsidian px-4 py-3 text-sm text-white transition focus:border-ivory"
          >
            {CONTACT_COPY.form.fields.service.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor="contact-details"
          className="block text-xs font-semibold uppercase tracking-[0.12em] text-ivory"
        >
          {CONTACT_COPY.form.fields.details.label} <span className="text-crimson-text">*</span>
        </label>
        <textarea
          id="contact-details"
          name="details"
          rows={5}
          required
          placeholder={CONTACT_COPY.form.fields.details.placeholder}
          value={details}
          onChange={(e) => {
            setDetails(e.target.value);
            if (errors.details) setErrors((prev) => ({ ...prev, details: undefined }));
          }}
          aria-invalid={Boolean(errors.details)}
          aria-describedby={errors.details ? 'contact-details-error' : undefined}
          className={`mt-2 w-full rounded-xl border bg-obsidian px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-400 transition ${
            errors.details
              ? 'border-crimson focus:border-crimson'
              : 'border-hairline focus:border-ivory'
          }`}
        />
        {errors.details && (
          <p id="contact-details-error" className="mt-1.5 text-xs text-crimson-text" role="alert">
            {errors.details}
          </p>
        )}
      </div>

      <p className="mt-4 text-xs leading-relaxed text-silver">
        {CONTACT_COPY.form.honestNote}
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-full bg-crimson px-6 py-3 text-sm font-semibold text-white transition hover:bg-ivory hover:text-obsidian"
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          <span>{CONTACT_COPY.form.submitLabel}</span>
        </button>

        <button
          type="button"
          onClick={handleCopyBrief}
          className="inline-flex items-center gap-2 rounded-full border border-hairline bg-obsidian px-5 py-3 text-sm font-semibold text-ivory transition hover:border-ivory/50 hover:text-white"
        >
          {copiedBrief ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
              <span aria-live="polite">{CONTACT_COPY.form.copiedBriefLabel}</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" aria-hidden="true" />
              <span>{CONTACT_COPY.form.copyBriefLabel}</span>
            </>
          )}
        </button>
      </div>

      {statusMessage && (
        <p
          role="status"
          aria-live="polite"
          className="mt-5 rounded-2xl border border-ivory/30 bg-ivory/10 px-4 py-3 text-xs leading-relaxed text-ivory"
        >
          {statusMessage}
        </p>
      )}
    </form>
  );
}
