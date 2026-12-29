'use client';

import type { Conversation } from '@/lib/conversations';
import ConfirmModal from '../../my-services/components/ConfirmModal';
import ReportMessageModal from './ReportMessageModal';

interface MessagesModalsProps {
  reportTarget: Conversation | null;
  deleteTarget: Conversation | null;
  onCloseReport: () => void;
  onSubmitReport: (note: string) => void;
  onCloseDelete: () => void;
  onConfirmDelete: () => void;
}

export default function MessagesModals({
  reportTarget,
  deleteTarget,
  onCloseReport,
  onSubmitReport,
  onCloseDelete,
  onConfirmDelete,
}: MessagesModalsProps) {
  return (
    <>
      {reportTarget && (
        <ReportMessageModal
          conversation={reportTarget}
          onClose={onCloseReport}
          onSubmit={onSubmitReport}
        />
      )}

      {deleteTarget && (
        <ConfirmModal
          title="Delete Message"
          message={`Delete this conversation with ${deleteTarget.participantName}? This action cannot be undone.`}
          confirmLabel="Delete Message"
          cancelLabel="Cancel"
          tone="danger"
          onConfirm={onConfirmDelete}
          onCancel={onCloseDelete}
        />
      )}
    </>
  );
}
