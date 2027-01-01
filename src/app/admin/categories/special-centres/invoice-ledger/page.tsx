'use client';

import CategoryInvoiceLedger from '@/app/admin/components/CategoryInvoiceLedger';
import { ADMIN_CENTRES } from '../data';

export default function CentreInvoiceLedgerPage() {
  return (
    <CategoryInvoiceLedger
      title="Specialist Centre Invoice Ledger"
      breadcrumbLabel="Specialist Centres"
      backHref="/admin/categories/special-centres/all"
      entityLabel="Centre"
      showPaymentFilters
      hideActions
      settlementHeading
      netLabel="Center Net"
      groups={[{
        id: 'centres',
        label: 'Specialist Centres',
        settings: { commissionPercent: 10, taxPercent: 7.5, processingFeePercent: 1.5 },
        listings: ADMIN_CENTRES.map((centre) => ({
          id: centre.id,
          name: centre.name,
          image: centre.image,
          email: centre.email,
        })),
      }]}
    />
  );
}
