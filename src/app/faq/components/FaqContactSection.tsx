'use client';

import { Mail, MessageCircleQuestion } from 'lucide-react';

interface FaqContactSectionProps {
  number: string;
  supportEmail: string;
}

export default function FaqContactSection({ number, supportEmail }: FaqContactSectionProps) {
  return (
    <section id="contact" className="scroll-mt-24">
      <div className="flex flex-col gap-4 rounded-2xl border border-neutral-gray-light bg-white p-5 shadow-sm sm:flex-row sm:items-start md:p-6">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-navy-900 text-white">
          <MessageCircleQuestion className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <div className="flex items-baseline gap-2.5">
            <span className="font-mono text-[11px] font-bold tracking-wide text-brand-red-600">
              {number}
            </span>
            <h2 className="text-lg font-bold text-neutral-black">Still have questions?</h2>
          </div>
          <p className="mt-1.5 text-sm leading-7 text-neutral-gray-dark">
            Our support team is here to help you with anything not covered above. Email us at{' '}
            <a
              href={`mailto:${supportEmail}`}
              className="font-semibold text-brand-red-600 hover:underline"
            >
              {supportEmail}
            </a>{' '}
            and we&apos;ll get back to you.
          </p>
          <a
            href={`mailto:${supportEmail}`}
            className="mt-3 inline-flex items-center gap-2 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-navy-800"
          >
            <Mail className="h-3.5 w-3.5" /> Contact Support
          </a>
        </div>
      </div>
    </section>
  );
}
