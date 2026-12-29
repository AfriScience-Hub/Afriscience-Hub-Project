'use client';

import { useState } from 'react';
import { AlertTriangle, CheckCircle2, Clock, FlaskConical, Microscope } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { MandateCategoryId } from '@/lib/reviewMandates';
import type { ServiceJob, ServiceJobFilter } from '@/lib/serviceJobs';
import ServiceJobsTable, { type JobAction } from './ServiceJobsTable';

interface JobSectionProps {
  categoryId: MandateCategoryId;
  jobs: ServiceJob[];
  onAction: (job: ServiceJob, action: JobAction) => void;
}

const FILTERS: { id: ServiceJobFilter; label: string; icon: React.ReactNode }[] = [
  { id: 'in-progress', label: 'In Progress', icon: <Clock className="h-3.5 w-3.5" /> },
  { id: 'completed', label: 'Completed Jobs', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  { id: 'disputed', label: 'Disputed Jobs', icon: <AlertTriangle className="h-3.5 w-3.5" /> },
];

const STATUS_BY_FILTER: Record<ServiceJobFilter, ServiceJob['status']> = {
  'in-progress': 'In Progress',
  completed: 'Completed',
  disputed: 'Disputed',
};

export default function JobSection({ categoryId, jobs, onAction }: JobSectionProps) {
  const [filter, setFilter] = useState<ServiceJobFilter>('in-progress');
  const isScientist = categoryId === 'scientist';
  const title = isScientist ? 'Scientists & Technologists' : 'Specialist Centers';

  const counts: Record<ServiceJobFilter, number> = {
    'in-progress': jobs.filter((job) => job.status === 'In Progress').length,
    completed: jobs.filter((job) => job.status === 'Completed').length,
    disputed: jobs.filter((job) => job.status === 'Disputed').length,
  };
  const visible = jobs
    .filter((job) => job.status === STATUS_BY_FILTER[filter])
    .sort((a, b) => b.startDate.localeCompare(a.startDate));

  return (
    <section className="rounded-xl border border-neutral-gray-light bg-white shadow-sm">
      <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-red-50 text-brand-red-600">
            {isScientist ? <Microscope className="h-5 w-5" /> : <FlaskConical className="h-5 w-5" />}
          </div>
          <div>
            <h2 className="text-lg font-bold text-neutral-black">{title}</h2>
            <p className="mt-0.5 max-w-2xl text-xs leading-relaxed text-neutral-gray-medium">
              Track paid service jobs in progress, completed jobs awaiting client approval, and disputed
              jobs that need a response.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-neutral-gray-light px-5 pt-4">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((item) => {
            const active = filter === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={cn(
                  'inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors',
                  active
                    ? 'border-brand-red-600 bg-brand-red-600 text-white'
                    : 'border-neutral-gray-light bg-white text-neutral-gray-dark hover:border-brand-red-100 hover:bg-brand-red-50/50 hover:text-brand-red-700',
                )}
              >
                {item.icon}
                {item.label}
                <span
                  className={cn(
                    'ml-0.5 rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                    active ? 'bg-white/20 text-white' : 'bg-neutral-bg-light text-neutral-gray-medium',
                  )}
                >
                  {counts[item.id]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4">
        <ServiceJobsTable jobs={visible} filter={filter} onAction={onAction} />
      </div>
    </section>
  );
}
