'use client';

import { SOCIAL_PLATFORMS } from '@/app/dashboard/upload-new-listing/components/specialist-center-listing/data';
import { WORLD_COUNTRIES, type AdminCentre } from '../data';
import { AddRowButton, inputCls, labelCls, RemoveButton, Section } from './CentreEditControls';

interface Props {
  value: AdminCentre;
  onChange: (value: AdminCentre) => void;
}

const emptySocial = { platform: 'LinkedIn', link: '' };

/** Editable identity, contact and social fields for a specialist center. */
export default function CentreEditIdentity({ value, onChange }: Props) {
  const set = (patch: Partial<AdminCentre>) => onChange({ ...value, ...patch });
  const socials = value.socials ?? [];
  const patchSocial = (index: number, change: Partial<{ platform: string; link: string }>) => {
    set({ socials: socials.map((s, i) => (i === index ? { ...s, ...change } : s)) });
  };

  return (
    <Section title="Center Identity">
      <label className="block">
        <span className={labelCls}>Center Name</span>
        <input className={inputCls} value={value.name} onChange={(e) => set({ name: e.target.value })} />
      </label>
      <label className="block">
        <span className={labelCls}>Center Motto</span>
        <input className={inputCls} value={value.motto} onChange={(e) => set({ motto: e.target.value })} />
      </label>
      <label className="block">
        <span className={labelCls}>Center Description</span>
        <textarea rows={4} className={inputCls} value={value.description} onChange={(e) => set({ description: e.target.value })} />
      </label>
      <label className="block">
        <span className={labelCls}>Center Address</span>
        <input className={inputCls} value={value.address} onChange={(e) => set({ address: e.target.value })} />
      </label>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <span className={labelCls}>Country</span>
          <select className={inputCls} value={value.country} onChange={(e) => set({ country: e.target.value })}>
            <option value="">Select Country</option>
            {[...new Set([value.country, ...WORLD_COUNTRIES].filter(Boolean))].map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>State/Region</span>
          <input className={inputCls} value={value.city} onChange={(e) => set({ city: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Phone</span>
          <input className={inputCls} value={value.phone} onChange={(e) => set({ phone: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>E-mail</span>
          <input type="email" className={inputCls} value={value.email} onChange={(e) => set({ email: e.target.value })} />
        </label>
        <label className="block sm:col-span-2">
          <span className={labelCls}>Website</span>
          <input className={inputCls} value={value.website} onChange={(e) => set({ website: e.target.value })} />
        </label>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Social Handles</span>
          <AddRowButton label="Add social handle" onClick={() => set({ socials: [...socials, { ...emptySocial }] })} />
        </div>
        {socials.map((social, index) => (
          <div key={index} className="grid sm:grid-cols-[160px_1fr_auto] gap-2 items-center">
            <select
              className={inputCls}
              value={social.platform}
              onChange={(e) => patchSocial(index, { platform: e.target.value })}
            >
              {[...new Set([social.platform, ...SOCIAL_PLATFORMS].filter(Boolean))].map((platform) => (
                <option key={platform} value={platform}>{platform}</option>
              ))}
            </select>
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

      <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-neutral-gray-light">
        <label className="block">
          <span className={labelCls}>Submitted By</span>
          <input className={inputCls} value={value.submittedBy} onChange={(e) => set({ submittedBy: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Submitter E-mail</span>
          <input className={inputCls} value={value.submitterEmail} onChange={(e) => set({ submitterEmail: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Published By</span>
          <input className={inputCls} value={value.publishedBy ?? ''} onChange={(e) => set({ publishedBy: e.target.value })} />
        </label>
        <label className="block">
          <span className={labelCls}>Subscription</span>
          <select
            className={inputCls}
            value={value.subscription}
            onChange={(e) => set({ subscription: e.target.value as AdminCentre['subscription'] })}
          >
            <option>Free Plan</option>
            <option>Pro Plan</option>
          </select>
        </label>
        <label className="block">
          <span className={labelCls}>Rating</span>
          <input
            type="number"
            min={0}
            max={5}
            step={0.1}
            className={inputCls}
            value={value.rating}
            onChange={(e) => set({ rating: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Bookings</span>
          <input
            type="number"
            min={0}
            className={inputCls}
            value={value.bookings}
            onChange={(e) => set({ bookings: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Views</span>
          <input
            type="number"
            min={0}
            className={inputCls}
            value={value.views}
            onChange={(e) => set({ views: Number(e.target.value) || 0 })}
          />
        </label>
        <label className="block">
          <span className={labelCls}>Shares</span>
          <input
            type="number"
            min={0}
            className={inputCls}
            value={value.shares}
            onChange={(e) => set({ shares: Number(e.target.value) || 0 })}
          />
        </label>
      </div>
    </Section>
  );
}
