'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, HelpCircle, Search, X } from 'lucide-react';
import { FAQ_CATEGORIES, TOTAL_FAQ_COUNT } from '../data';
import FaqSidebar from './FaqSidebar';
import FaqCategorySection from './FaqCategorySection';
import FaqContactSection from './FaqContactSection';

const LAST_REVIEWED = 'April 4, 2026';
const SUPPORT_EMAIL = 'support@afrisciencehub.com';

export default function FaqPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [openKeys, setOpenKeys] = useState<string[]>([]);
  const [activeId, setActiveId] = useState(FAQ_CATEGORIES[0]?.id ?? '');

  const query = searchTerm.trim().toLowerCase();

  const visibleCategories = useMemo(
    () =>
      FAQ_CATEGORIES.map((category) => ({
        ...category,
        items: category.items.filter(
          (item) =>
            query === '' ||
            item.question.toLowerCase().includes(query) ||
            item.answer.toLowerCase().includes(query),
        ),
      })).filter((category) => category.items.length > 0),
    [query],
  );

  const resultCount = visibleCategories.reduce((total, category) => total + category.items.length, 0);

  const toc = visibleCategories.map((category) => ({
    id: category.id,
    title: category.title,
    number: String(FAQ_CATEGORIES.findIndex((item) => item.id === category.id) + 1).padStart(2, '0'),
    count: category.items.length,
  }));

  const visibleKey = visibleCategories.map((category) => category.id).join(',');

  useEffect(() => {
    if (typeof window === 'undefined' || visibleCategories.length === 0) return;
    setActiveId((current) =>
      visibleCategories.some((category) => category.id === current)
        ? current
        : visibleCategories[0].id,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: '-110px 0px -60% 0px', threshold: 0 },
    );

    visibleCategories.forEach((category) => {
      const element = document.getElementById(category.id);
      if (element) observer.observe(element);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visibleKey]);

  const toggleItem = (key: string) => {
    setOpenKeys((prev) => (prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]));
  };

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
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-[11px] font-medium text-white/60"
          >
            <Link href="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <ChevronRight className="h-3 w-3" />
            <span>Support</span>
            <ChevronRight className="h-3 w-3" />
            <span className="text-white/90">FAQ</span>
          </nav>

          <div className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/10">
              <HelpCircle className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/65">
                Help &amp; Support
              </p>
              <h1 className="mt-1.5 text-3xl font-bold tracking-tight md:text-4xl">
                Frequently Asked Questions
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75 md:text-base">
                Find answers to common questions about AfriScience Hub, our services, and how to make
                the most of our platform.
              </p>
              {/* <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-white/75">
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  Last reviewed: {LAST_REVIEWED}
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  {FAQ_CATEGORIES.length} categories
                </span>
                <span className="rounded-full border border-white/15 bg-white/10 px-3 py-1">
                  {TOTAL_FAQ_COUNT} answers
                </span>
              </div> */}
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="container mx-auto max-w-6xl px-4 py-8 sm:px-6 md:py-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
          <FaqSidebar toc={toc} activeId={activeId} onJump={jumpTo} supportEmail={SUPPORT_EMAIL} />

          <div className="min-w-0 space-y-5">
            {/* Search */}
            <div className="rounded-2xl border border-neutral-gray-light bg-white p-4 shadow-sm">
              <div className="relative">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-gray-medium" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(event) => setSearchTerm(event.target.value)}
                  placeholder="Search questions and answers..."
                  aria-label="Search frequently asked questions"
                  className="w-full rounded-xl border border-neutral-gray-light bg-neutral-bg-light/40 py-3 pl-10 pr-10 text-sm text-neutral-black transition-all placeholder:text-neutral-gray-medium focus:border-brand-red-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-red-600/15"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => setSearchTerm('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full text-neutral-gray-medium transition-colors hover:bg-neutral-bg-light hover:text-neutral-black"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-2.5 px-1 text-[11px] text-neutral-gray-medium">
                {query
                  ? `Showing ${resultCount} of ${TOTAL_FAQ_COUNT} answers for "${searchTerm.trim()}"`
                  : `Search across ${TOTAL_FAQ_COUNT} answers in ${FAQ_CATEGORIES.length} categories.`}
              </p>
            </div>

            {/* FAQ categories */}
            {visibleCategories.length > 0 ? (
              <div className="space-y-5">
                {visibleCategories.map((category) => {
                  const originalIndex = FAQ_CATEGORIES.findIndex((item) => item.id === category.id);
                  return (
                    <FaqCategorySection
                      key={category.id}
                      category={category}
                      number={String(originalIndex + 1).padStart(2, '0')}
                      query={query}
                      openKeys={openKeys}
                      onToggle={toggleItem}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="rounded-2xl border border-neutral-gray-light bg-white px-6 py-16 text-center shadow-sm">
                <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-bg-light text-neutral-gray-medium">
                  <Search className="h-5 w-5" />
                </span>
                <h3 className="text-base font-bold text-neutral-black">No answers found</h3>
                <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-neutral-gray-medium">
                  We couldn&apos;t find any questions or answers matching &ldquo;{searchTerm.trim()}
                  &rdquo;. Try a different search term or browse all categories.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-800"
                >
                  <X className="h-3.5 w-3.5" /> Clear search
                </button>
              </div>
            )}

            <FaqContactSection
              number={String(FAQ_CATEGORIES.length + 1).padStart(2, '0')}
              supportEmail={SUPPORT_EMAIL}
            />

            <p className="px-1 text-center text-[11px] leading-relaxed text-neutral-gray-medium sm:text-left">
              This FAQ is reviewed periodically to reflect new features, policies, and support
              processes on AfriScience Hub.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
