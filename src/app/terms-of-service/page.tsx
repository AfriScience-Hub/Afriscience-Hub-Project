import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/app/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Terms of Service | AfriScience Hub',
  description: 'Terms and conditions governing the use of the AfriScience Hub platform.',
};

const LAST_UPDATED = 'April 4, 2026';

const SECTIONS: LegalSection[] = [
  {
    id: 'overview',
    title: 'Overview',
    paragraphs: [
      'These Terms govern your use of AfriScience Hub, including access to academic institutes, professionals, specialist centers, innovations, competitions, and awards.',
    ],
  },
  {
    id: 'acceptance',
    title: 'Acceptance of Terms',
    paragraphs: [
      'By using our platform, you agree to comply with these Terms of Service and all applicable laws.',
    ],
  },
  {
    id: 'eligibility',
    title: 'Eligibility and Account Responsibilities',
    paragraphs: [
      'Users must provide accurate information when registering. You are responsible for maintaining the confidentiality of your login credentials.',
    ],
  },
  {
    id: 'use-of-platform',
    title: 'Use of the Platform',
    paragraphs: [
      'Our platform is designed to support learning, discovery, and healthy academic competition. You agree to use it only for lawful and educational purposes, including:',
    ],
    bullets: [
      { text: 'Accessing verified school listings' },
      { text: 'Reaching out to professionals' },
      { text: 'Accessing specialist centers' },
      { text: 'Publicizing innovations' },
      { text: 'Registering for science competitions' },
      { text: 'Giving donations' },
      { text: 'Seeking partnerships' },
      { text: 'Volunteering' },
      { text: 'Obtaining awards' },
    ],
  },
  {
    id: 'intellectual-property',
    title: 'Intellectual Property',
    paragraphs: [
      'All materials on this site—including text, logos, images, and databases—are protected by copyright laws and belong to AfriScience Hub or its partners.',
    ],
  },
  {
    id: 'user-conduct',
    title: 'User Conduct',
    paragraphs: ['You agree not to:'],
    bullets: [
      { text: 'Upload false, misleading, or plagiarized content.' },
      { text: 'Misuse any information about listed individuals and establishments.' },
      { text: 'Attempt to hack, disrupt, or exploit the site.' },
    ],
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers and Limitation of Liability',
    paragraphs: [
      'We provide science/technology based information and resources "as is." We are not liable for any loss resulting from use of the platform, listings, or external content.',
    ],
  },
  {
    id: 'termination',
    title: 'Termination',
    paragraphs: ['We reserve the right to suspend or terminate any account that violates these terms.'],
  },
  {
    id: 'governing-law',
    title: 'Governing Law',
    paragraphs: [
      'These Terms are governed by the laws of Nigeria, without regard to conflict of law principles.',
    ],
  },
];

export default function TermsOfServicePage() {
  return (
    <LegalPage
      iconKey="terms"
      title="Terms of Service"
      description="Please read these terms carefully before using AfriScience Hub. By using our platform, you agree to these terms."
      lastUpdated={LAST_UPDATED}
      sections={SECTIONS}
      contactNote="For inquiries regarding these Terms of Service, email us at"
    />
  );
}
