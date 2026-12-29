'use client';

import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FAQCategory } from '../data';

interface FaqCategorySectionProps {
  category: FAQCategory;
  number: string;
  query: string;
  openKeys: string[];
  onToggle: (key: string) => void;
}

export default function FaqCategorySection({
  category,
  number,
  query,
  openKeys,
  onToggle,
}: FaqCategorySectionProps) {
  return (
    <section
      id={category.id}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-neutral-gray-light bg-white shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-gray-light bg-neutral-bg-light/40 px-5 py-4 md:px-7">
        <div className="flex items-baseline gap-3">
          <span className="font-mono text-[11px] font-bold tracking-wide text-brand-red-600">
            {number}
          </span>
          <h2 className="text-base font-bold leading-snug text-neutral-black md:text-lg">
            {category.title}
          </h2>
        </div>
        <span className="rounded-full border border-neutral-gray-light bg-white px-2.5 py-0.5 text-[10px] font-semibold text-neutral-gray-medium">
          {category.items.length} question{category.items.length === 1 ? '' : 's'}
        </span>
      </div>

      <div className="divide-y divide-neutral-gray-light">
        {category.items.map((item, itemIndex) => {
          const key = `${category.id}:${item.question}`;
          const isOpen = query.length > 0 || openKeys.includes(key);
          return (
            <div key={key}>
              <button
                type="button"
                onClick={() => onToggle(key)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-start justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-neutral-bg-light/50 md:px-7"
              >
                <span className="flex items-start gap-3">
                  <span className="mt-1 font-mono text-[10px] font-bold text-neutral-gray-medium">
                    {String(itemIndex + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-semibold leading-snug transition-colors',
                      isOpen ? 'text-brand-red-700' : 'text-neutral-black',
                    )}
                  >
                    {item.question}
                  </span>
                </span>
                <span
                  className={cn(
                    'mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition-all',
                    isOpen
                      ? 'border-brand-red-200 bg-brand-red-50 text-brand-red-600'
                      : 'border-neutral-gray-light text-neutral-gray-medium',
                  )}
                >
                  <ChevronDown
                    className={cn('h-3.5 w-3.5 transition-transform', isOpen && 'rotate-180')}
                  />
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 md:px-7">
                  <div className="border-l-2 border-brand-red-200 pl-4 text-sm leading-7 text-neutral-gray-dark md:ml-8 md:pl-5">
                    {item.answer}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
