'use client';

import type { Achievement, AdminScientist, Credential } from '../data';
import {
  AddRowButton, BulletInput, inputCls, labelCls, RemoveButton, Section,
} from './ScientistEditControls';
import ScientistDocumentGallery from './ScientistDocumentGallery';

interface Props {
  value: AdminScientist;
  onChange: (value: AdminScientist) => void;
}

function CredentialList({
  items,
  onChange,
}: {
  items: Credential[];
  onChange: (items: Credential[]) => void;
}) {
  const patch = (index: number, change: Partial<Credential>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={labelCls}>Certifications &amp; Degrees</span>
        <AddRowButton
          label="Add certification"
          onClick={() => onChange([...items, { name: '', issuer: '', year: '', document: '' }])}
        />
      </div>
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-black">Certification {index + 1}</p>
            <RemoveButton onClick={() => onChange(items.filter((_, i) => i !== index))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block"><span className={labelCls}>Name</span>
              <input className={inputCls} value={item.name} onChange={(e) => patch(index, { name: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Issuer</span>
              <input className={inputCls} value={item.issuer} onChange={(e) => patch(index, { issuer: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Year</span>
              <input className={inputCls} value={item.year} onChange={(e) => patch(index, { year: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Document URL</span>
              <input className={inputCls} value={item.document ?? ''} onChange={(e) => patch(index, { document: e.target.value })} placeholder="Uploaded file URL" />
            </label>
          </div>
          {item.document?.trim() && (
            <ScientistDocumentGallery
              items={[{ id: `cred-${index}`, name: item.name || 'Certificate', issuer: item.issuer, year: item.year, document: item.document }]}
            />
          )}
        </div>
      ))}
    </div>
  );
}

function AchievementList({
  items,
  onChange,
}: {
  items: Achievement[];
  onChange: (items: Achievement[]) => void;
}) {
  const patch = (index: number, change: Partial<Achievement>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={labelCls}>Major Achievements &amp; Awards</span>
        <AddRowButton
          label="Add achievement"
          onClick={() => onChange([...items, { title: '', description: '', issuer: '', year: '', document: '' }])}
        />
      </div>
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-black">Achievement {index + 1}</p>
            <RemoveButton onClick={() => onChange(items.filter((_, i) => i !== index))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block"><span className={labelCls}>Title</span>
              <input className={inputCls} value={item.title} onChange={(e) => patch(index, { title: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Issuer</span>
              <input className={inputCls} value={item.issuer ?? ''} onChange={(e) => patch(index, { issuer: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Year</span>
              <input className={inputCls} value={item.year ?? ''} onChange={(e) => patch(index, { year: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Document URL</span>
              <input className={inputCls} value={item.document ?? ''} onChange={(e) => patch(index, { document: e.target.value })} placeholder="Uploaded file URL" />
            </label>
            <label className="block sm:col-span-2"><span className={labelCls}>Description</span>
              <textarea rows={2} className={inputCls} value={item.description} onChange={(e) => patch(index, { description: e.target.value })} />
            </label>
          </div>
          {item.document?.trim() && (
            <ScientistDocumentGallery
              items={[{ id: `ach-${index}`, name: item.title || 'Achievement', issuer: item.issuer, year: item.year, document: item.document }]}
            />
          )}
        </div>
      ))}
    </div>
  );
}

/** Editable degree certificates, certifications and achievements. */
export default function ScientistEditCredentials({ value, onChange }: Props) {
  const set = (patch: Partial<AdminScientist>) => onChange({ ...value, ...patch });

  return (
    <Section title="Certifications, Degrees &amp; Achievements">
      <BulletInput
        label="Degree Certificates"
        items={value.degreeDocuments ?? (value.degreeDocument ? [value.degreeDocument] : [])}
        setItems={(degreeDocuments) => set({ degreeDocuments, degreeDocument: degreeDocuments[0] })}
        placeholder="Paste the uploaded degree certificate URL"
      />
      {(value.degreeDocuments?.length || value.degreeDocument) ? (
        <ScientistDocumentGallery
          items={(value.degreeDocuments ?? (value.degreeDocument ? [value.degreeDocument] : [])).map((document, index) => ({
            id: `degree-${index}`,
            name: `Degree Certificate ${index + 1}`,
            document,
          }))}
        />
      ) : null}
      <CredentialList items={value.certifications} onChange={(certifications) => set({ certifications })} />
      <AchievementList items={value.achievements} onChange={(achievements) => set({ achievements })} />
    </Section>
  );
}
