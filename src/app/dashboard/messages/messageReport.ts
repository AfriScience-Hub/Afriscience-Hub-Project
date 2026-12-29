import type { Conversation } from '@/lib/conversations';
import { addFeedbackReport } from '@/lib/feedbackReports';

const FEEDBACK_TYPE_BY_LISTING: Record<string, string> = {
  INSTITUTE: 'Educational Institutes',
  SCIENTIST_TECHNOLOGIST: 'Scientists & Technologies',
  SPECIAL_CENTER: 'Specialist Centers',
  AFRO_INNOVATION: 'Afro-Innovations',
};

export interface ReportReporter {
  name?: string;
  email?: string;
  avatar?: string;
}

/** Submits a reported conversation into the shared admin Feedback store. */
export function submitConversationReport(
  conversation: Conversation,
  note: string,
  reporter?: ReportReporter | null,
) {
  return addFeedbackReport({
    title: `Reported conversation with ${conversation.participantName}`,
    type: FEEDBACK_TYPE_BY_LISTING[conversation.listingType] || 'Afro-Innovations',
    message: note,
    listingName: conversation.listingName,
    conversationId: conversation.id,
    user: {
      name: reporter?.name || 'Guest User',
      email: reporter?.email || 'guest@afrisciencehub.com',
      avatar: reporter?.avatar,
    },
  });
}
