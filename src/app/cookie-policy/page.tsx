import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/app/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Cookie Policy | AfriScience Hub',
  description: 'How AfriScience Hub uses cookies to improve site functionality and user experience.',
};

const LAST_UPDATED = 'April 4, 2026';

const SECTIONS: LegalSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    paragraphs: ['Our platform uses cookies to improve site functionality and user experience.'],
  },
  {
    id: 'what-are-cookies',
    title: 'What Are Cookies?',
    paragraphs: [
      'Cookies are small text files stored on your device that help us remember preferences and understand how you use our site.',
    ],
  },
  {
    id: 'how-we-use-cookies',
    title: 'How We Use Cookies',
    paragraphs: ['We use cookies to:'],
    bullets: [
      { text: 'Keep you signed in.' },
      { text: 'Remember user preferences and language settings.' },
      { text: 'Analyze traffic to improve features.' },
      { text: 'Display relevant science and technology contents.' },
    ],
  },
  {
    id: 'managing-cookies',
    title: 'Managing Cookies',
    paragraphs: [
      'You can modify your browser settings to accept, block, or delete cookies. However, some site functions may not work properly if cookies are disabled.',
    ],
    note: "Most web browsers automatically accept cookies, but you can usually modify your browser settings to decline cookies if you prefer. Check your browser's help section for more information.",
  },
  {
    id: 'policy-updates',
    title: 'Policy Updates',
    paragraphs: ['We may revise this Cookie Policy to reflect platform improvements.'],
  },
];

export default function CookiePolicyPage() {
  return (
    <LegalPage
      iconKey="cookie"
      title="Cookie Policy"
      description="Learn how we use cookies to improve your experience on AfriScience Hub."
      lastUpdated={LAST_UPDATED}
      sections={SECTIONS}
      contactNote="If you have questions about our use of cookies, reach us at"
    />
  );
}
