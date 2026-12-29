'use client';

import { useEffect } from 'react';
import { AlertTriangle, CheckCircle2, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ConfirmTone = 'primary' | 'success' | 'danger';

interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
  onConfirm: () => void;
  onCancel: () => void;
}

const TONE_STYLES: Record<ConfirmTone, { icon: string; button: string }> = {
  primary: {
    icon: 'bg-brand-navy-900/10 text-brand-navy-900',
    button: 'bg-brand-navy-900 hover:bg-brand-navy-800',
  },
  success: {
    icon: 'bg-emerald-50 text-emerald-600',
    button: 'bg-emerald-600 hover:bg-emerald-700',
  },
  danger: {
    icon: 'bg-red-50 text-brand-red-600',
    button: 'bg-brand-red-600 hover:bg-brand-red-700',
  },
};

export default function ConfirmModal({
  title,
  message,
  confirmLabel = 'Yes, I am sure',
  cancelLabel = 'No, go back',
  tone = 'primary',
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const styles = TONE_STYLES[tone];
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'danger' ? AlertTriangle : HelpCircle;

  return (
    <div
      className="fixed inset-0 z-[85] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      onClick={onCancel}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-modal-title"
        className="w-full max-w-md rounded-2xl bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3 p-6">
          <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-xl', styles.icon)}>
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <h3 id="confirm-modal-title" className="text-base font-bold text-neutral-black">
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-neutral-gray-dark">{message}</p>
          </div>
        </div>
        <div className="flex justify-end gap-2.5 border-t border-neutral-gray-light px-6 py-4">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-xl border border-neutral-gray-light bg-white px-4 py-2.5 text-xs font-semibold text-neutral-gray-dark transition-colors hover:bg-neutral-bg-light"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              'cursor-pointer rounded-xl px-5 py-2.5 text-xs font-bold text-white transition-colors',
              styles.button,
            )}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
