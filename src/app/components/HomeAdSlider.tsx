'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Mail, MapPin, Megaphone, Phone } from 'lucide-react';
import { SPONSORS } from '@/app/support/sponsor/[id]/sponsorData';

const ROTATE_MS = 7000;

function catalogImages(sponsor: (typeof SPONSORS)[number]): string[] {
  const fromCatalog = sponsor.catalog.flatMap((group) =>
    group.items.flatMap((item) => item.images),
  );
  const fromGallery = sponsor.mediaGallery
    .filter((entry) => entry.type === 'image')
    .map((entry) => entry.url);

  const unique = [...new Set([...fromCatalog, ...fromGallery].filter(Boolean))].slice(0, 5);
  while (unique.length < 5) unique.push(sponsor.image);
  return unique;
}

export function HomeAdSlider() {
  const [current, setCurrent] = useState(0);
  const sponsors = SPONSORS;

  useEffect(() => {
    if (sponsors.length < 2) return;
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % sponsors.length);
    }, ROTATE_MS);
    return () => clearInterval(timer);
  }, [sponsors.length]);

  const sponsor = sponsors[current] ?? sponsors[0];
  const images = useMemo(() => (sponsor ? catalogImages(sponsor) : []), [sponsor]);

  if (!sponsor) return null;

  const contactLine = [sponsor.contact.phone, sponsor.contact.email, sponsor.contact.website]
    .filter(Boolean)
    .join(' · ');

  return (
    <section className="bg-neutral-bg-light py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-2xl border border-neutral-gray-light bg-white shadow-sm">
          <div className="grid lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)]">
            {/* Stationary part */}
            <div className="flex flex-col justify-between border-b border-neutral-gray-light bg-slate-50 p-6 sm:p-8 lg:border-b-0 lg:border-r">
              <div>
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-red-600">
                  <Megaphone className="h-4 w-4" /> Advertisement
                </span>
                <p className="mt-5 text-lg font-semibold leading-snug text-brand-navy-900 sm:text-xl">
                  Patronize the services of our sponsors at discounted rates.
                </p>
              </div>

              <Link
                href="/support/sponsor/all"
                className="mt-8 inline-flex w-fit items-center gap-2 rounded-lg bg-brand-navy-900 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-brand-red-600"
              >
                View All Sponsors <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {/* Slide part */}
            <div className="relative min-h-[430px] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={sponsor.id}
                  initial={{ opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -32 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                  className="flex h-full flex-col gap-5 p-5 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-gray-light bg-white sm:h-24 sm:w-24">
                      <Image
                        src={sponsor.image}
                        alt={`${sponsor.name} logo`}
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-brand-navy-900 sm:text-xl">
                        {sponsor.name}
                      </h3>
                      <ul className="mt-2 space-y-1.5 text-xs text-neutral-gray-dark sm:text-sm">
                        <li className="flex items-start gap-2">
                          <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="line-clamp-1">{sponsor.motto}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="line-clamp-1">
                            {[sponsor.address, sponsor.state, sponsor.country].filter(Boolean).join(', ')}
                          </span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Phone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="line-clamp-1">{sponsor.contact.phone}</span>
                        </li>
                        <li className="flex items-start gap-2">
                          <Mail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="line-clamp-1">{contactLine}</span>
                        </li>
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light px-4 py-3">
                    <p className="flex items-start gap-2 text-xs leading-relaxed text-neutral-gray-dark sm:text-sm">
                      <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-brand-red-600" />
                      <span className="line-clamp-2">{sponsor.description}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-5 gap-2 sm:gap-3">
                    {images.map((src, index) => (
                      <div
                        key={`${sponsor.id}-${index}`}
                        className="relative aspect-square overflow-hidden rounded-lg border border-neutral-gray-light bg-slate-100"
                      >
                        <Image
                          src={src}
                          alt={`${sponsor.name} catalog ${index + 1}`}
                          fill
                          sizes="(max-width: 640px) 18vw, 120px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      {sponsors.map((item, index) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setCurrent(index)}
                          aria-label={`Show ${item.name}`}
                          aria-current={current === index}
                          className={`h-2 rounded-full transition-all duration-300 ${
                            current === index
                              ? 'w-6 bg-brand-navy-900'
                              : 'w-2 bg-neutral-gray-light hover:bg-neutral-gray-medium'
                          }`}
                        />
                      ))}
                    </div>

                    <Link
                      href={`/support/sponsor/${sponsor.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-brand-navy-900 px-4 py-2 text-xs font-semibold text-brand-navy-900 transition-colors hover:bg-brand-navy-900 hover:text-white"
                    >
                      View {sponsor.name.split(' ')[0]} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
