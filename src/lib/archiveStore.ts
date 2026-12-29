/**
 * UI-only archive storage helpers.
 *
 * Rules:
 * - Each category can hold at most 100 archived items.
 * - When a category is full, users must unarchive an item before archiving
 *   another one into that category.
 *
 * BACKEND INTEGRATION:
 * - GET /archives, POST /archives, DELETE /archives/{id}
 * - Enforce the 100-per-category limit on the server as well.
 */

export const MAX_ARCHIVES_PER_CATEGORY = 100;

const UNARCHIVED_STORAGE_KEY = 'afrisciencehub_unarchived_items_v1';
export const ARCHIVE_STORAGE_EVENT = 'afrisciencehub:archives';

function readIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(UNARCHIVED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function writeIds(ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(UNARCHIVED_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / private-browsing failures.
  }
  window.dispatchEvent(new Event(ARCHIVE_STORAGE_EVENT));
}

export function readUnarchivedItemIds(): string[] {
  return readIds();
}

export function unarchiveItem(itemId: string): string[] {
  const next = Array.from(new Set([...readIds(), itemId]));
  writeIds(next);
  return next;
}

export function hasArchiveCapacity(currentCount: number): boolean {
  return currentCount < MAX_ARCHIVES_PER_CATEGORY;
}

export type ArchiveResult =
  | { ok: true; ids: string[] }
  | { ok: false; error: string };

export function archiveItem(itemId: string, currentCategoryCount: number): ArchiveResult {
  if (!hasArchiveCapacity(currentCategoryCount)) {
    return {
      ok: false,
      error: `This category already holds the maximum of ${MAX_ARCHIVES_PER_CATEGORY} archives. Unarchive an item to free up space.`,
    };
  }
  const next = readIds().filter((id) => id !== itemId);
  writeIds(next);
  return { ok: true, ids: next };
}

export function subscribeArchives(listener: () => void): () => void {
  if (typeof window === 'undefined') return () => undefined;
  window.addEventListener(ARCHIVE_STORAGE_EVENT, listener);
  window.addEventListener('storage', listener);
  return () => {
    window.removeEventListener(ARCHIVE_STORAGE_EVENT, listener);
    window.removeEventListener('storage', listener);
  };
}
