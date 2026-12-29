'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Archive, ArchiveRestore, ExternalLink, MapPin, Search } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  MAX_ARCHIVES_PER_CATEGORY,
  readUnarchivedItemIds,
  subscribeArchives,
  unarchiveItem,
} from '@/lib/archiveStore';
import {
  ARCHIVE_CATEGORIES,
  SEED_ARCHIVE_ITEMS,
  getArchiveCategoryLabel,
  type ArchiveCategoryId,
} from './archiveData';

export default function ArchivePage() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [removedIds, setRemovedIds] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => setRemovedIds(readUnarchivedItemIds());
    sync();
    return subscribeArchives(sync);
  }, []);

  const archived = useMemo(
    () => SEED_ARCHIVE_ITEMS.filter((item) => !removedIds.includes(item.id)),
    [removedIds],
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    ARCHIVE_CATEGORIES.forEach((category) => {
      counts[category.id] = archived.filter((item) => item.categoryId === category.id).length;
    });
    return counts;
  }, [archived]);

  const filtered = useMemo(() => {
    let items = archived;
    if (selectedCategory !== 'all') {
      items = items.filter((item) => item.categoryId === selectedCategory);
    }
    const term = searchTerm.trim().toLowerCase();
    if (term) {
      items = items.filter((item) =>
        item.title.toLowerCase().includes(term) ||
        item.subtitle.toLowerCase().includes(term) ||
        item.meta.toLowerCase().includes(term),
      );
    }
    return items;
  }, [archived, selectedCategory, searchTerm]);

  const isAllCategories = selectedCategory === 'all';
  const totalShown = isAllCategories ? archived.length : countsByCategory[selectedCategory] ?? 0;
  const maxCapacity = isAllCategories
    ? MAX_ARCHIVES_PER_CATEGORY * ARCHIVE_CATEGORIES.length
    : MAX_ARCHIVES_PER_CATEGORY;

  const handleUnarchive = (itemId: string, title: string) => {
    setRemovedIds(unarchiveItem(itemId));
    toast.success(`"${title}" has been unarchived.`);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <Archive className="h-6 w-6 text-brand-red-600" />
          <div>
            <h1 className="text-2xl font-bold text-neutral-black">Archive</h1>
            <p className="text-sm text-neutral-gray-medium">
              Access the information you stored for future reference
            </p>
          </div>
        </div>
        <div className="rounded-xl border border-brand-red-100 bg-brand-red-50 px-4 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-red-600">Total Archive</p>
          <p className="text-lg font-bold text-neutral-black">
            {totalShown}/{maxCapacity}
          </p>
        </div>
      </div>

      <div className="mb-4 flex flex-col gap-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-gray-medium" />
          <input
            type="text"
            placeholder="Search archives..."
            className="w-full rounded-lg border border-neutral-gray-light py-2 pl-10 pr-4 text-sm focus:border-brand-red-600 focus:outline-none focus:ring-1 focus:ring-brand-red-600"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          aria-label="Filter archives by category"
          className="rounded-lg border border-neutral-gray-light bg-white p-2 text-sm focus:border-brand-red-600 focus:ring-1 focus:ring-brand-red-600"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
        >
          <option value="all">All Categories</option>
          {ARCHIVE_CATEGORIES.map((category) => (
            <option key={category.id} value={category.id}>{category.label}</option>
          ))}
        </select>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ARCHIVE_CATEGORIES.map((category) => (
          <button
            key={category.id}
            type="button"
            onClick={() => setSelectedCategory(category.id)}
            className={cn(
              'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors',
              selectedCategory === category.id
                ? 'border-brand-red-600 bg-brand-red-600 text-white'
                : 'border-neutral-gray-light bg-white text-neutral-gray-dark hover:border-brand-red-200 hover:bg-brand-red-50',
            )}
          >
            {category.label}
            <span className={cn(
              'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
              selectedCategory === category.id ? 'bg-white/20 text-white' : 'bg-neutral-bg-light text-neutral-gray-dark',
            )}>
              {countsByCategory[category.id] ?? 0}/{MAX_ARCHIVES_PER_CATEGORY}
            </span>
          </button>
        ))}
      </div>

      <p className="mb-4 text-xs text-neutral-gray-medium">
        Each category holds a maximum of {MAX_ARCHIVES_PER_CATEGORY} archives. When a category is full,
        unarchive an item to free up space for new archives.
      </p>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-neutral-gray-light bg-white py-12 text-center">
          <Archive className="mb-3 h-12 w-12 text-slate-300" />
          <h3 className="text-lg font-medium text-neutral-black">No archived items</h3>
          <p className="mt-1 max-w-sm text-slate-500">
            {searchTerm
              ? 'No archived items match your search.'
              : 'Items you archive will appear here for future reference.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              role="link"
              tabIndex={0}
              onClick={() => router.push(item.href)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  router.push(item.href);
                }
              }}
              className="flex cursor-pointer items-center gap-4 rounded-xl border border-neutral-gray-light bg-white p-4 shadow-sm transition hover:border-brand-red-200 hover:shadow-md"
            >
              <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-xl bg-neutral-bg-light">
                {item.image ? (
                  <Image src={item.image} alt={item.title} fill sizes="56px" className="object-cover" />
                ) : (
                  <div
                    className="flex h-full w-full items-center justify-center text-xs font-bold text-white"
                    style={{ backgroundColor: item.brandColor || '#172235' }}
                  >
                    {item.logo || item.title.slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="truncate font-bold text-neutral-black">{item.title}</p>
                  <span className="rounded-full bg-neutral-bg-light px-2 py-0.5 text-[10px] font-semibold text-neutral-gray-dark">
                    {getArchiveCategoryLabel(item.categoryId as ArchiveCategoryId)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-medium text-brand-red-600">{item.subtitle}</p>
                <p className="mt-0.5 flex items-center gap-1 truncate text-xs text-neutral-gray-medium">
                  <MapPin className="h-3 w-3 flex-shrink-0" />
                  {item.meta}
                </p>
              </div>
              <ExternalLink className="h-4 w-4 flex-shrink-0 text-neutral-gray-medium" />
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  handleUnarchive(item.id, item.title);
                }}
                className="inline-flex flex-shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-brand-red-200 bg-white px-3 py-2 text-xs font-semibold text-brand-red-700 transition hover:bg-brand-red-50"
              >
                <ArchiveRestore className="h-3.5 w-3.5" />
                Unarchive
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
