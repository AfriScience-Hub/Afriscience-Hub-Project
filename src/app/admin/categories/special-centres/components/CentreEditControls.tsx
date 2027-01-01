'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export const inputCls =
  'w-full rounded-lg border border-neutral-gray-light px-3 py-2 text-sm focus:ring-1 focus:ring-brand-red-600 focus:border-brand-red-600';
export const labelCls = 'block text-[11px] font-semibold text-neutral-gray-medium uppercase mb-1';

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white p-4 space-y-4">
      <h3 className="text-sm font-bold text-neutral-black">{title}</h3>
      {children}
    </div>
  );
}

export function RemoveButton({ onClick, label = 'Remove' }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="shrink-0 cursor-pointer rounded-lg p-1.5 text-red-400 hover:bg-red-50 hover:text-red-600"
    >
      <X className="h-3.5 w-3.5" />
    </button>
  );
}

export function AddRowButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-dashed border-neutral-gray-light px-3 py-1.5 text-xs font-semibold text-neutral-gray-dark hover:bg-neutral-bg-light"
    >
      <Plus className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

interface BulletInputProps {
  label: string;
  items: string[];
  setItems: (items: string[]) => void;
  placeholder: string;
}

/** Add-format list used for scopes and engagement policies. */
export function BulletInput({ label, items, setItems, placeholder }: BulletInputProps) {
  const [input, setInput] = useState('');
  const add = () => {
    const text = input.trim();
    if (text && !items.includes(text)) {
      setItems([...items, text]);
      setInput('');
    }
  };

  return (
    <div className="rounded-lg border border-dashed border-neutral-gray-light p-4">
      <label className="mb-2 block text-sm font-medium text-neutral-black">{label}</label>
      {items.length > 0 && (
        <div className="mb-3 space-y-1.5">
          {items.map((item, index) => (
            <div key={`${item}-${index}`} className="flex items-start gap-2 text-sm text-neutral-black">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red-600" />
              <span className="flex-1 break-words">{item}</span>
              <RemoveButton onClick={() => setItems(items.filter((_, i) => i !== index))} />
            </div>
          ))}
        </div>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
          placeholder={placeholder}
          className={`${inputCls} flex-1`}
        />
        <button
          type="button"
          onClick={add}
          disabled={!input.trim()}
          className="flex cursor-pointer items-center gap-1 rounded-lg bg-brand-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-red-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> Add
        </button>
      </div>
    </div>
  );
}

/** Converts an uploaded file into a data URL so previews survive modal changes. */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
