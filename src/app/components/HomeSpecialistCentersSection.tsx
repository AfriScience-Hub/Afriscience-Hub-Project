'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Microscope } from 'lucide-react';
import { toast } from 'sonner';
import { SPECIALIST_CENTERS } from '@/app/data/mockData';
import CenterCard from '@/app/specialist-centers/components/CenterCard';

export function HomeSpecialistCentersSection() {
  const [archivedIds, setArchivedIds] = useState<string[]>([]);

  const toggleArchive = (id: string) => {
    const archived = archivedIds.includes(id);
    toast.success(archived ? 'Removed from archive' : 'Added to archive');
    setArchivedIds((prev) =>
      archived ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="container mx-auto px-4 md:px-6 lg:px-8 py-16">
      <div className="mb-8 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-black flex items-center gap-2">
            <Microscope className="h-6 w-6 text-brand-red-600" />
            Specialist Centers
          </h2>
          <p className="text-slate-500">Discover specialized hubs for different science and technology fields.</p>
        </div>
        <Link href="/specialist-centers" className="flex items-center gap-1 text-brand-red-600 hover:underline">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {SPECIALIST_CENTERS.slice(0, 3).map((center) => (
          <CenterCard
            key={center.id}
            center={center}
            archivedIds={archivedIds}
            onToggleArchive={toggleArchive}
          />
        ))}
      </div>
    </section>
  );
}
