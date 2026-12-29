'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ChevronRight,
  Cookie,
  Mail,
  Scale,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LegalBullet {
  label?: string;
  text: string;
}

export interface LegalSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: LegalBullet[];
  note?: string;
}

type LegalIconKey = 'terms' | 'privacy' | 'cookie';

interface LegalPageProps {
  iconKey: LegalIconKey;
  title: string;
  description: string;
  lastUpdated: string;
  sections: LegalSection[];
  contactNote: string;
  contactEmail?: string;
}

const ICONS: Record<LegalIconKey, LucideIcon> = {
  terms: Scale,
  privacy: ShieldCheck,
  cookie: Cookie,
};

export default function LegalPage({
  iconKey,
  title,
  description,
  lastUpdated,
  sections,
  contactNote,
  contactEmail = 'support@afrisciencehub.com',
}: LegalPageProps) {
  const Icon = ICONS[iconKey];
  const toc = [
    ...sections.map((section, index) => ({
      id: section.id,
      title: section.title,
      number: String(index + 1).padStart(2, '0'),
    })),
    { id: 'contact', title: 'Contact', number: String(sections.length + 1).padStart(2, '0') },
  ];

  const [activeId, setActiveId] = useState(toc[0]?.id ?? '');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -60% 0px', threshold: 0 },
    );
    toc.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sections]);

  const jumpTo = (event: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id);
    window.history.replaceState(null, '', `#${id}`);
  };

  return (
    <div className="min-h-screen bg-neutral-bg-light">
      {/* Hero */}
      <div className="relative overflow-hidden bg-gradient-to-br from-brand-navy-900 via-brand-navy-900 to-brand-navy-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-red-600/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl" />
        <div className="container relative mx-auto max-w-6xl px-4 py-12 sm:px-6 md:py-16 lg:px-8">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-white/60">
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span>Legal</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/90">{title}</span>
          </nav>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <Icon className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65">
                Legal &amp; Compliance
              </p>
              <h1 className="mt-1.5 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
                {description}
              </p>
              {/* <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-white/75">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  Last updated: {lastUpdated}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  {toc.length} sections
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Desktop table of contents */}
          <aside className="hidden lg:block">
            <nav
              aria-label="On this page"
              className="sticky top-24 rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm"
            >
              <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
                On this page
              </p>
              <ul className="mt-2 space-y-0.5">
                {toc.map((item) => {
                  const active = activeId === item.id;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(event) => jumpTo(event, item.id)}
                        className={cn(
                          'flex items-start gap-2.5 rounded-lg border-l-2 px-2.5 py-2 text-xs leading-snug transition-colors',
                          active
                            ? 'border-brand-red-600 bg-brand-red-50/60 font-semibold text-brand-red-700'
                            : 'border-transparent text-neutral-gray-dark hover:bg-neutral-bg-light hover:text-neutral-black',
                        )}
                      >
                        <span
                          className={cn(
                            'mt-0.5 font-mono text-[10px] font-bold',
                            active ? 'text-brand-red-600' : 'text-neutral-gray-medium',
                          )}
                        >
                          {item.number}
                        </span>
                        <span>{item.title}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-4 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/60 p-3.5">
                <p className="text-xs font-bold text-neutral-black">Need help?</p>
                <p className="mt-1 text-[11px] leading-relaxed text-neutral-gray-medium">
                  Questions about this document can be sent to our support team.
                </p>
                <a
                  href={`mailto:${contactEmail}`}
                  className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-red-600 hover:underline"
                >
                  <Mail className="h-3 w-3" /> {contactEmail}
                </a>
              </div>
            </nav>
          </aside>

          <div className="min-w-0 space-y-5">
            {/* Mobile table of contents */}
            <details className="group rounded-xl border border-neutral-gray-light bg-white px-4 py-3 shadow-sm lg:hidden">
              <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-neutral-black [&::-webkit-details-marker]:hidden">
                <span>On this page</span>
                <ChevronRight className="h-4 w-4 text-neutral-gray-medium transition-transform group-open:rotate-90" />
              </summary>
              <ul className="mt-3 grid grid-cols-1 gap-1 border-t border-neutral-gray-light pt-3 sm:grid-cols-2">
                {toc.map((item) => (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => jumpTo(event, item.id)}
                      className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-neutral-gray-dark hover:bg-neutral-bg-light hover:text-neutral-black"
                    >
                      <span className="mt-0.5 font-mono text-[10px] font-bold text-brand-red-600">
                        {item.number}
                      </span>
                      <span>{item.title}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>

            <article className="overflow-hidden rounded-2xl border border-neutral-gray-light bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-gray-light bg-neutral-bg-light/40 px-6 py-4 md:px-10">
                <p className="text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
                  Legal Document
                </p>
                <p className="text-[11px] font-medium text-neutral-gray-medium">
                  Effective date: {lastUpdated}
                </p>
              </div>

              <div className="px-6 md:px-10">
                {sections.map((section, index) => (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-24 border-b border-neutral-gray-light py-8 last:border-b-0 md:py-9"
                  >
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[11px] font-bold tracking-wide text-brand-red-600">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="text-lg font-bold leading-snug text-neutral-black md:text-xl">
                        {section.title}
                      </h2>
                    </div>

                    <div className="mt-3 space-y-4 md:pl-8">
                      {section.paragraphs?.map((paragraph, paragraphIndex) => (
                        <p
                          key={paragraphIndex}
                          className="text-sm leading-7 text-neutral-gray-dark md:text-[15px] md:leading-7"
                        >
                          {paragraph}
                        </p>
                      ))}

                      {section.bullets && section.bullets.length > 0 && (
                        <ul className="space-y-2.5 pt-0.5">
                          {section.bullets.map((bullet, bulletIndex) => (
                            <li
                              key={bulletIndex}
                              className="flex items-start gap-3 text-sm leading-7 text-neutral-gray-dark md:text-[15px]"
                            >
                              <span className="mt-[11px] h-1.5 w-1.5 flex-shrink-0 rounded-full bg-brand-red-600" />
                              <span>
                                {bullet.label && (
                                  <strong className="font-semibold text-neutral-black">
                                    {bullet.label}:{' '}
                                  </strong>
                                )}
                                {bullet.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}

                      {section.note && (
                        <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light/60 px-4 py-3.5 text-xs leading-relaxed text-neutral-gray-dark">
                          {section.note}
                        </div>
                      )}
                    </div>
                  </section>
                ))}

                <section id="contact" className="scroll-mt-24 py-8 md:py-9">
                  <div className="flex flex-col gap-4 rounded-2xl border border-neutral-gray-light bg-neutral-bg-light/60 p-5 sm:flex-row sm:items-start md:p-6">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy-900 text-white">
                      <Mail className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] font-bold text-brand-red-600">
                          {String(sections.length + 1).padStart(2, '0')}
                        </span>
                        <h2 className="text-lg font-bold text-neutral-black">Contact</h2>
                      </div>
                      <p className="mt-1.5 text-sm leading-7 text-neutral-gray-dark">
                        {contactNote}{' '}
                        <a
                          href={`mailto:${contactEmail}`}
                          className="font-semibold text-brand-red-600 hover:underline"
                        >
                          {contactEmail}
                        </a>
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </article>

            <p className="px-1 text-center text-[11px] leading-relaxed text-neutral-gray-medium sm:text-left">
              This document is reviewed periodically to reflect changes to AfriScience Hub&apos;s services,
              features, and legal obligations.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
