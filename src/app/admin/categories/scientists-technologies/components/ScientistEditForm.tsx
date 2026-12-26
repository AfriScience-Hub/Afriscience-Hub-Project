'use client';

import type { AdminScientist } from '../data';
import ScientistEditIdentity from './ScientistEditIdentity';
import ScientistEditProfessional from './ScientistEditProfessional';
import ScientistEditCredentials from './ScientistEditCredentials';
import ScientistEditContact from './ScientistEditContact';

interface Props {
  value: AdminScientist;
  onChange: (value: AdminScientist) => void;
}

/**
 * Full inline edit form shown inside the scientist detail modal. Composes
 * identity, professional, credentials and contact sections so every user
 * entry is editable by the admin.
 */
export default function ScientistEditForm({ value, onChange }: Props) {
  return (
    <div className="space-y-6">
      <ScientistEditIdentity value={value} onChange={onChange} />
      <ScientistEditProfessional value={value} onChange={onChange} />
      <ScientistEditCredentials value={value} onChange={onChange} />
      <ScientistEditContact value={value} onChange={onChange} />
    </div>
  );
}
