'use client';

import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import CategoryMessagesView from '@/app/admin/components/CategoryMessagesView';
import { ADMIN_SCHOOLS } from '../data';
import { ADMIN_UNIVERSITIES } from '../universities-data';

export default function InstituteMessagesPage() {
  const listings = [
    ...ADMIN_SCHOOLS.map((school) => ({
      id: school.id,
      name: school.name,
      image: school.image,
      owner: school.submittedBy,
      email: school.submitterEmail,
    })),
    ...ADMIN_UNIVERSITIES.map((university) => ({
      id: university.id,
      name: university.name,
      image: university.image,
      owner: university.submittedBy,
      email: university.submitterEmail,
    })),
  ];

  return (
    <Suspense fallback={<div className="flex min-h-[440px] items-center justify-center text-sm text-neutral-gray-medium"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading messages...</div>}>
      <CategoryMessagesView
        title="Educational Institute Conversations"
        subtitle="Review conversations between users and schools or universities."
        breadcrumbLabel="Educational Institutes"
        backHref="/admin/categories/institutes/all"
        basePath="/admin/categories/institutes/messages"
        filterParam="instituteId"
        filterNameParam="instituteName"
        listingTypeLabel="Educational Institute"
        listings={listings}
      />
    </Suspense>
  );
}
