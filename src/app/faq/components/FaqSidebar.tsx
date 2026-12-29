'use client';

import { ChevronRight, Mail } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FaqTocItem {
  id: string;
  title: string;
  number: string;
  count: number;
}

interface FaqSidebarProps {
  toc: FaqTocItem[];
  activeId: string;
  onJump: (event: React.MouseEvent<HTMLAnchorElement>, id: string) => void;
  supportEmail: string;
}

export default function FaqSidebar({ toc, activeId, onJump, supportEmail }: FaqSidebarProps) {
  return (
    <>
      {/* Desktop table of contents */}
      <aside className="hidden lg:block">
        <nav
          aria-label="FAQ categories"
          className="sticky top-24 rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm"
        >
          <p className="px-2 text-[11px] font-bold uppercase tracking-wider text-neutral-gray-medium">
            Categories
          </p>
          {toc.length > 0 ? (
            <ul className="mt-2 max-h-[52vh] space-y-0.5 overflow-y-auto pr-1">
              {toc.map((item) => {
                const active = activeId === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={(event) => onJump(event, item.id)}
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
                      <span className="flex-1">{item.title}</span>
                      <span className="mt-0.5 text-[10px] font-semibold text-neutral-gray-medium">
                        {item.count}
                      </span>
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="mt-2 px-2 text-[11px] leading-relaxed text-neutral-gray-medium">
              No categories match your search.
            </p>
          )}

          <div className="mt-4 rounded-xl border border-neutral-gray-light bg-neutral-bg-light/60 p-3.5">
            <p className="text-xs font-bold text-neutral-black">Need more help?</p>
            <p className="mt-1 text-[11px] leading-relaxed text-neutral-gray-medium">
              Can&apos;t find what you&apos;re looking for? Reach out to our support team.
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-brand-red-600 hover:underline"
            >
              <Mail className="h-3 w-3" /> {supportEmail}
            </a>
          </div>
        </nav>
      </aside>

      {/* Mobile table of contents */}
      <details className="group rounded-xl border border-neutral-gray-light bg-white px-4 py-3 shadow-sm lg:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between text-xs font-bold text-neutral-black [&::-webkit-details-marker]:hidden">
          <span>Browse categories</span>
          <ChevronRight className="h-4 w-4 text-neutral-gray-medium transition-transform group-open:rotate-90" />
        </summary>
        <ul className="mt-3 grid max-h-72 grid-cols-1 gap-1 overflow-y-auto border-t border-neutral-gray-light pt-3 sm:grid-cols-2">
          {toc.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(event) => onJump(event, item.id)}
                className="flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs text-neutral-gray-dark hover:bg-neutral-bg-light hover:text-neutral-black"
              >
                <span className="mt-0.5 font-mono text-[10px] font-bold text-brand-red-600">
                  {item.number}
                </span>
                <span className="flex-1">{item.title}</span>
                <span className="text-[10px] font-semibold text-neutral-gray-medium">
                  {item.count}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </details>
    </>
  );
}
