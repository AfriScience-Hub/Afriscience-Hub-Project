'use client';

import { MultiSelectField, SingleSelectField } from '@/app/dashboard/upload-new-listing/components/afro-innovation-listing/components/InnovationFormControls';
import { CURRENCIES } from '@/app/dashboard/upload-new-listing/data';
import {
  CENTER_CATEGORIES_BY_FIELD, CENTER_FIELDS, CENTER_OWNERSHIP_OPTIONS, CENTER_SERVICES,
  type AdminCentre, type CentreOtherFee, type CentreServiceFee,
} from '../data';
import { AddRowButton, inputCls, labelCls, RemoveButton, Section } from './CentreEditControls';

interface Props {
  value: AdminCentre;
  onChange: (value: AdminCentre) => void;
}

const emptyServiceFee: CentreServiceFee = { service: '', description: '', min: '', max: '', currency: 'USD' };
const emptyOtherFee: CentreOtherFee = { name: '', description: '', min: '', max: '', currency: 'USD' };

function Currency({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <select className={inputCls} value={value || 'USD'} onChange={(e) => onChange(e.target.value)}>
      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
    </select>
  );
}

/** Editable field, categories, ownership, services and fee tables. */
export default function CentreEditDetails({ value, onChange }: Props) {
  const set = (patch: Partial<AdminCentre>) => onChange({ ...value, ...patch });

  const fieldOptions = [...new Set([value.field, ...CENTER_FIELDS].filter(Boolean))];
  const categoryOptions = [
    ...new Set([
      ...(CENTER_CATEGORIES_BY_FIELD[value.field] || []),
      ...value.categories,
      'Other',
    ].filter(Boolean)),
  ];
  const ownershipOptions = [...new Set([value.ownership, ...CENTER_OWNERSHIP_OPTIONS].filter(Boolean))];
  const serviceOptions = [...new Set([...CENTER_SERVICES, ...value.services].filter(Boolean))];

  const patchServiceFee = (index: number, patch: Partial<CentreServiceFee>) => {
    set({ serviceFees: value.serviceFees.map((fee, i) => (i === index ? { ...fee, ...patch } : fee)) });
  };
  const patchOtherFee = (index: number, patch: Partial<CentreOtherFee>) => {
    set({ otherFees: value.otherFees.map((fee, i) => (i === index ? { ...fee, ...patch } : fee)) });
  };

  return (
    <Section title="Center Details">
      <SingleSelectField
        label="Field"
        placeholder="Select field"
        options={fieldOptions}
        value={value.field}
        onChange={(field) => set({ field, categories: [] })}
      />

      <MultiSelectField
        label="Categories"
        placeholder="Select categories"
        options={categoryOptions}
        value={value.categories}
        max={Math.max(categoryOptions.length, 1)}
        searchable
        onChange={(next) => {
          const categories = typeof next === 'function' ? next(value.categories) : next;
          set({ categories });
        }}
      />

      <SingleSelectField
        label="Ownership"
        placeholder="Select ownership"
        options={ownershipOptions}
        value={value.ownership}
        onChange={(ownership) => set({ ownership })}
      />

      <MultiSelectField
        label="Services"
        placeholder="Select services"
        options={serviceOptions}
        value={value.services}
        max={Math.max(serviceOptions.length, 1)}
        onChange={(next) => {
          const services = typeof next === 'function' ? next(value.services) : next;
          set({ services });
        }}
      />

      <div className="space-y-3 pt-2 border-t border-neutral-gray-light">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Service Fee</span>
          <AddRowButton label="Add service fee" onClick={() => set({ serviceFees: [...value.serviceFees, { ...emptyServiceFee, currency: 'USD' }] })} />
        </div>
        {value.serviceFees.map((fee, index) => (
          <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-neutral-black">Service fee {index + 1}</p>
              <RemoveButton onClick={() => set({ serviceFees: value.serviceFees.filter((_, i) => i !== index) })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <select
                className={inputCls}
                value={fee.service}
                onChange={(e) => patchServiceFee(index, { service: e.target.value })}
              >
                <option value="">Select service</option>
                {[...new Set([fee.service, ...value.services, ...CENTER_SERVICES].filter(Boolean))].map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                className={inputCls}
                value={fee.description}
                onChange={(e) => patchServiceFee(index, { description: e.target.value })}
                placeholder="Description"
              />
              <input
                className={inputCls}
                value={fee.min}
                onChange={(e) => patchServiceFee(index, { min: e.target.value })}
                placeholder="Minimum cost"
              />
              <input
                className={inputCls}
                value={fee.max}
                onChange={(e) => patchServiceFee(index, { max: e.target.value })}
                placeholder="Maximum cost"
              />
              <Currency value={fee.currency} onChange={(currency) => patchServiceFee(index, { currency })} />
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3 pt-2 border-t border-neutral-gray-light">
        <div className="flex items-center justify-between">
          <span className={labelCls}>Other Fees</span>
          <AddRowButton label="Add other fee" onClick={() => set({ otherFees: [...value.otherFees, { ...emptyOtherFee, currency: 'USD' }] })} />
        </div>
        {value.otherFees.map((fee, index) => (
          <div key={index} className="rounded-lg border border-neutral-gray-light p-3 space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-neutral-black">Other fee {index + 1}</p>
              <RemoveButton onClick={() => set({ otherFees: value.otherFees.filter((_, i) => i !== index) })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                className={inputCls}
                value={fee.name}
                onChange={(e) => patchOtherFee(index, { name: e.target.value })}
                placeholder="Fee name"
              />
              <input
                className={inputCls}
                value={fee.description}
                onChange={(e) => patchOtherFee(index, { description: e.target.value })}
                placeholder="Description"
              />
              <input
                className={inputCls}
                value={fee.min}
                onChange={(e) => patchOtherFee(index, { min: e.target.value })}
                placeholder="Minimum cost"
              />
              <input
                className={inputCls}
                value={fee.max}
                onChange={(e) => patchOtherFee(index, { max: e.target.value })}
                placeholder="Maximum cost"
              />
              <Currency value={fee.currency} onChange={(currency) => patchOtherFee(index, { currency })} />
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
