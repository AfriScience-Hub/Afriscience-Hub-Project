'use client';

import Image from 'next/image';
import { FileText, ImagePlus, Upload, X } from 'lucide-react';
import { MultiSelectField } from '@/app/dashboard/upload-new-listing/components/afro-innovation-listing/components/InnovationFormControls';
import WorkHoursSelector from '@/app/dashboard/upload-new-listing/components/WorkHoursSelector';
import { RESPONSE_TIMES, WORK_DAYS, type AdminCentre } from '../data';
import { inputCls, labelCls, readFileAsDataUrl, Section } from './CentreEditControls';

interface Props {
  value: AdminCentre;
  onChange: (value: AdminCentre) => void;
}

function isImageSource(src: string): boolean {
  return !/^data:application\/(pdf|msword|vnd)/i.test(src) && !/\.(pdf|docx?|xlsx?|pptx?)(\?.*)?$/i.test(src);
}

/** Editable response time, work days/hours and uploadable media gallery. */
export default function CentreEditMedia({ value, onChange }: Props) {
  const set = (patch: Partial<AdminCentre>) => onChange({ ...value, ...patch });
  const media = value.media ?? [];

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    const urls = await Promise.all(Array.from(files).map(readFileAsDataUrl));
    set({ media: [...media, ...urls] });
  };

  return (
    <Section title="Center Highlight &amp; Media Gallery">
      <label className="block">
        <span className={labelCls}>Response Time</span>
        <select
          className={inputCls}
          value={value.responseTime}
          onChange={(e) => set({ responseTime: e.target.value })}
        >
          <option value="">Select response time</option>
          {[...new Set([value.responseTime, ...RESPONSE_TIMES].filter(Boolean))].map((option) => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      </label>

      <MultiSelectField
        label="Work Days"
        placeholder="Select work days"
        options={[...WORK_DAYS]}
        value={value.workDays}
        max={WORK_DAYS.length}
        onChange={(next) => {
          const workDays = typeof next === 'function' ? next(value.workDays) : next;
          set({ workDays });
        }}
      />

      <div>
        <span className={labelCls}>Work Hours</span>
        <WorkHoursSelector entries={value.workHours} onChange={(workHours) => set({ workHours })} />
      </div>

      <div className="space-y-3 pt-2 border-t border-neutral-gray-light">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className={labelCls}>Media Gallery</span>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-brand-red-300 px-3 py-1.5 text-xs font-medium text-brand-red-600 hover:bg-brand-red-50">
            <input
              type="file"
              accept="image/*,video/*,.pdf"
              multiple
              className="hidden"
              onChange={(e) => {
                void upload(e.target.files);
                e.target.value = '';
              }}
            />
            <Upload className="h-3.5 w-3.5" /> Upload Media
          </label>
        </div>

        {media.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-neutral-gray-light py-8 text-neutral-gray-medium">
            <ImagePlus className="h-7 w-7 mb-2" />
            <p className="text-xs">Upload images or media for the gallery.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {media.map((src, index) => (
              <div key={index} className="relative h-24 overflow-hidden rounded-lg border border-neutral-gray-light bg-neutral-bg-light">
                {isImageSource(src) ? (
                  <Image src={src} alt={`Media ${index + 1}`} fill sizes="200px" className="object-cover" unoptimized />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <FileText className="h-7 w-7 text-neutral-gray-medium" />
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => set({ media: media.filter((_, i) => i !== index) })}
                  aria-label="Remove media"
                  className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-white hover:bg-black/80 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Section>
  );
}
