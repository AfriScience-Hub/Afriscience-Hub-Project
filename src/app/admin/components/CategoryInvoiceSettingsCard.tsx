'use client';

import { useEffect, useState } from 'react';
import { Save, Settings2 } from 'lucide-react';
import { toast } from 'sonner';

export interface CategoryInvoiceSettings {
  commissionPercent: number;
  taxPercent: number;
  processingFeePercent: number;
}

interface Props {
  title: string;
  settings: CategoryInvoiceSettings;
  onSave: (settings: CategoryInvoiceSettings) => void;
}

const FIELDS: { key: keyof CategoryInvoiceSettings; label: string; hint: string }[] = [
  { key: 'commissionPercent', label: 'Commission %', hint: 'Platform commission on new invoices.' },
  { key: 'taxPercent', label: 'Tax %', hint: 'Tax added before processing fees.' },
  { key: 'processingFeePercent', label: 'Processing fee %', hint: 'Payment provider processing fee.' },
];

/** Editable invoice settings block matching the scientist invoice ledger design. */
export default function CategoryInvoiceSettingsCard({ title, settings, onSave }: Props) {
  const [form, setForm] = useState({
    commissionPercent: String(settings.commissionPercent),
    taxPercent: String(settings.taxPercent),
    processingFeePercent: String(settings.processingFeePercent),
  });

  useEffect(() => {
    setForm({
      commissionPercent: String(settings.commissionPercent),
      taxPercent: String(settings.taxPercent),
      processingFeePercent: String(settings.processingFeePercent),
    });
  }, [settings]);

  const save = () => {
    const next: CategoryInvoiceSettings = {
      commissionPercent: Number(form.commissionPercent),
      taxPercent: Number(form.taxPercent),
      processingFeePercent: Number(form.processingFeePercent),
    };
    if (Object.values(next).some((value) => !Number.isFinite(value) || value < 0 || value > 100)) {
      toast.error('Each percentage must be between 0 and 100.');
      return;
    }
    onSave(next);
    toast.success('Invoice settings updated.');
  };

  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white p-5">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-purple-100 text-purple-600">
          <Settings2 className="h-4 w-4" />
        </span>
        <div>
          <h2 className="text-sm font-bold text-neutral-black">{title}</h2>
          <p className="mt-0.5 text-[11px] text-neutral-gray-medium">Snapshot values applied to newly created invoices.</p>
        </div>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="text-[11px] font-semibold text-neutral-gray-dark">{field.label}</span>
            <input
              type="text"
              inputMode="decimal"
              value={form[field.key]}
              onChange={(e) => setForm((current) => ({ ...current, [field.key]: e.target.value.replace(/^0+(?=\d)/, '') }))}
              className="mt-1 w-full rounded-lg border border-neutral-gray-light px-3 py-2 text-xs outline-none focus:ring-2 focus:ring-[#453DD8]"
            />
            <span className="mt-1 block text-[10px] text-neutral-gray-medium">{field.hint}</span>
          </label>
        ))}
      </div>

      <div className="mt-3 flex justify-end">
        <button onClick={save} className="inline-flex items-center gap-1.5 rounded-xl bg-[#453DD8] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#372fb5] cursor-pointer">
          <Save className="h-3.5 w-3.5" /> Save settings
        </button>
      </div>
    </div>
  );
}
