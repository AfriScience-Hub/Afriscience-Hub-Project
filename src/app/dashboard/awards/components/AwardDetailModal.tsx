'use client';

import Image from 'next/image';
import { Gift, Play, ZoomIn, Download, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getTypeColor, getTypeIcon, getPositionStyle, getPositionLabel, usesMedal, isHighTierSponsor } from '@/app/awards/data';
import PreviewModal from '@/app/awards/components/PreviewModal';
import { useState } from 'react';

type AwardWinner = {
  id: string;
  name: string;
  type: string;
  image: string;
  country: string;
  year: number;
  rewards: string[];
  certificate: string;
  badgeImage?: string;
  awardPresentation?: string;
  competition?: string;
  category?: string;
  level?: string;
  position?: number;
  donationAmount?: number;
  tier?: string;
  socialLinks?: Record<string, string>;
  workSummary?: string;
  workMedia?: string[];
};

type AwardDetailModalProps = {
  award: AwardWinner | null;
  onClose: () => void;
};

async function handleDownload(url: string, filename: string) {
  const extension = url.match(/\.(png|jpe?g|webp|gif)(?:\?|$)/i)?.[1] || 'jpg';
  const safeName = filename.includes('.') ? filename : `${filename}.${extension}`;

  const triggerDownload = (href: string, openInNewTab = false) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = safeName;
    if (openInNewTab) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  try {
    const response = await fetch(url, { mode: 'cors' });
    if (!response.ok) throw new Error(`Download failed with status ${response.status}`);
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    triggerDownload(objectUrl);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    // Fallback for hosts that do not allow cross-origin downloads.
    triggerDownload(url, true);
  }
}

export default function AwardDetailModal({ award, onClose }: AwardDetailModalProps) {
  const [preview, setPreview] = useState<{ title: string; url: string } | null>(null);

  if (!award) return null;

  const isDeveloper = award.type === 'Developers Award';
  const isCompetition = award.type === 'Competitions Award';
  const isDonation = award.type === 'Donations Award';
  const isSponsor = award.type === 'Sponsorships Award';
  const TypeIcon = getTypeIcon(award.type);
  const isMedal = usesMedal(award.type);
  const isVideoCompetition = award.competition === 'Afri \u2013 Anime' || award.competition === 'Afri \u2013 Presentations';

  const showMagazineFeature = isDonation && (award.donationAmount ?? 0) > 500;
  const showDonationAwardPresentation = isDonation && (award.donationAmount ?? 0) > 2500;
  const showAwardPresentation = !isDonation || showDonationAwardPresentation;

  return (
    <>
      <div className="fixed inset-0 z-70 flex items-center justify-center bg-black/60 p-4">
        <div className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-lg bg-white shadow-2xl">
          <div className="flex items-start justify-between gap-4 border-b border-[#d8dfeb] px-6 py-5">
            <div>
              <h2 className="text-lg font-bold text-[#172235] lg:text-xl">Award Details</h2>
              <p className="text-xs text-[#97a4b9] lg:text-sm">Winner profile and award information</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer text-[#56657b] transition hover:text-[#172235]"
            >
              <X className="h-8 w-8" />
            </button>
          </div>

          <div className="space-y-6 px-6 py-5">
            <section className="grid gap-5 rounded-lg border border-[#d9e1ec] p-4 md:grid-cols-[180px_1fr]">
              <div className="relative aspect-square overflow-hidden rounded-lg">
                <Image
                  src={award.image}
                  alt={award.name}
                  fill
                  sizes="180px"
                  className="object-cover"
                />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className={cn("inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold", getTypeColor(award.type))}>
                    <TypeIcon className="h-3 w-3" />{award.type}
                  </span>
                  {isCompetition && award.position && (
                    <span className={cn("px-2 py-0.5 rounded-full text-[10px] font-bold", getPositionStyle(award.position))}>
                      {getPositionLabel(award.position)}
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-[#172235]">{award.name}</h3>
                <div className="mt-3 grid gap-2 text-sm text-[#55657b] sm:grid-cols-2">
                  {isCompetition && award.competition && (
                    <p><span className="font-semibold text-[#172235]">Competition:</span> {award.competition}</p>
                  )}
                  {isCompetition && award.category && (
                    <p><span className="font-semibold text-[#172235]">Category:</span> {award.category}</p>
                  )}
                  <p><span className="font-semibold text-[#172235]">Country:</span> {award.country}</p>
                  <p><span className="font-semibold text-[#172235]">Year:</span> {award.year}</p>
                </div>
              </div>
            </section>

            <section className="rounded-lg border border-[#d9e1ec] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#ff3b30]">Rewards</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {award.rewards
                  .filter(r => {
                    if (isDonation && r === 'Feature in Annual Donor Magazine') return showMagazineFeature;
                    if (isSponsor && r === 'Homepage Feature') return isHighTierSponsor(award.tier);
                    return true;
                  })
                  .map((r, i) => (
                    <span key={i} className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1 rounded-full">
                      <Gift className="h-3 w-3" />{r}
                    </span>
                  ))}
              </div>
            </section>

            <section className="rounded-lg border border-[#d9e1ec] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#ff3b30]">Honorary Awards</p>
              <div className="mt-3 grid grid-cols-3 gap-4">
                {award.badgeImage && (
                  <div className="relative flex flex-col items-center gap-2 p-3 pt-10 rounded-xl border border-neutral-gray-light hover:border-amber-300 hover:bg-amber-50 transition-colors group">
                    <button
                      type="button"
                      onClick={() => setPreview({ title: isMedal ? 'Medal' : 'Badge', url: award.badgeImage! })}
                      className="absolute left-2 top-2 cursor-pointer rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-100"
                      aria-label={`Preview ${isMedal ? 'medal' : 'badge'}`}
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(award.badgeImage!, isMedal ? 'Medal' : 'Badge')}
                      className="absolute right-2 top-2 cursor-pointer rounded-md p-1 text-brand-navy-900 transition-colors hover:bg-brand-red-50 hover:text-brand-red-600"
                      aria-label={`Download ${isMedal ? 'medal' : 'badge'}`}
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreview({ title: isMedal ? 'Medal' : 'Badge', url: award.badgeImage! })}
                      className="flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <div className="relative w-20 h-20">
                        <Image src={award.badgeImage} alt={isMedal ? 'Medal' : 'Badge'} fill className="rounded-full object-cover group-hover:scale-110 transition-transform" />
                      </div>
                      <span className="text-xs font-medium text-neutral-gray-dark">{isMedal ? 'Medal' : 'Badge'}</span>
                    </button>
                  </div>
                )}
                <div className="relative flex flex-col items-center gap-2 p-3 pt-10 rounded-xl border border-neutral-gray-light hover:border-amber-300 hover:bg-amber-50 transition-colors group">
                  <button
                    type="button"
                    onClick={() => setPreview({ title: 'Certificate of Recognition', url: award.certificate })}
                    className="absolute left-2 top-2 cursor-pointer rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-100"
                    aria-label="Preview certificate"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownload(award.certificate, 'Certificate')}
                    className="absolute right-2 top-2 cursor-pointer rounded-md p-1 text-brand-navy-900 transition-colors hover:bg-brand-red-50 hover:text-brand-red-600"
                    aria-label="Download certificate"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreview({ title: 'Certificate of Recognition', url: award.certificate })}
                    className="flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <div className="relative w-20 h-20">
                      <Image src={award.certificate} alt="Certificate" fill className="rounded object-cover group-hover:scale-110 transition-transform" />
                    </div>
                    <span className="text-xs font-medium text-neutral-gray-dark">Certificate</span>
                  </button>
                </div>
                {showAwardPresentation && award.awardPresentation && (
                  <div className="relative flex flex-col items-center gap-2 p-3 pt-10 rounded-xl border border-neutral-gray-light hover:border-amber-300 hover:bg-amber-50 transition-colors group">
                    <button
                      type="button"
                      onClick={() => setPreview({ title: 'Award Presentation', url: award.awardPresentation! })}
                      className="absolute left-2 top-2 cursor-pointer rounded-md p-1 text-amber-500 transition-colors hover:bg-amber-100"
                      aria-label="Preview award presentation"
                    >
                      <ZoomIn className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDownload(award.awardPresentation!, 'Award_Presentation')}
                      className="absolute right-2 top-2 cursor-pointer rounded-md p-1 text-brand-navy-900 transition-colors hover:bg-brand-red-50 hover:text-brand-red-600"
                      aria-label="Download award presentation"
                    >
                      <Download className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreview({ title: 'Award Presentation', url: award.awardPresentation! })}
                      className="flex flex-col items-center gap-2 cursor-pointer"
                    >
                      <div className="relative w-20 h-20">
                        <Image src={award.awardPresentation} alt="Award Presentation" fill className="rounded object-cover group-hover:scale-110 transition-transform" />
                      </div>
                      <span className="text-xs font-medium text-neutral-gray-dark">Award Presentation</span>
                    </button>
                  </div>
                )}
              </div>
            </section>

            {!isDeveloper && award.workSummary && (
              <section className="rounded-lg border border-[#d9e1ec] p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[#ff3b30]">Work Summary</p>
                <p className="mt-2 text-sm leading-6 text-[#55657b]">{award.workSummary}</p>
                {isCompetition && (
                  <button className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#0f2542] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#17355d]">
                    {isVideoCompetition && <Play className="h-4 w-4" />}
                    View Work
                  </button>
                )}
              </section>
            )}

          </div>

          <div className="flex justify-end border-t border-[#d8dfeb] bg-[#f7f9fc] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer rounded-md border border-[#d8dfeb] bg-white px-4 py-2 text-sm font-semibold text-[#172235]"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <PreviewModal isOpen={!!preview} onClose={() => setPreview(null)} imageUrl={preview?.url || ''} title={preview?.title || ''} />
    </>
  );
}
