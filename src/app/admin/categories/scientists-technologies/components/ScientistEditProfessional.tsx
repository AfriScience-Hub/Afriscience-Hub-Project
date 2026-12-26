'use client';

import type { AdminScientist, OtherFee, ServiceCost } from '../data';
import { AddRowButton, BulletInput, inputCls, labelCls, RemoveButton, Section } from './ScientistEditControls';

interface Props {
  value: AdminScientist;
  onChange: (value: AdminScientist) => void;
}

function ServiceCostList({ items, onChange }: { items: ServiceCost[]; onChange: (items: ServiceCost[]) => void }) {
  const patch = (index: number, change: Partial<ServiceCost>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={labelCls}>Service Costs</span>
        <AddRowButton label="Add service cost" onClick={() => onChange([...items, { service: '', range: '' }])} />
      </div>
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-black">Service cost {index + 1}</p>
            <RemoveButton onClick={() => onChange(items.filter((_, i) => i !== index))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block"><span className={labelCls}>Service</span>
              <input className={inputCls} value={item.service} onChange={(e) => patch(index, { service: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Description</span>
              <input className={inputCls} value={item.description ?? ''} onChange={(e) => patch(index, { description: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Minimum</span>
              <input className={inputCls} value={item.min ?? ''} onChange={(e) => patch(index, { min: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Maximum</span>
              <input className={inputCls} value={item.max ?? ''} onChange={(e) => patch(index, { max: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Currency</span>
              <input className={inputCls} value={item.currency ?? ''} onChange={(e) => patch(index, { currency: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Range (display fallback)</span>
              <input className={inputCls} value={item.range} onChange={(e) => patch(index, { range: e.target.value })} />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

function OtherFeeList({ items, onChange }: { items: OtherFee[]; onChange: (items: OtherFee[]) => void }) {
  const patch = (index: number, change: Partial<OtherFee>) => {
    onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)));
  };
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className={labelCls}>Other Charges</span>
        <AddRowButton label="Add other charge" onClick={() => onChange([...items, { name: '', amount: '' }])} />
      </div>
      {items.map((item, index) => (
        <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-neutral-black">Other charge {index + 1}</p>
            <RemoveButton onClick={() => onChange(items.filter((_, i) => i !== index))} />
          </div>
          <div className="grid sm:grid-cols-2 gap-2">
            <label className="block"><span className={labelCls}>Name</span>
              <input className={inputCls} value={item.name} onChange={(e) => patch(index, { name: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Service</span>
              <input className={inputCls} value={item.service ?? ''} onChange={(e) => patch(index, { service: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Description</span>
              <input className={inputCls} value={item.description ?? ''} onChange={(e) => patch(index, { description: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Amount</span>
              <input className={inputCls} value={item.amount} onChange={(e) => patch(index, { amount: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Minimum</span>
              <input className={inputCls} value={item.min ?? ''} onChange={(e) => patch(index, { min: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Maximum</span>
              <input className={inputCls} value={item.max ?? ''} onChange={(e) => patch(index, { max: e.target.value })} />
            </label>
            <label className="block"><span className={labelCls}>Currency</span>
              <input className={inputCls} value={item.currency ?? ''} onChange={(e) => patch(index, { currency: e.target.value })} />
            </label>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Editable professional details, costs, highlights and gallery. */
export default function ScientistEditProfessional({ value, onChange }: Props) {
  const set = (patch: Partial<AdminScientist>) => onChange({ ...value, ...patch });
  const highlights = value.highlights ?? { responseTime: '', workDays: [], startHours: '', endHours: '' };
  const setHighlight = (patch: Partial<NonNullable<AdminScientist['highlights']>>) =>
    set({ highlights: { ...highlights, ...patch } });

  return (
    <Section title="Professional Details">
      <BulletInput label="Professions" items={value.professions} setItems={(professions) => set({ professions })} placeholder="e.g. Research Scientist" />
      <BulletInput label="Degrees" items={value.degrees} setItems={(degrees) => set({ degrees })} placeholder="e.g. PhD in Chemistry" />
      <BulletInput label="Services" items={value.services} setItems={(services) => set({ services })} placeholder="e.g. Laboratory analysis" />
      <BulletInput label="Specialized Scopes" items={value.scopes} setItems={(scopes) => set({ scopes })} placeholder="e.g. Drug discovery" />
      <BulletInput label="Engagement Policies" items={value.policies} setItems={(policies) => set({ policies })} placeholder="e.g. 48-hour cancellation notice" />

      <ServiceCostList items={value.serviceCost} onChange={(serviceCost) => set({ serviceCost })} />
      <OtherFeeList items={value.otherFees} onChange={(otherFees) => set({ otherFees })} />

      <div className="rounded-lg border border-neutral-gray-light p-4 space-y-3">
        <p className={labelCls}>Professional Highlight</p>
        <label className="block"><span className={labelCls}>Response Time</span>
          <input className={inputCls} value={highlights.responseTime} onChange={(e) => setHighlight({ responseTime: e.target.value })} />
        </label>
        <BulletInput
          label="Work Days"
          items={highlights.workDays}
          setItems={(workDays) => setHighlight({ workDays })}
          placeholder="e.g. Monday"
        />
        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block"><span className={labelCls}>Start Hours</span>
            <input className={inputCls} value={highlights.startHours} onChange={(e) => setHighlight({ startHours: e.target.value })} placeholder="09:00" />
          </label>
          <label className="block"><span className={labelCls}>End Hours</span>
            <input className={inputCls} value={highlights.endHours} onChange={(e) => setHighlight({ endHours: e.target.value })} placeholder="17:00" />
          </label>
        </div>
      </div>

      <BulletInput
        label="Media Gallery URLs"
        items={value.media ?? []}
        setItems={(media) => set({ media })}
        placeholder="https://..."
      />
    </Section>
  );
}
