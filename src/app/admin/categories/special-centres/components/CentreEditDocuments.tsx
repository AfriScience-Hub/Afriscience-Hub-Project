'use client';

import { Upload } from 'lucide-react';
import ScientistDocumentGallery from '@/app/admin/categories/scientists-technologies/components/ScientistDocumentGallery';
import { YEARS } from '@/app/dashboard/upload-new-listing/data';
import type { AdminCentre, CentreAchievement, CentreDocument } from '../data';
import {
  AddRowButton, BulletInput, inputCls, labelCls, readFileAsDataUrl, RemoveButton, Section,
} from './CentreEditControls';

interface Props {
  value: AdminCentre;
  onChange: (value: AdminCentre) => void;
}

const emptyCert: CentreDocument = { name: '', issuer: '', year: '', document: '' };
const emptyAward: CentreAchievement = { title: '', description: '', issuer: '', year: '', document: '' };

/** File picker that converts a certificate/award document into a previewable URL. */
function DocumentPicker({ onPick }: { onPick: (url: string) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-brand-red-300 px-3 py-2 text-xs font-medium text-brand-red-600 hover:bg-brand-red-50">
      <input
        type="file"
        accept=".pdf,image/*"
        className="hidden"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file) onPick(await readFileAsDataUrl(file));
          e.target.value = '';
        }}
      />
      <Upload className="h-3.5 w-3.5" /> Upload / replace file
    </label>
  );
}

/** Editable scopes, policies, certifications and achievements. */
export default function CentreEditDocuments({ value, onChange }: Props) {
  const set = (patch: Partial<AdminCentre>) => onChange({ ...value, ...patch });

  const patchCert = (index: number, patch: Partial<CentreDocument>) => {
    set({ certifications: value.certifications.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  };
  const patchAward = (index: number, patch: Partial<CentreAchievement>) => {
    set({ achievements: value.achievements.map((item, i) => (i === index ? { ...item, ...patch } : item)) });
  };

  return (
    <Section title="Scopes, Policies, Licenses &amp; Achievements">
      <BulletInput
        label="Scopes"
        items={value.scopes}
        setItems={(scopes) => set({ scopes })}
        placeholder="e.g. PCR & Genetic Sequencing"
      />
      <BulletInput
        label="Engagement Policies"
        items={value.policies}
        setItems={(policies) => set({ policies })}
        placeholder="e.g. Results are delivered within 24-48 hours"
      />

      <div className="space-y-3 pt-2 border-t border-neutral-gray-light">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Licenses &amp; Certifications</span>
          <AddRowButton label="Add license / certification" onClick={() => set({ certifications: [...value.certifications, { ...emptyCert }] })} />
        </div>
        {value.certifications.map((item, index) => (
          <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-neutral-black">License / Certification {index + 1}</p>
              <RemoveButton onClick={() => set({ certifications: value.certifications.filter((_, i) => i !== index) })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input className={inputCls} value={item.name} onChange={(e) => patchCert(index, { name: e.target.value })} placeholder="Certificate name" />
              <input className={inputCls} value={item.issuer} onChange={(e) => patchCert(index, { issuer: e.target.value })} placeholder="Issued by" />
              <select className={inputCls} value={item.year} onChange={(e) => patchCert(index, { year: e.target.value })}>
                <option value="">Year</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
              <input className={inputCls} value={item.document} onChange={(e) => patchCert(index, { document: e.target.value })} placeholder="Document URL" />
            </div>
            <DocumentPicker onPick={(document) => patchCert(index, { document })} />
            {item.document.trim() && (
              <ScientistDocumentGallery
                items={[{ id: `cert-${index}`, name: item.name || 'Certificate', issuer: item.issuer, year: item.year, document: item.document }]}
              />
            )}
          </div>
        ))}
      </div>

      <div className="space-y-3 pt-2 border-t border-neutral-gray-light">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Achievements &amp; Honorary Awards</span>
          <AddRowButton label="Add achievement / award" onClick={() => set({ achievements: [...value.achievements, { ...emptyAward }] })} />
        </div>
        {value.achievements.map((item, index) => (
          <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-neutral-black">Achievement / Award {index + 1}</p>
              <RemoveButton onClick={() => set({ achievements: value.achievements.filter((_, i) => i !== index) })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input className={inputCls} value={item.title} onChange={(e) => patchAward(index, { title: e.target.value })} placeholder="Award title" />
              <input className={inputCls} value={item.issuer} onChange={(e) => patchAward(index, { issuer: e.target.value })} placeholder="Issued by" />
              <select className={inputCls} value={item.year} onChange={(e) => patchAward(index, { year: e.target.value })}>
                <option value="">Year</option>
                {YEARS.map((y) => <option key={y}>{y}</option>)}
              </select>
              <input className={inputCls} value={item.document} onChange={(e) => patchAward(index, { document: e.target.value })} placeholder="Document URL" />
              <input
                className={`${inputCls} sm:col-span-2`}
                value={item.description}
                onChange={(e) => patchAward(index, { description: e.target.value })}
                placeholder="Short description"
              />
            </div>
            <DocumentPicker onPick={(document) => patchAward(index, { document })} />
            {item.document.trim() && (
              <ScientistDocumentGallery
                items={[{ id: `award-${index}`, name: item.title || 'Achievement', issuer: item.issuer, year: item.year, document: item.document }]}
              />
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}
