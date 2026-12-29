'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  fetchConversations,
  fetchMessages,
  markConversationRead,
  sendMessage,
  type ChatMessage,
  type Conversation,
} from '@/lib/conversations';
import {
  fetchScientistConversations,
  fetchScientistMessages,
  markScientistConversationRead,
  sendScientistMessage,
} from '@/lib/scientistConversations';
import { useAuth } from '@/app/context/AuthContext';
import {
  markConversationDeleted,
  readBlockedConversationIds,
  readDeletedConversationIds,
  setConversationBlocked,
} from '@/lib/messageSafety';
import { cn } from '@/lib/utils';
import ChatPanel from './components/ChatPanel';
import ConversationList from './components/ConversationList';
import MessagesEmptyState from './components/MessagesEmptyState';
import MessagesModals from './components/MessagesModals';
import MessagesToolbar from './components/MessagesToolbar';
import { submitConversationReport } from './messageReport';
import { DEMO_CONVERSATION, DEMO_MESSAGES } from './demoConversation';

export default function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [listingFilter, setListingFilter] = useState('all');
  const [conversationSearch, setConversationSearch] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [markingId, setMarkingId] = useState<string | null>(null);
  const [blockedIds, setBlockedIds] = useState<string[]>([]);
  const [deletedIds, setDeletedIds] = useState<string[]>([]);
  const [reportTarget, setReportTarget] = useState<Conversation | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Conversation | null>(null);
  const messagesRequestRef = useRef(0);
  const activeIdRef = useRef<string | null>(null);
  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);
  useEffect(() => {
    setBlockedIds(readBlockedConversationIds());
    setDeletedIds(readDeletedConversationIds());
  }, []);
  const loadConversations = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const [innovationResult, scientistResult] = await Promise.allSettled([
        fetchConversations(),
        fetchScientistConversations(),
      ]);
      const innovationRows = innovationResult.status === 'fulfilled' ? innovationResult.value : [];
      const scientistRows = scientistResult.status === 'fulfilled' ? scientistResult.value : [];

      if (innovationResult.status === 'rejected' && scientistResult.status === 'rejected') {
        throw innovationResult.reason;
      }

      const rows = [...innovationRows, ...scientistRows].sort((a, b) => {
        const aTime = a.lastMessageAt ? new Date(a.lastMessageAt).getTime() : 0;
        const bTime = b.lastMessageAt ? new Date(b.lastMessageAt).getTime() : 0;
        return bTime - aTime;
      });
      setConversations(rows);
    } catch (error: any) {
      setConversations([]);
      setLoadError(error?.message || 'Failed to load conversations.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    void loadConversations();
  }, [loadConversations]);
  const allConversations = useMemo(() => {
    const base = conversations.length > 0 ? conversations : [DEMO_CONVERSATION];
    return base.filter((conversation) => !deletedIds.includes(conversation.id));
  }, [conversations, deletedIds]);
  const filteredConversations = useMemo(() => {
    let rows = listingFilter === 'all'
      ? allConversations
      : allConversations.filter((conversation) => conversation.listingType === listingFilter);
    const term = conversationSearch.trim().toLowerCase();
    if (term) {
      rows = rows.filter((conversation) =>
        [
          conversation.participantName,
          conversation.listingName,
          conversation.listingTypeLabel,
          conversation.lastMessage,
        ].some((value) => value?.toLowerCase().includes(term)),
      );
    }
    return rows;
  }, [allConversations, listingFilter, conversationSearch]);

  const activeConversation = useMemo(
    () => allConversations.find((conversation) => conversation.id === activeId) ?? null,
    [allConversations, activeId],
  );

  const activeMessages = activeConversation?.isDemo ? DEMO_MESSAGES : messages;
  const activeBlocked = activeConversation
    ? blockedIds.includes(activeConversation.id) || Boolean(activeConversation.blocked)
    : false;

  const markRead = useCallback(async (conversation: Conversation, notify = true, messageId?: string) => {
    if (conversation.isDemo || conversation.unreadCount === 0) return;
    setMarkingId(conversation.id);
    try {
      if (conversation.source === 'scientist') {
        await markScientistConversationRead(conversation.id, messageId);
      } else {
        await markConversationRead(conversation.id, messageId);
      }
      setConversations((previous) => previous.map((item) => (
        item.id === conversation.id ? { ...item, unreadCount: 0 } : item
      )));
      if (activeIdRef.current === conversation.id) {
        setMessages((previous) => previous.map((item) => (
          item.isMine ? item : { ...item, read: true }
        )));
      }
      if (notify) toast.success('Conversation marked as read');
    } catch (error: any) {
      if (notify) toast.error(error?.message || 'Failed to mark conversation as read');
    } finally {
      setMarkingId(null);
    }
  }, []);

  const loadMessages = useCallback(async (conversation: Conversation) => {
    if (conversation.isDemo) return;
    const requestId = ++messagesRequestRef.current;
    setMessagesLoading(true);
    setMessages([]);
    try {
      const rows = conversation.source === 'scientist'
        ? await fetchScientistMessages(conversation.id, conversation.participantId)
        : await fetchMessages(conversation.id, conversation.participantId);
      if (requestId !== messagesRequestRef.current) return;
      setMessages(rows);
      if (conversation.unreadCount > 0) {
        void markRead(conversation, false, rows[rows.length - 1]?.id);
      }
    } catch (error: any) {
      if (requestId !== messagesRequestRef.current) return;
      toast.error(error?.message || 'Failed to load messages');
    } finally {
      if (requestId === messagesRequestRef.current) setMessagesLoading(false);
    }
  }, [markRead]);

  const handleSelect = (conversation: Conversation) => {
    setActiveId(conversation.id);
    if (conversation.isDemo) {
      messagesRequestRef.current += 1;
      setMessages([]);
      setMessagesLoading(false);
      return;
    }
    void loadMessages(conversation);
  };
  const handleFilterChange = (value: string) => {
    messagesRequestRef.current += 1;
    setListingFilter(value);
    setActiveId(null);
    setMessages([]);
    setMessagesLoading(false);
  };
  const handleSend = async (text: string) => {
    if (!activeConversation || activeConversation.isDemo) return;
    setSending(true);
    try {
      const sent = activeConversation.source === 'scientist'
        ? await sendScientistMessage(activeConversation.id, text, activeConversation.participantId)
        : await sendMessage(activeConversation.id, text, activeConversation.participantId);
      setMessages((previous) => [...previous, sent]);
      setConversations((previous) => previous.map((conversation) => (
        conversation.id === activeConversation.id
          ? {
            ...conversation,
            lastMessage: text,
            lastMessageAt: sent.createdAt,
            lastMessageSenderId: sent.senderId,
          }
          : conversation
      )));
    } catch (error: any) {
      toast.error(error?.message || 'Failed to send message');
      throw error;
    } finally {
      setSending(false);
    }
  };
  const handleCallUser = (conversation: Conversation) => {
    const phone = conversation.participantPhone?.replace(/[^\d+]/g, '');
    if (!phone) {
      toast.error('No phone number is available for this user.');
      return;
    }
    toast.info(`Calling ${conversation.participantName}...`);
    window.location.href = `tel:${phone}`;
  };
  const handleToggleBlock = (conversation: Conversation) => {
    const nextBlocked = !(blockedIds.includes(conversation.id) || Boolean(conversation.blocked));
    setBlockedIds(setConversationBlocked(conversation.id, nextBlocked));
    toast.success(nextBlocked ? `${conversation.participantName} has been blocked.` : `${conversation.participantName} has been unblocked.`);
  };
  const handleSubmitReport = (note: string) => {
    if (!reportTarget) return;
    submitConversationReport(reportTarget, note, user);
    setReportTarget(null);
    toast.success('Report submitted. Thank you for your feedback.');
  };
  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setDeletedIds(markConversationDeleted(deleteTarget.id));
    if (activeId === deleteTarget.id) {
      messagesRequestRef.current += 1;
      setActiveId(null);
      setMessages([]);
      setMessagesLoading(false);
    }
    toast.success('Conversation deleted.');
    setDeleteTarget(null);
  };
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-neutral-black">Messages</h2>
        <p className="mt-0.5 text-sm text-neutral-gray-medium">View and continue your conversations</p>
      </div>

      {loadError && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-brand-red-200 bg-brand-red-50 px-4 py-3 text-sm text-brand-red-800">
          <span>{loadError} Showing the conversation preview below.</span>
          <button
            type="button"
            onClick={() => void loadConversations()}
            className="rounded-md border border-brand-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-brand-red-700 hover:bg-brand-red-100"
          >
            Try again
          </button>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-neutral-gray-light bg-white shadow-sm">
        <MessagesToolbar
          chatCount={filteredConversations.length}
          listingFilter={listingFilter}
          searchTerm={conversationSearch}
          loading={loading}
          activeId={activeId}
          onFilterChange={handleFilterChange}
          onSearchChange={setConversationSearch}
          onRefresh={() => void loadConversations()}
        />

        {loading ? (
          <div className="flex min-h-[420px] items-center justify-center text-sm text-neutral-gray-medium">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-brand-red-600" />
            Loading conversations...
          </div>
        ) : allConversations.length === 0 ? (
          <MessagesEmptyState />
        ) : (
          <div className="lg:grid lg:grid-cols-[340px_minmax(0,1fr)] xl:grid-cols-[370px_minmax(0,1fr)]">
            <aside className={cn(
              'min-h-0 border-neutral-gray-light lg:border-r',
              activeId && 'hidden lg:block',
            )}>
              <div className="h-[calc(100dvh-19rem)] min-h-[440px] overflow-y-auto lg:h-[calc(100dvh-17rem)]">
                <ConversationList
                  conversations={filteredConversations}
                  activeId={activeId}
                  loading={false}
                  markingId={markingId}
                  onSelect={handleSelect}
                  onMarkRead={(conversation) => void markRead(conversation)}
                />
              </div>
            </aside>

            <section className={cn('min-h-0', !activeId && 'hidden lg:block')}>
              <div className="h-[calc(100dvh-19rem)] min-h-[440px] lg:h-[calc(100dvh-17rem)]">
                <ChatPanel
                  conversation={activeConversation}
                  messages={activeMessages}
                  loading={messagesLoading}
                  sending={sending}
                  markingRead={markingId === activeConversation?.id}
                  blocked={activeBlocked}
                  onBack={() => setActiveId(null)}
                  onSend={handleSend}
                  onMarkRead={() => {
                    if (activeConversation) {
                      void markRead(activeConversation, true, messages[messages.length - 1]?.id);
                    }
                  }}
                  onCallUser={() => {
                    if (activeConversation) handleCallUser(activeConversation);
                  }}
                  onReport={() => {
                    if (activeConversation) setReportTarget(activeConversation);
                  }}
                  onToggleBlock={() => {
                    if (activeConversation) handleToggleBlock(activeConversation);
                  }}
                  onDelete={() => {
                    if (activeConversation) setDeleteTarget(activeConversation);
                  }}
                />
              </div>
            </section>
          </div>
        )}
      </div>

      <MessagesModals
        reportTarget={reportTarget}
        deleteTarget={deleteTarget}
        onCloseReport={() => setReportTarget(null)}
        onSubmitReport={handleSubmitReport}
        onCloseDelete={() => setDeleteTarget(null)}
        onConfirmDelete={handleConfirmDelete}
      />
    </div>
  );
}
