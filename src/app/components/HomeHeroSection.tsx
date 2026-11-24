'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import Link from 'next/link';
import { GraduationCap, Users, Microscope, Zap, UserRound } from 'lucide-react';
import { Button } from '@/app/components/ui/Button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/app/context/AuthContext';

const SLIDES = [
  { id: 1, header: 'Looking for Primary & Secondary Schools?', subtext: 'Search for your preferred local and international primary & secondary schools that meet your standards. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1762657865476-00693485adfa?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/institutes' },
  { id: 2, header: 'Which University is Best for Me?', subtext: 'Get detailed information of local and international universities on our platform. Discover the best tertiary institution to further your educational pursuit in science and technology. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&q=80&w=1920', path: '/institutes' },
  { id: 3, header: 'Searching for a Scientist or Technologist?', subtext: 'Find local and foreign experts in different science & technology fields on our platform that can provide science \u2013 related solutions. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/scientists' },
  { id: 4, header: 'In Need of a Specialist Service?', subtext: 'Discover numerous specialist establishments that are well equipped to render services in specific scientific & technological fields globally. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1761234852472-85aeea9c3eac?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/specialist-centers' },
  { id: 5, header: 'Become a Volunteer at AfriScience Hub\u00ae !', subtext: 'Combine your effort with ours to expand our reach in all African countries and beyond. Become a member of our team through our Volunteer Program to enjoy numerous benefits on our platform and grow our global influence. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1645559946960-c002b6e9d559?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/support/volunteer' },
  { id: 6, header: 'Are You a Creative African Innovator & Inventor?', subtext: 'We provide a platform for African innovators and inventors to publicize their craft for global recognition and investment opportunities. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1582638423482-a90640357638?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/innovations' },
  { id: 7, header: 'Think You\u2019ve Got What It Takes?', subtext: 'Compete with other Africans in annual intellectual and skill-based science & technology tournaments for rewards and global recognition. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1682617367276-bbacadf73747?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/competitions' },
  { id: 8, header: 'Who Is Your Winner?', subtext: 'Support your favorite competition finalist by voting for them for a chance to win amazing prizes, honorary awards and global recognition. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1747172556725-296efe1bfe78?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/voting' },
  { id: 9, header: 'Donations Go a Long Way!', subtext: 'Support our enlightenment and humanitarian programs across Africa through your donations. We appreciate your financial commitments towards the long term development and growth of the continent. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1614308457932-e16d85c5d053?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/support/donate' },
  { id: 10, header: 'AfriScience Hub\u00ae Honorary Awards!', subtext: 'Participate in our programs for a chance to receive annual rewards. Let your skill, craft, dedication and support gain you global recognition in our platform. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1715173679369-18006e84d6a8?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/awards' },
  { id: 11, header: 'Interested in Sponsoring Us?', subtext: 'Help us expand our footprint across Africa and beyond through sponsorships and partnerships. Help us achieve our developmental goals across numerous African communities. Join our community to explore more.', image: 'https://images.unsplash.com/photo-1681505526188-b05e68c77582?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&q=80&w=1920', path: '/support/sponsor' },
];

const STATS = [
  { label: 'No. of Users', value: '12k+', icon: UserRound },
  { label: 'Educational Institutes', value: '500+', icon: GraduationCap },
  { label: 'Scientists & Technologists', value: '3k+', icon: Users },
  { label: 'Specialist Centers', value: '200+', icon: Microscope },
  { label: 'Afro-Innovations', value: '850+', icon: Zap },
];

const slideVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? '-100%' : '100%', opacity: 0 }),
};

const textVariants = {
  enter: (dir: number) => ({ x: dir > 0 ? 80 : -80, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -80 : 80, opacity: 0 }),
};

interface HeroSectionProps {
  onJoinCommunity: (path: string) => void;
}

export function HomeHeroSection({ onJoinCommunity }: HeroSectionProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const timer = setInterval(() => {
      setDirection(1);
      setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, []);

  const goToSlide = (idx: number) => {
    setDirection(idx > currentSlide ? 1 : -1);
    setCurrentSlide(idx);
  };

  return (
    <section className="relative overflow-hidden bg-brand-navy-900">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div key={currentSlide} custom={direction} variants={slideVariants} initial="enter" animate="center" exit="exit"
          transition={{ duration: 0.8, ease: 'easeInOut' }} className="absolute inset-0 z-0"
        >
          <Image src={SLIDES[currentSlide].image} alt={SLIDES[currentSlide].header} fill priority
            sizes="100vw" className="object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-brand-navy-900 via-brand-navy-900/70 to-brand-navy-900/30" />
        </motion.div>
      </AnimatePresence>

      <div className="container relative z-10 mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-[620px] flex-col justify-center overflow-hidden pt-16 pb-10 text-center sm:h-[520px] sm:pt-20 sm:pb-12 lg:h-[500px]">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div key={currentSlide} custom={direction} variants={textVariants} initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.7, ease: 'easeOut' }} className="max-w-4xl mx-auto"
            >
              <h1 className="mb-6 text-3xl font-extrabold tracking-tight text-white drop-shadow-lg sm:text-5xl lg:text-6xl leading-tight">{SLIDES[currentSlide].header}</h1>
              <p className="mx-auto mb-10 max-w-3xl text-base font-medium text-white/90 drop-shadow-md line-clamp-6 sm:line-clamp-none sm:text-xl leading-relaxed">{SLIDES[currentSlide].subtext}</p>
              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                {!isAuthenticated && (
                  <Button size="lg" className="h-12 px-8 text-base bg-brand-red-600 hover:bg-brand-red-700 border-none shadow-lg shadow-brand-red-600/20"
                    onClick={() => onJoinCommunity(SLIDES[currentSlide].path)}
                  >
                    Join the Community
                  </Button>
                )}
                <Link href="/search">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-white/10 text-white border-white/20 hover:bg-white hover:text-brand-navy-900 backdrop-blur-sm">
                    Explore Ecosystem
                  </Button>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap justify-center gap-2 sm:gap-3 mt-8">
            {SLIDES.map((_, idx) => (
              <button key={idx} onClick={() => goToSlide(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${currentSlide === idx ? 'w-8 bg-brand-red-600' : 'w-2 bg-neutral-gray-dark hover:bg-neutral-gray-medium'}`}
                aria-label={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 py-8">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {STATS.map((stat, i) => (
              <div key={i} className={cn(
                'flex flex-col items-center gap-1.5 group cursor-default',
                i === STATS.length - 1 && STATS.length % 2 === 1 && 'col-span-2 sm:col-span-1',
              )}>
                <div className="p-2.5 rounded-full bg-white/5 group-hover:bg-brand-red-600/20 transition-colors">
                  <stat.icon className="h-5 w-5 text-brand-red-600" />
                </div>
                <span className="text-xl font-bold text-white sm:text-2xl">{stat.value}</span>
                <span className="text-[11px] text-slate-400 text-center sm:text-xs">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
