'use client';

import CategoryInvoiceLedger from '@/app/admin/components/CategoryInvoiceLedger';
import { ADMIN_SCHOOLS } from '../data';
import { ADMIN_UNIVERSITIES } from '../universities-data';

export default function InstituteInvoiceLedgerPage() {
  return (
    <CategoryInvoiceLedger
      title="Educational Institute Invoice Ledger"
      breadcrumbLabel="Educational Institutes"
      backHref="/admin/categories/institutes/all"
      entityLabel="Institute"
      groups={[
        {
          id: 'primary-secondary',
          label: 'Primary & Secondary',
          settings: { commissionPercent: 8, taxPercent: 7.5, processingFeePercent: 1.5 },
          listings: ADMIN_SCHOOLS.map((school) => ({
            id: school.id,
            name: school.name,
            image: school.image,
            email: school.email,
          })),
        },
        {
          id: 'university',
          label: 'Universities',
          settings: { commissionPercent: 10, taxPercent: 7.5, processingFeePercent: 1.5 },
          listings: ADMIN_UNIVERSITIES.map((university) => ({
            id: university.id,
            name: university.name,
            image: university.image,
            email: university.email,
          })),
        },
      ]}
    />
  );
}
