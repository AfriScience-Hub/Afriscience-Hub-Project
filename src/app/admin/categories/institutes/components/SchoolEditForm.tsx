'use client';

import type { AdminSchool } from '../data';

interface Props {
  value: AdminSchool;
  onChange: (value: AdminSchool) => void;
}

const input = 'w-full rounded-lg border border-neutral-gray-light px-3 py-2 text-sm focus:border-brand-red-600 focus:ring-1 focus:ring-brand-red-600';
const label = 'mb-1 block text-[11px] font-semibold uppercase tracking-wide text-neutral-gray-medium';
const list = (items: string[]) => items.join(', ');
const parseList = (value: string) => value.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);

/** Prefilled admin edit form for a primary/secondary school listing. */
export default function SchoolEditForm({ value, onChange }: Props) {
  const set = (patch: Partial<AdminSchool>) => onChange({ ...value, ...patch });

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-neutral-gray-light bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-neutral-black">School identity</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className={label}>Name</span><input className={input} value={value.name} onChange={(e) => set({ name: e.target.value })} /></label>
          <label className="block"><span className={label}>Motto</span><input className={input} value={value.motto} onChange={(e) => set({ motto: e.target.value })} /></label>
          <label className="block"><span className={label}>Class</span><input className={input} value={value.class} onChange={(e) => set({ class: e.target.value })} /></label>
          <label className="block"><span className={label}>Program</span><input className={input} value={value.program} onChange={(e) => set({ program: e.target.value })} /></label>
          <label className="block"><span className={label}>Ownership</span><input className={input} value={value.ownership} onChange={(e) => set({ ownership: e.target.value })} /></label>
          <label className="block"><span className={label}>Gender</span><input className={input} value={value.gender} onChange={(e) => set({ gender: e.target.value })} /></label>
          <label className="block"><span className={label}>Country</span><input className={input} value={value.country} onChange={(e) => set({ country: e.target.value })} /></label>
          <label className="block"><span className={label}>State / Region</span><input className={input} value={value.state} onChange={(e) => set({ state: e.target.value })} /></label>
          <label className="block"><span className={label}>City</span><input className={input} value={value.city} onChange={(e) => set({ city: e.target.value })} /></label>
          <label className="block"><span className={label}>Active students</span><input className={input} value={value.activeStudents} onChange={(e) => set({ activeStudents: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className={label}>Address</span><input className={input} value={value.address} onChange={(e) => set({ address: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className={label}>Description</span><textarea rows={3} className={input} value={value.description} onChange={(e) => set({ description: e.target.value })} /></label>
        </div>
      </section>

      <section className="rounded-xl border border-neutral-gray-light bg-white p-4">
        <h3 className="mb-3 text-sm font-bold text-neutral-black">Contact information</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className={label}>Phone</span><input className={input} value={value.phone} onChange={(e) => set({ phone: e.target.value })} /></label>
          <label className="block"><span className={label}>E-mail</span><input type="email" className={input} value={value.email} onChange={(e) => set({ email: e.target.value })} /></label>
          <label className="block sm:col-span-2"><span className={label}>Website</span><input className={input} value={value.website} onChange={(e) => set({ website: e.target.value })} /></label>
        </div>
      </section>

      <section className="space-y-4 rounded-xl border border-neutral-gray-light bg-white p-4">
        <h3 className="text-sm font-bold text-neutral-black">Academic details</h3>
        <label className="block"><span className={label}>Services</span><textarea rows={2} className={input} value={list(value.services)} onChange={(e) => set({ services: parseList(e.target.value) })} /></label>
        <label className="block"><span className={label}>Scopes</span><textarea rows={2} className={input} value={list(value.scopes)} onChange={(e) => set({ scopes: parseList(e.target.value) })} /></label>
        <label className="block"><span className={label}>Subjects</span><textarea rows={2} className={input} value={list(value.subjects)} onChange={(e) => set({ subjects: parseList(e.target.value) })} /></label>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block"><span className={label}>Work days</span><input className={input} value={list(value.workDays)} onChange={(e) => set({ workDays: parseList(e.target.value) })} /></label>
          <label className="block"><span className={label}>Work hours</span><input className={input} value={list(value.workHours)} onChange={(e) => set({ workHours: parseList(e.target.value) })} /></label>
        </div>
      </section>
    </div>
  );
}
