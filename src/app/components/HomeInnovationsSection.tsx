'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { toast } from 'sonner';
import { INNOVATIONS } from '@/app/data/mockData';
import InnovationCard from '@/app/innovations/components/InnovationCard';
import { ImagePreviewModal } from '@/app/innovations/components/InnovationHelpers';

export function HomeInnovationsSection() {
  const [archivedIds, setArchivedIds] = useState<string[]>([]);
  const [preview, setPreview] = useState<{ src: string; alt: string } | null>(null);

  const toggleArchive = (id: string) => {
    const archived = archivedIds.includes(id);
    toast.success(archived ? 'Removed from archive' : 'Added to archive');
    setArchivedIds((prev) =>
      archived ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  return (
    <section className="container mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <div className="mb-8 flex flex-col md:flex-row items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-neutral-black flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-brand-red-600" />
            Trending Innovations
          </h2>
          <p className="text-slate-500">Discover ground-breaking solutions developed by African minds to solve global challenges.</p>
        </div>
        <Link href="/innovations" className="flex items-center gap-1 text-brand-red-600 hover:underline">
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {INNOVATIONS.slice(0, 3).map((inn) => (
          <InnovationCard
            key={inn.id}
            inn={inn}
            archived={archivedIds.includes(inn.id)}
            onToggleArchive={() => toggleArchive(inn.id)}
            onPreview={(src, alt) => setPreview({ src, alt })}
          />
        ))}
      </div>

      {preview && (
        <ImagePreviewModal
          src={preview.src}
          alt={preview.alt}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}
