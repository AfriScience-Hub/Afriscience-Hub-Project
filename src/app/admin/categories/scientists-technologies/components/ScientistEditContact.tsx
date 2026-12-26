'use client';

import type { AdminScientist } from '../data';
import {
  AddRowButton, inputCls, labelCls, RemoveButton, Section,
} from './ScientistEditControls';

interface Props {
  value: AdminScientist;
  onChange: (value: AdminScientist) => void;
}

/** Editable contact details and social links for the admin edit form. */
export default function ScientistEditContact({ value, onChange }: Props) {
  const set = (patch: Partial<AdminScientist>) => onChange({ ...value, ...patch });
  const socials = value.socials ?? [];
  const patchSocial = (index: number, change: Partial<{ platform: string; link: string }>) => {
    set({ socials: socials.map((s, i) => (i === index ? { ...s, ...change } : s)) });
  };

  return (
    <Section title="Contact Information">
      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className={labelCls}>E-mail</span>
          <input type="email" className={inputCls} value={value.email} onChange={(e) => set({ email: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Phone Number</span>
          <input className={inputCls} value={value.phone} onChange={(e) => set({ phone: e.target.value })} />
        </label>
        <label className="block sm:col-span-2">
          <span className={labelCls}>Website</span>
          <input className={inputCls} value={value.website} onChange={(e) => set({ website: e.target.value })} placeholder="https://..." />
        </label>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Social Handles</span>
          <AddRowButton
            label="Add social link"
            onClick={() => set({ socials: [...socials, { platform: '', link: '' }] })}
          />
        </div>
        {socials.map((social, index) => (
          <div key={index} className="grid sm:grid-cols-[160px_1fr_auto] gap-2 items-center">
            <input
              className={inputCls}
              value={social.platform}
              onChange={(e) => patchSocial(index, { platform: e.target.value })}
              placeholder="Platform (e.g. LinkedIn)"
            />
            <input
              className={inputCls}
              value={social.link}
              onChange={(e) => patchSocial(index, { link: e.target.value })}
              placeholder="https://..."
            />
            <RemoveButton onClick={() => set({ socials: socials.filter((_, i) => i !== index) })} />
          </div>
        ))}
      </div>
    </Section>
  );
}
