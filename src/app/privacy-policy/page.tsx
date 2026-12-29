import type { Metadata } from 'next';
import LegalPage, { type LegalSection } from '@/app/components/legal/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy | AfriScience Hub',
  description: 'How AfriScience Hub collects, uses, discloses, and safeguards your personal information.',
};

const LAST_UPDATED = 'April 4, 2026';

const SECTIONS: LegalSection[] = [
  {
    id: 'introduction',
    title: 'Introduction',
    paragraphs: [
      'Welcome to AfriScience Hub, a science and technology based platform designed to connect learners, professionals, innovators and institutions. We value your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, disclose, and safeguard your data when you visit or interact with our platform.',
    ],
  },
  {
    id: 'information-we-collect',
    title: 'Information We Collect',
    paragraphs: [
      'We collect information to improve user experience and maintain platform security. This may include:',
    ],
    bullets: [
      {
        label: 'Personal Information',
        text: 'name, email, contact details, qualifications, age, expertise, and account credentials.',
      },
      {
        label: 'Non-Personal Information',
        text: 'browser type, IP address, device information, and interaction data.',
      },
    ],
  },
  {
    id: 'how-we-use-information',
    title: 'How We Use Your Information',
    paragraphs: ['We use collected data to:'],
    bullets: [
      { text: 'Create and manage user accounts.' },
      { text: 'Verify and list institutes, professionals, specialist centers and innovations.' },
      { text: 'Register participants for competitions and events.' },
      { text: 'Connect similar expertise.' },
      { text: 'Analyze usage to enhance learning tools and platform features.' },
      { text: 'Communicate updates, opportunities, or events.' },
    ],
  },
  {
    id: 'data-sharing',
    title: 'Data Sharing and Disclosure',
    paragraphs: ['We do not sell your data. However, we may share limited information:'],
    bullets: [
      {
        text: 'With verified partners and sponsors to facilitate services we offer to our users especially in areas like competitions, awards and innovations.',
      },
      { text: 'When required by law or government authorities.' },
    ],
  },
  {
    id: 'data-storage',
    title: 'Data Storage and Security',
    paragraphs: [
      'Your information is stored securely and protected using modern encryption and access control methods. Only authorized personnel can access personal data.',
    ],
  },
  {
    id: 'childrens-privacy',
    title: "Children's Privacy",
    paragraphs: [
      'We recognize the importance of protecting minors. For users under 18, parental or institutional consent may be required before registration or participation.',
    ],
  },
  {
    id: 'your-data-rights',
    title: 'Your Data Rights',
    paragraphs: [
      'You can request to access, update, or delete your data at any time by contacting our support team at support@afrisciencehub.com.',
    ],
  },
  {
    id: 'third-party-links',
    title: 'Third-Party Links',
    paragraphs: [
      'Our platform may contain links to educational and other science-related resources. We are not responsible for the privacy practices of external websites.',
    ],
  },
  {
    id: 'policy-updates',
    title: 'Policy Updates',
    paragraphs: [
      'We may update this policy occasionally. The latest version will always be available on this page.',
    ],
  },
];

export default function PrivacyPolicyPage() {
  return (
    <LegalPage
      iconKey="privacy"
      title="Privacy Policy"
      description="Your privacy is important to us. Learn how we collect, use, and protect your personal information."
      lastUpdated={LAST_UPDATED}
      sections={SECTIONS}
      contactNote="For privacy concerns or requests, email"
    />
  );
}
