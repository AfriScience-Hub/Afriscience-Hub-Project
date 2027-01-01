'use client';

import Image from 'next/image';
import {
  IdCard, Microscope, MapPin, Award, Wrench, Clock, ImagePlus, Share2,
} from 'lucide-react';
import CollapsibleSection from '@/app/dashboard/upload-new-listing/components/CollapsibleSection';
import ScientistDocumentGallery from '@/app/admin/categories/scientists-technologies/components/ScientistDocumentGallery';
import type { AdminCentre } from '../data';

function Field({ label, value }: { label: string; value?: string | string[] | number }) {
  const text = Array.isArray(value) ? value.join(', ') : value;
  const shown = text != null && String(text).trim() ? String(text) : '—';
  return (
    <div>
      <p className="text-[11px] font-semibold text-neutral-gray-medium uppercase">{label}</p>
      <p className="text-sm text-neutral-black break-words whitespace-pre-wrap">{shown}</p>
    </div>
  );
}

function Chips({ items, tone }: { items: string[]; tone?: string }) {
  if (!items?.length) return <p className="text-sm text-neutral-gray-medium">—</p>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((i) => (
        <span key={i} className={tone ?? 'px-2.5 py-1 rounded-full bg-neutral-bg-light border border-neutral-gray-light text-xs text-neutral-gray-dark'}>{i}</span>
      ))}
    </div>
  );
}

function Bullets({ items }: { items: string[] }) {
  if (!items?.length) return <p className="text-sm text-neutral-gray-medium">—</p>;
  return (
    <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-gray-dark">
      {items.map((i, idx) => <li key={idx}>{i}</li>)}
    </ul>
  );
}

function SubHeading({ icon: Icon, children }: { icon: React.ElementType; children: React.ReactNode }) {
  return (
    <p className="text-sm font-bold text-neutral-black mb-2 flex items-center gap-1.5">
      <Icon className="h-4 w-4 text-neutral-gray-medium" /> {children}
    </p>
  );
}

function CostCard({ title, description, price }: { title: string; description?: string; price: string }) {
  return (
    <div className="rounded-lg border border-neutral-gray-light p-3">
      <p className="text-sm font-semibold text-neutral-black">{title}</p>
      {description && <p className="mt-0.5 text-xs text-neutral-gray-medium">{description}</p>}
      <p className="mt-1 text-xs font-medium text-neutral-black">{price}</p>
    </div>
  );
}

/** Read-only profile content shown inside the center detail modal. */
export default function CentreDetailSections({ centre }: { centre: AdminCentre }) {
  const isPublished = centre.listingStatus === 'Published';
  const certificateItems = centre.certifications.map((c, index) => ({
    id: `certificate-${index}`,
    name: c.name,
    issuer: c.issuer,
    year: c.year,
    document: c.document,
  }));
  const achievementItems = centre.achievements.map((a, index) => ({
    id: `achievement-${index}`,
    name: a.title,
    issuer: a.issuer,
    year: a.year,
    document: a.document,
  }));
  const mediaItems = centre.media.map((document, index) => ({
    id: `media-${index}`,
    name: `Media ${index + 1}`,
    document,
  }));

  return (
    <>
      <CollapsibleSection title="Center Identity" icon={<IdCard className="h-5 w-5 text-brand-red-600" />} defaultOpen>
        <div className="space-y-4">
          <div className="flex gap-4 items-start">
            <Image
              src={centre.image}
              alt={centre.name}
              width={72}
              height={72}
              sizes="80px"
              className="rounded-xl object-cover border border-neutral-gray-light shrink-0 w-20 h-20"
            />
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-neutral-black break-words">{centre.name}</h3>
              <p className="text-xs italic text-neutral-gray-dark mt-0.5 break-words">{centre.motto}</p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold">{centre.field}</span>
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 text-[11px] font-semibold">{centre.ownership}</span>
                <span className="px-2 py-0.5 rounded-full bg-white border border-neutral-gray-light text-neutral-gray-dark text-[11px]">{centre.city}, {centre.country}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-neutral-gray-light">
            <p className="text-[11px] font-semibold text-neutral-gray-medium uppercase mb-1">Center Description</p>
            <p className="text-sm text-neutral-gray-dark leading-relaxed whitespace-pre-wrap break-words">{centre.description || '—'}</p>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 pt-4 border-t border-neutral-gray-light">
            <Field label="Center Name" value={centre.name} />
            <Field label="Center Motto" value={centre.motto} />
            <Field label="Field" value={centre.field} />
            <Field label="Ownership" value={centre.ownership} />
            <Field label="Country" value={centre.country} />
            <Field label="State/Region" value={centre.city} />
            <div className="sm:col-span-2">
              <Field label="Center Address" value={centre.address} />
            </div>
            <Field label="Submitted On" value={`${centre.submittedOn} ${centre.submittedTime}`} />
            <Field label="Listing Status" value={isPublished ? 'Published' : centre.listingStatus} />
            <Field label="Verification" value={centre.verification} />
            <Field label="Workflow Status" value={centre.status} />
            <Field label="Published By" value={centre.publishedBy} />
            <Field label="Subscription" value={centre.subscription} />
            <Field label="Rating" value={`${centre.rating.toFixed(1)} ★`} />
            <Field label="Bookings" value={centre.bookings.toLocaleString()} />
            <Field label="Views" value={centre.views.toLocaleString()} />
            <Field label="Shares" value={centre.shares.toLocaleString()} />
            {centre.reason && (
              <div className="sm:col-span-2">
                <Field label="Reason for Rejection" value={centre.reason} />
              </div>
            )}
            <Field label="Submitted By" value={centre.submittedBy} />
            <Field label="Submitter E-mail" value={centre.submitterEmail} />
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Center Details" icon={<Microscope className="h-5 w-5 text-brand-red-600" />} defaultOpen>
        <div className="space-y-5">
          <div>
            <SubHeading icon={Microscope}>Categories</SubHeading>
            <Chips items={centre.categories} tone="px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-xs font-medium text-amber-700" />
          </div>

          <div>
            <SubHeading icon={Wrench}>Services</SubHeading>
            <Chips items={centre.services} tone="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-xs font-medium text-blue-700" />
          </div>

          <div className="space-y-3">
            <SubHeading icon={Wrench}>Service Fee</SubHeading>
            {centre.serviceFees.length === 0 ? (
              <p className="text-sm text-neutral-gray-medium">—</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {centre.serviceFees.map((fee, index) => (
                  <CostCard
                    key={`${fee.service}-${index}`}
                    title={fee.service || 'Service fee'}
                    description={fee.description}
                    price={`${fee.currency || 'USD'} ${fee.min || '0'} – ${fee.currency || 'USD'} ${fee.max || '0'}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <SubHeading icon={Wrench}>Other Fees</SubHeading>
            {centre.otherFees.length === 0 ? (
              <p className="text-sm text-neutral-gray-medium">—</p>
            ) : (
              <div className="grid sm:grid-cols-2 gap-3">
                {centre.otherFees.map((fee, index) => (
                  <CostCard
                    key={`${fee.name}-${index}`}
                    title={fee.name || 'Other fee'}
                    description={fee.description}
                    price={`${fee.currency || 'USD'} ${fee.min || '0'} – ${fee.currency || 'USD'} ${fee.max || '0'}`}
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <SubHeading icon={Microscope}>Scopes</SubHeading>
            <Bullets items={centre.scopes} />
          </div>

          <div>
            <SubHeading icon={Microscope}>Engagement Policies</SubHeading>
            <Bullets items={centre.policies} />
          </div>

          <div>
            <SubHeading icon={Award}>Licenses &amp; Certifications</SubHeading>
            <ScientistDocumentGallery items={certificateItems} />
          </div>

          <div>
            <SubHeading icon={Award}>Achievements &amp; Honorary Awards</SubHeading>
            <ScientistDocumentGallery items={achievementItems} />
          </div>

          <div>
            <SubHeading icon={ImagePlus}>Media Gallery</SubHeading>
            <ScientistDocumentGallery items={mediaItems} />
          </div>

          <div className="rounded-xl border border-neutral-gray-light bg-white p-4">
            <SubHeading icon={Clock}>Center Highlight</SubHeading>
            <div className="grid sm:grid-cols-3 gap-4">
              <Field label="Response Time" value={centre.responseTime} />
              <Field label="Work Days" value={centre.workDays} />
              <Field label="Work Hours" value={centre.workHours} />
            </div>
          </div>
        </div>
      </CollapsibleSection>

      <CollapsibleSection title="Contact Information" icon={<MapPin className="h-5 w-5 text-brand-navy-900" />} defaultOpen>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Phone" value={centre.phone} />
          <Field label="E-mail" value={centre.email} />
          <Field label="Website" value={centre.website} />
          <Field label="Center Address" value={`${centre.address}, ${centre.city}, ${centre.country}`} />
          <div className="sm:col-span-2">
            <SubHeading icon={Share2}>Social Handles</SubHeading>
            {centre.socials.length === 0 ? (
              <p className="text-sm text-neutral-gray-medium">—</p>
            ) : (
              <ul className="space-y-1 text-sm text-neutral-gray-dark">
                {centre.socials.map((social, index) => (
                  <li key={`${social.platform}-${index}`} className="break-words">
                    <span className="font-semibold text-neutral-black">{social.platform}:</span> {social.link || '—'}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </CollapsibleSection>
    </>
  );
}
