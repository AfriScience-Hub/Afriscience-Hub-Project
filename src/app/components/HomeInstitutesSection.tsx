'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, GraduationCap } from 'lucide-react';
import { toast } from 'sonner';
import { INSTITUTES } from '@/app/data/mockData';
import InstituteCard from '@/app/institutes/components/InstituteCard';

export function HomeInstitutesSection() {
  const [archivedIds, setArchivedIds] = useState<string[]>([]);

  const toggleArchive = (id: string) => {
    const archived = archivedIds.includes(id);
    toast.success(archived ? 'Removed from archive' : 'Added to archive');
    setArchivedIds((prev) =>
      archived ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="bg-neutral-bg-light py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col md:flex-row items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-neutral-black flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-brand-red-600" />
              Top Rated Educational Institutes
            </h2>
            <p className="text-slate-500">Discover leading educational centers globally, at all levels.</p>
          </div>
          <Link href="/institutes" className="flex items-center gap-1 text-brand-red-600 hover:underline">
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {INSTITUTES.slice(0, 3).map((inst) => (
            <InstituteCard
              key={inst.id}
              inst={inst}
              archived={archivedIds.includes(inst.id)}
              onToggleArchive={() => toggleArchive(inst.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
