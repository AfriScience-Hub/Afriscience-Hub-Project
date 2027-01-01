'use client';

import type { AdminCentre } from '../data';
import CentreEditIdentity from './CentreEditIdentity';
import CentreEditDetails from './CentreEditDetails';
import CentreEditDocuments from './CentreEditDocuments';
import CentreEditMedia from './CentreEditMedia';

interface Props {
  value: AdminCentre;
  onChange: (value: AdminCentre) => void;
}

/** Full inline admin edit form for a specialist center listing. */
export default function CentreEditForm({ value, onChange }: Props) {
  return (
    <div className="space-y-6">
      <CentreEditIdentity value={value} onChange={onChange} />
      <CentreEditDetails value={value} onChange={onChange} />
      <CentreEditDocuments value={value} onChange={onChange} />
      <CentreEditMedia value={value} onChange={onChange} />
    </div>
  );
}
