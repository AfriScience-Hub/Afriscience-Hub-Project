'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowLeft, Loader2, MessageSquare, RefreshCw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import AdminConversationList from '@/app/admin/categories/afro-innovations/messages/components/AdminConversationList';
import AdminChatPanel from '@/app/admin/categories/afro-innovations/messages/components/AdminChatPanel';
import type { AdminChatMessage, AdminConversation } from '@/lib/adminConversations';

export interface CategoryMessageListing {
  id: string;
  name: string;
  image?: string;
  owner: string;
  email?: string;
}

interface Props {
  title: string;
  subtitle: string;
  breadcrumbLabel: string;
  backHref: string;
  basePath: string;
  filterParam: string;
  filterNameParam: string;
  listingTypeLabel: string;
  listings: CategoryMessageListing[];
}

const CLIENT = { id: 'client-demo', name: 'Amina Yusuf', email: 'amina.yusuf@example.com', avatar: undefined };

function threadFor(listing: CategoryMessageListing, index: number): AdminChatMessage[] {
  const base = Date.now() - (index + 1) * 3600_000;
  return [
    {
      id: `${listing.id}-m1`,
      conversationId: `conv-${listing.id}`,
      text: `Hello, I would like to know more about the services offered by ${listing.name}.`,
      senderId: CLIENT.id,
      senderName: CLIENT.name,
      senderRole: 'CLIENT',
      createdAt: new Date(base - 90 * 60_000).toISOString(),
      isClient: true,
      read: true,
    },
    {
      id: `${listing.id}-m2`,
      conversationId: `conv-${listing.id}`,
      text: 'Thank you for reaching out. We are available and can share our service details and pricing.',
      senderId: listing.id,
      senderName: listing.owner,
      senderRole: 'INNOVATOR',
      createdAt: new Date(base - 45 * 60_000).toISOString(),
      isClient: false,
      read: true,
    },
    {
      id: `${listing.id}-m3`,
      conversationId: `conv-${listing.id}`,
      text: 'Great. Could we schedule a visit or a short call this week?',
      senderId: CLIENT.id,
      senderName: CLIENT.name,
      senderRole: 'CLIENT',
      createdAt: new Date(base).toISOString(),
      isClient: true,
      read: false,
    },
  ];
}

/** Reusable admin message inbox for specialist centres and educational institutes. */
export default function CategoryMessagesView({
  title, subtitle, breadcrumbLabel, backHref, basePath, filterParam, filterNameParam,
  listingTypeLabel, listings,
}: Props) {
  const params = useSearchParams();
  const listingIdParam = params.get(filterParam) || '';
  const listingNameParam = params.get(filterNameParam) || '';

  const [conversations, setConversations] = useState<AdminConversation[]>(() =>
    listings.map((listing, index) => {
      const thread = threadFor(listing, index);
      const last = thread[thread.length - 1];
      return {
        id: `conv-${listing.id}`,
        listingId: listing.id,
        listingName: listing.name,
        listingType: 'CATEGORY',
        listingTypeLabel,
        listingImage: listing.image,
        clientId: CLIENT.id,
        clientName: CLIENT.name,
        clientEmail: CLIENT.email,
        clientAvatar: CLIENT.avatar,
        innovatorId: listing.id,
        innovatorName: listing.owner,
        innovatorEmail: listing.email,
        purpose: 'Service enquiry',
        organization: '',
        lastMessage: last.text,
        lastMessageAt: last.createdAt,
        lastMessageSenderId: last.senderId,
        messageCount: thread.length,
        status: 'ACTIVE',
        blocked: false,
        messagingSuspended: false,
      } satisfies AdminConversation;
    }),
  );
  const [activeId, setActiveId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'blocked'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => conversations.filter((conversation) => {
    if (listingIdParam && conversation.listingId !== listingIdParam) return false;
    if (statusFilter === 'blocked' && !conversation.blocked) return false;
    if (statusFilter === 'active' && conversation.blocked) return false;
    if (search.trim()) {
      const text = `${conversation.clientName} ${conversation.innovatorName} ${conversation.listingName} ${conversation.lastMessage}`.toLowerCase();
      if (!text.includes(search.trim().toLowerCase())) return false;
    }
    return true;
  }), [conversations, listingIdParam, statusFilter, search]);

  const active = conversations.find((conversation) => conversation.id === activeId) ?? null;
  const activeListing = active ? listings.find((listing) => listing.id === active.listingId) : undefined;
  const messages = active && activeListing
    ? threadFor(activeListing, listings.findIndex((listing) => listing.id === activeListing.id))
    : [];

  const toggleBlock = (conversation: AdminConversation) => {
    const blocked = !conversation.blocked;
    setConversations((prev) => prev.map((row) => (
      row.id === conversation.id
        ? { ...row, blocked, status: blocked ? 'BLOCKED' : 'ACTIVE', blockReason: blocked ? 'Blocked by admin' : undefined }
        : row
    )));
    toast.success(blocked ? 'Conversation blocked' : 'Conversation unblocked');
  };

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  };

  const clearFilter = () => {
    setActiveId(null);
    window.location.href = basePath;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="mb-3 flex items-center gap-1.5 text-[11px] text-neutral-gray-medium">
            <Link href="/admin/dashboard" className="hover:underline">Dashboard</Link>
            <span>&rsaquo;</span>
            <Link href={backHref} className="hover:underline">{breadcrumbLabel}</Link>
            <span>&rsaquo;</span>
            <span className="font-medium text-neutral-black">Messages</span>
          </div>
          <h1 className="flex items-center gap-2 text-xl font-bold text-neutral-black">
            <MessageSquare className="h-5 w-5 text-[#453DD8]" /> {title}
          </h1>
          <p className="mt-0.5 text-xs text-neutral-gray-medium">{subtitle}</p>
        </div>
        <Link href={backHref} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-gray-light bg-white px-3.5 py-2 text-xs font-semibold hover:bg-neutral-bg-light">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
      </div>

      {listingIdParam && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#453DD8]/20 bg-[#453DD8]/5 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-[#453DD8]">Filtered by listing:</span>
            <span className="font-medium text-neutral-black">{listingNameParam || listingIdParam}</span>
          </div>
          <button type="button" onClick={clearFilter} className="inline-flex items-center gap-1 rounded-md border border-neutral-gray-light bg-white px-2.5 py-1 text-[11px] font-semibold text-neutral-gray-dark hover:bg-neutral-bg-light cursor-pointer">
            <X className="h-3 w-3" /> Show all conversations
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
        <div className={cn('flex flex-col gap-2 border-b border-neutral-gray-light bg-gradient-to-r from-[#453DD8]/5 to-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between', activeId && 'hidden lg:flex')}>
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <span className="whitespace-nowrap rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#453DD8] ring-1 ring-[#453DD8]/20">
              {filtered.length} conversation{filtered.length === 1 ? '' : 's'}
            </span>
            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-neutral-gray-medium" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search sender, listing, or message..." className="w-full rounded-lg border border-neutral-gray-light bg-white py-1.5 pl-8 pr-3 text-xs text-neutral-black outline-none focus:border-[#453DD8] focus:ring-1 focus:ring-[#453DD8]/30" />
            </div>
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} className="rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-xs font-medium text-neutral-black outline-none focus:border-[#453DD8] cursor-pointer">
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
          <button type="button" onClick={refresh} disabled={refreshing} className="inline-flex items-center gap-1.5 self-start rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-xs font-semibold text-neutral-gray-dark transition hover:bg-neutral-bg-light disabled:opacity-50 sm:self-auto cursor-pointer">
            <RefreshCw className={cn('h-3.5 w-3.5', refreshing && 'animate-spin')} /> Refresh
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#453DD8]/10">
              <MessageSquare className="h-7 w-7 text-[#453DD8]" />
            </div>
            <div>
              <p className="text-base font-semibold text-neutral-black">No messages yet</p>
              <p className="mt-1 max-w-sm text-xs text-neutral-gray-medium">Conversations will appear here once started.</p>
            </div>
          </div>
        ) : (
          <div className="lg:grid lg:grid-cols-[350px_minmax(0,1fr)] xl:grid-cols-[380px_minmax(0,1fr)]">
            <aside className={cn('min-h-0 border-neutral-gray-light lg:border-r', activeId && 'hidden lg:block')}>
              <div className="h-[calc(100dvh-18rem)] min-h-[440px] overflow-y-auto lg:h-[calc(100dvh-16rem)]">
                <AdminConversationList conversations={filtered} activeId={activeId} loading={false} onSelect={(conversation) => setActiveId(conversation.id)} onBlockToggle={toggleBlock} />
              </div>
            </aside>
            <section className={cn('min-h-0', !activeId && 'hidden lg:block')}>
              <div className="h-[calc(100dvh-18rem)] min-h-[440px] lg:h-[calc(100dvh-16rem)]">
                <AdminChatPanel conversation={active} messages={messages} loading={false} onBack={() => setActiveId(null)} onBlockToggle={toggleBlock} />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
