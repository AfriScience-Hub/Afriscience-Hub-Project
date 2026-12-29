'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, Link2, Share2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { buildInstituteReviewLink, type ReviewListing } from '../reviewData';

interface ReviewLinkCardProps {
  listing: ReviewListing;
  /** Stable owner key used to personalise the link until backend signing exists. */
  ownerKey: string;
}

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to the legacy copy path.
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

export default function ReviewLinkCard({ listing, ownerKey }: ReviewLinkCardProps) {
  const [link, setLink] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // BACKEND: fetch the signed personalised link for this institute instead.
    setLink(buildInstituteReviewLink(listing.id, ownerKey, window.location.origin));
  }, [listing.id, ownerKey]);

  const handleCopy = async (silent = false) => {
    if (!link) return false;
    const ok = await writeClipboard(link);
    if (!ok) {
      toast.error('Could not copy the link. Please copy it manually.');
      return false;
    }
    if (!silent) {
      setCopied(true);
      toast.success('Review link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    }
    return true;
  };

  const handleShare = async () => {
    if (!link) return;
    const shareData = {
      title: `Review ${listing.name}`,
      text: `Share your experience with ${listing.name} on AfriScience Hub.`,
      url: link,
    };
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share(shareData);
        return;
      } catch (error) {
        if ((error as { name?: string })?.name === 'AbortError') return;
      }
    }
    const ok = await handleCopy(true);
    if (ok) {
      setCopied(true);
      toast.info('Direct sharing is not supported on this browser. The link was copied instead.');
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <section className="overflow-hidden rounded-xl border border-brand-navy-900/15 bg-gradient-to-br from-brand-navy-900 to-brand-navy-800 text-white shadow-sm">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/10 text-white">
              <Link2 className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-bold text-white">Review Link</h3>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                  <ShieldCheck className="h-3 w-3" /> Personalised
                </span>
              </div>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-white/70">
                Share this private link for <span className="font-semibold text-white">{listing.name}</span> with
                students, parents, partners, or alumni. Every review submitted through it appears under this
                Educational Institute listing.
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => handleCopy()}
              disabled={!link}
              className={cn(
                'inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-50 lg:flex-none',
                copied ? 'bg-emerald-500 text-white' : 'bg-white text-brand-navy-900 hover:bg-white/90',
              )}
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <button
              type="button"
              onClick={handleShare}
              disabled={!link}
              className="inline-flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-bold text-white transition-colors hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-50 lg:flex-none"
            >
              <Share2 className="h-4 w-4" /> Share
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-white/15 bg-black/20 px-3.5 py-2.5">
          <Link2 className="h-4 w-4 shrink-0 text-white/50" />
          <p className="flex-1 truncate font-mono text-xs text-white/80">
            {link || 'Generating personalised link...'}
          </p>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-white/60">
          Recipients get a star-rating and comment box. Registered users automatically have their name and
          profile picture added to the review. Guests enter their name and the initials become their display
          picture.
        </p>
      </div>
    </section>
  );
}
