'use client';

import Image from 'next/image';
import { SCIENTIST_TITLES, type AdminScientist } from '../data';
import { inputCls, labelCls, Section } from './ScientistEditControls';

interface Props {
  value: AdminScientist;
  onChange: (value: AdminScientist) => void;
}

function ImageField({ label, value, onUrl }: { label: string; value?: string; onUrl: (value: string) => void }) {
  return (
    <div className="space-y-2">
      <span className={labelCls}>{label}</span>
      <div className="flex items-center gap-3">
        {value ? (
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-neutral-gray-light bg-neutral-bg-light">
            <Image src={value} alt={label} fill sizes="56px" className="object-cover" />
          </div>
        ) : null}
        <input className={inputCls} value={value ?? ''} onChange={(e) => onUrl(e.target.value)} placeholder="Image URL" />
      </div>
    </div>
  );
}

/** Editable identity/basic profile fields shown in the admin detail modal. */
export default function ScientistEditIdentity({ value, onChange }: Props) {
  const set = (patch: Partial<AdminScientist>) => onChange({ ...value, ...patch });

  return (
    <Section title="Scientist Identity">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className={labelCls}>Title</span>
          <select className={inputCls} value={value.honorific ?? ''} onChange={(e) => set({ honorific: e.target.value })}>
            <option value="">Select Title</option>
            {SCIENTIST_TITLES.map((title) => <option key={title} value={title}>{title}</option>)}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Name</span>
          <input className={inputCls} value={value.name} onChange={(e) => set({ name: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Field</span>
          <input className={inputCls} value={value.field} onChange={(e) => set({ field: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Professional Title</span>
          <input className={inputCls} value={value.title} onChange={(e) => set({ title: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Location</span>
          <input className={inputCls} value={value.location} onChange={(e) => set({ location: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Country</span>
          <input className={inputCls} value={value.country} onChange={(e) => set({ country: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>City / State</span>
          <input className={inputCls} value={value.city} onChange={(e) => set({ city: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Submitted By</span>
          <input className={inputCls} value={value.submittedBy} onChange={(e) => set({ submittedBy: e.target.value })} />
        </label>
        <label className="block sm:col-span-2">
          <span className={labelCls}>Submitter E-mail</span>
          <input className={inputCls} value={value.submitterEmail} onChange={(e) => set({ submitterEmail: e.target.value })} />
        </label>
      </div>

      <ImageField label="Profile Image" value={value.profileImage} onUrl={(profileImage) => set({ profileImage, image: profileImage || value.image })} />
      <ImageField label="Background Image" value={value.backgroundImage} onUrl={(backgroundImage) => set({ backgroundImage })} />

      <label className="block">
        <span className={labelCls}>Short Bio</span>
        <textarea rows={4} className={inputCls} value={value.bio} onChange={(e) => set({ bio: e.target.value })} />
      </label>

      <label className="block">
        <span className={labelCls}>Reason (unpublish / rejection)</span>
        <textarea rows={2} className={inputCls} value={value.reason ?? ''} onChange={(e) => set({ reason: e.target.value })} />
      </label>
    </Section>
  );
}
