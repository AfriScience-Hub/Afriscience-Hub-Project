'use client';

import { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight, Globe, Mail, MapPin, Megaphone, Phone } from 'lucide-react';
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

  return (
    <section className="bg-[#F1EEFA] py-12">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-[710px] overflow-hidden rounded-2xl border border-neutral-gray-light bg-white shadow-sm sm:h-[740px] lg:h-[540px]">
          <div className="grid h-full grid-rows-[230px_minmax(0,1fr)] sm:grid-rows-[250px_minmax(0,1fr)] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,2fr)] lg:grid-rows-1">
            {/* Stationary part */}
            <div className="relative flex h-full flex-col justify-center overflow-hidden bg-brand-navy-900 p-6 text-white sm:p-9 lg:border-r lg:border-white/10">
              <div className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-brand-red-600/25 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-white/10 blur-3xl" />

              <span className="relative inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-brand-red-100">
                <Megaphone className="h-4 w-4" /> Advertisement
              </span>

              <p className="relative mt-4 text-balance text-xl font-extrabold uppercase leading-[1.15] tracking-tight sm:text-3xl lg:text-[2.1rem]">
                Patronise the services of our sponsors at discounted rates
              </p>

              <span className="relative mt-4 block h-1 w-16 rounded-full bg-brand-red-600" />
            </div>

            {/* Slide part */}
            <div className="relative h-full min-h-0 overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={sponsor.id}
                  initial={{ opacity: 0, x: 32 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -32 }}
                  transition={{ duration: 0.45, ease: 'easeInOut' }}
                  className="flex h-full flex-col gap-5 overflow-hidden p-5 sm:p-7"
                >
                  <div className="flex items-start gap-4">
                    <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-neutral-gray-light bg-white sm:h-32 sm:w-32">
                      <Image
                        src={sponsor.image}
                        alt={`${sponsor.name} logo`}
                        fill
                        sizes="(max-width: 640px) 112px, 128px"
                        className="object-cover"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-lg font-bold text-brand-navy-900 sm:text-xl">
                        {sponsor.name}
                      </h3>

                      <p className="mt-2 flex items-start gap-2 text-xs italic leading-snug text-neutral-gray-dark sm:text-sm">
                        <span className="line-clamp-2">{sponsor.motto}</span>
                      </p>

                      <p className="mt-2 flex items-start gap-2 text-xs text-neutral-gray-dark sm:text-sm">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                        <span className="line-clamp-1">
                          {[sponsor.address, sponsor.state, sponsor.country].filter(Boolean).join(', ')}
                        </span>
                      </p>

                      {/* Contact details — single line */}
                      <div className="mt-2 flex min-w-0 items-center gap-2 overflow-hidden whitespace-nowrap text-[11px] text-neutral-gray-dark sm:text-xs">
                        <span className="flex min-w-0 items-center gap-1">
                          <Phone className="h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="truncate">{sponsor.contact.phone || 'N/A'}</span>
                        </span>
                        <span className="shrink-0 text-neutral-gray-light">|</span>
                        <span className="flex min-w-0 items-center gap-1">
                          <Mail className="h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="truncate">{sponsor.contact.email || 'N/A'}</span>
                        </span>
                        <span className="shrink-0 text-neutral-gray-light">|</span>
                        <span className="flex min-w-0 items-center gap-1">
                          <Globe className="h-3.5 w-3.5 shrink-0 text-brand-red-600" />
                          <span className="truncate">{sponsor.contact.website || 'N/A'}</span>
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-neutral-gray-light bg-neutral-bg-light px-4 py-3">
                    <p className="line-clamp-2 text-xs font-semibold leading-relaxed text-neutral-black sm:text-sm">
                      {sponsor.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 sm:gap-3">
                    {images.map((src, index) => (
                      <div
                        key={`${sponsor.id}-${index}`}
                        className={`relative aspect-square overflow-hidden rounded-lg border border-neutral-gray-light bg-slate-100 ${index >= 3 ? 'hidden sm:block' : ''}`}
                      >
                        <Image
                          src={src}
                          alt={`${sponsor.name} catalog ${index + 1}`}
                          fill
                          sizes="(max-width: 640px) 30vw, 120px"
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

                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href="/support/sponsor/all"
                        className="inline-flex items-center gap-2 rounded-lg bg-brand-navy-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-brand-red-600"
                      >
                        View All Sponsors
                      </Link>
                      <Link
                        href={`/support/sponsor/${sponsor.id}`}
                        className="inline-flex items-center gap-2 rounded-lg border border-brand-navy-900 px-4 py-2 text-xs font-semibold text-brand-navy-900 transition-colors hover:bg-brand-navy-900 hover:text-white"
                      >
                        View {sponsor.name.split(' ')[0]} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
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
