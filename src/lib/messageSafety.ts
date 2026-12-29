/**
 * UI-only persistence for conversations the user has blocked or deleted.
 *
 * BACKEND INTEGRATION:
 * - POST /conversations/{id}/block and DELETE /conversations/{id}
 * - Fetch blocked/deleted state from the conversations endpoint.
 */

const BLOCKED_KEY = 'afrisciencehub_blocked_conversations_v1';
const DELETED_KEY = 'afrisciencehub_deleted_conversations_v1';

function readIds(key: string): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function writeIds(key: string, ids: string[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(ids));
  } catch {
    // Ignore storage quota / private-browsing failures.
  }
}

export function readBlockedConversationIds(): string[] {
  return readIds(BLOCKED_KEY);
}

export function setConversationBlocked(conversationId: string, blocked: boolean): string[] {
  const current = readIds(BLOCKED_KEY);
  const next = blocked
    ? Array.from(new Set([...current, conversationId]))
    : current.filter((id) => id !== conversationId);
  writeIds(BLOCKED_KEY, next);
  return next;
}

export function readDeletedConversationIds(): string[] {
  return readIds(DELETED_KEY);
}

export function markConversationDeleted(conversationId: string): string[] {
  const next = Array.from(new Set([...readIds(DELETED_KEY), conversationId]));
  writeIds(DELETED_KEY, next);
  return next;
}
