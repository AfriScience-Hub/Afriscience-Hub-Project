'use client';

import { Search } from 'lucide-react';

interface PayoutSearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export default function PayoutSearchBar({ value, onChange }: PayoutSearchBarProps) {
  return (
    <div className="rounded-xl border border-neutral-gray-light bg-white p-3 shadow-sm">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-gray-medium" />
        <input
          type="text"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Search jobs, clients, or Invoice no."
          className="w-full rounded-lg border border-neutral-gray-light bg-white py-2.5 pl-10 pr-3 text-sm text-neutral-black outline-none focus:border-brand-navy-900 focus:ring-2 focus:ring-brand-navy-900/20"
        />
      </div>
    </div>
  );
}
