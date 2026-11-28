'use client';

import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import CategoryMessagesView from '@/app/admin/components/CategoryMessagesView';
import { ADMIN_CENTRES } from '../data';

export default function CentreMessagesPage() {
  const listings = ADMIN_CENTRES.map((centre) => ({
    id: centre.id,
    name: centre.name,
    image: centre.image,
    owner: centre.submittedBy,
    email: centre.submitterEmail,
  }));

  return (
    <Suspense fallback={<div className="flex min-h-[440px] items-center justify-center text-sm text-neutral-gray-medium"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading messages...</div>}>
      <CategoryMessagesView
        title="Specialist Centre Conversations"
        subtitle="Review conversations between users and specialist centres."
        breadcrumbLabel="Specialist Centres"
        backHref="/admin/categories/special-centres/all"
        basePath="/admin/categories/special-centres/messages"
        filterParam="centreId"
        filterNameParam="centreName"
        listingTypeLabel="Specialist Centre"
        listings={listings}
      />
    </Suspense>
  );
}
