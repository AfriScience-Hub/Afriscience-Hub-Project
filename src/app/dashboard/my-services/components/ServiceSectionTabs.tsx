'use client';

import { ClipboardCheck, FlaskConical, Microscope } from 'lucide-react';
import { cn } from '@/lib/utils';

export type ServiceSection = 'notices' | 'scientists' | 'centers';

interface ServiceSectionTabsProps {
  active: ServiceSection;
  onChange: (section: ServiceSection) => void;
  counts: Record<ServiceSection, number>;
}

const SECTIONS: { id: ServiceSection; label: string; icon: React.ReactNode }[] = [
  { id: 'notices', label: 'Completion Notice', icon: <ClipboardCheck className="h-4 w-4" /> },
  { id: 'scientists', label: 'Scientists & Technologists', icon: <Microscope className="h-4 w-4" /> },
  { id: 'centers', label: 'Specialist Centers', icon: <FlaskConical className="h-4 w-4" /> },
];

export default function ServiceSectionTabs({ active, onChange, counts }: ServiceSectionTabsProps) {
  return (
    <div className="flex flex-wrap gap-2 rounded-xl border border-neutral-gray-light bg-white p-3 shadow-sm">
      {SECTIONS.map((section) => {
        const isActive = active === section.id;
        return (
          <button
            key={section.id}
            type="button"
            onClick={() => onChange(section.id)}
            aria-pressed={isActive}
            className={cn(
              'inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-3 text-xs font-bold transition-colors sm:flex-none',
              isActive
                ? 'border-brand-red-600 bg-brand-red-600 text-white shadow-sm'
                : 'border-neutral-gray-light bg-white text-neutral-gray-dark hover:border-brand-red-100 hover:bg-brand-red-50/50 hover:text-brand-red-700',
            )}
          >
            {section.icon}
            <span>{section.label}</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                isActive ? 'bg-white/20 text-white' : 'bg-neutral-bg-light text-neutral-gray-medium',
              )}
            >
              {counts[section.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
