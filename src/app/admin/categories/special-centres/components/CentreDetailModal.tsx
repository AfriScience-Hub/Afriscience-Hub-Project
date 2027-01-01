'use client';

import { useEffect, useState } from 'react';
import { X, Pencil, EyeOff } from 'lucide-react';
import CentreDetailSections from './CentreDetailSections';
import CentreEditForm from './CentreEditForm';
import type { AdminCentre, SubmissionStatus } from '../data';

interface Props {
  centre: AdminCentre | null;
  open: boolean;
  onClose: () => void;
  onApprove?: (c: AdminCentre) => void;
  onReject?: (c: AdminCentre) => void;
  /** Optional publish toggle, supplied by the All Centers table. */
  onTogglePublish?: (c: AdminCentre) => void;
  /** Persists edits made inside the modal. */
  onSave?: (c: AdminCentre) => void;
}

const STATUS_TONE: Record<SubmissionStatus, string> = {
  'Pending Review': 'bg-amber-50 text-amber-700',
  Approved: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-red-50 text-red-700',
  Published: 'bg-emerald-50 text-emerald-700',
};

/** Full record for one specialist center, opened via the row Action menu. */
export default function CentreDetailModal({ centre, open, onClose, onTogglePublish, onSave }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<AdminCentre | null>(centre);

  useEffect(() => {
    if (open && centre) {
      setDraft(centre);
      setEditing(false);
    }
  }, [open, centre]);

  if (!open || !centre) return null;

  const shown = draft ?? centre;
  const isPublished = shown.listingStatus === 'Published';

  const save = () => {
    if (draft) onSave?.(draft);
    setEditing(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-neutral-bg-light rounded-2xl shadow-2xl w-full max-w-4xl my-8 flex flex-col max-h-[90vh]">
        <div className="px-6 py-4 bg-white rounded-t-2xl border-b border-neutral-gray-light flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-neutral-black truncate">{centre.name}</h2>
            <p className="text-xs text-neutral-gray-medium">
              {editing
                ? 'Editing center details'
                : `Submitted on ${centre.submittedOn} ${centre.submittedTime}`}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {!editing && onSave && (
              <button
                type="button"
                onClick={() => { setDraft(centre); setEditing(true); }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-gray-light bg-white px-3 py-1.5 text-xs font-semibold hover:bg-neutral-bg-light cursor-pointer"
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
            )}
            <button onClick={onClose} className="h-9 w-9 rounded-full bg-neutral-bg-light hover:bg-neutral-gray-light flex items-center justify-center cursor-pointer shrink-0">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {editing && draft ? (
            <CentreEditForm value={draft} onChange={setDraft} />
          ) : (
            <CentreDetailSections centre={centre} />
          )}
        </div>

        <div className="px-6 py-4 bg-white rounded-b-2xl border-t border-neutral-gray-light flex items-center justify-between shrink-0 gap-3">
          <button onClick={onClose} className="px-4 py-2 rounded-xl border border-neutral-gray-light text-xs font-semibold hover:bg-neutral-bg-light cursor-pointer">
            Close
          </button>
          <div className="flex items-center gap-2">
            {editing ? (
              <>
                <button
                  onClick={() => { setDraft(centre); setEditing(false); }}
                  className="px-4 py-2 rounded-xl border border-neutral-gray-light text-xs font-semibold hover:bg-neutral-bg-light cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  onClick={save}
                  className="px-4 py-2 rounded-xl bg-[#453DD8] text-white text-xs font-semibold hover:bg-[#3a33c0] cursor-pointer"
                >
                  Save Changes
                </button>
              </>
            ) : (
              <>
                <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${STATUS_TONE[centre.status]}`}>{centre.status}</span>
                <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light px-3 py-1.5 text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-wide text-neutral-gray-medium">Published</p>
                  <p className={`text-xs font-bold ${isPublished ? 'text-emerald-600' : 'text-red-600'}`}>
                    {isPublished ? 'Published' : 'Unpublished'}
                  </p>
                </div>
                {onTogglePublish && (
                  <button
                    onClick={() => { onTogglePublish(centre); onClose(); }}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#453DD8] text-white text-xs font-semibold hover:bg-[#3a33c0] cursor-pointer"
                  >
                    <EyeOff className="h-3.5 w-3.5" /> {isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
