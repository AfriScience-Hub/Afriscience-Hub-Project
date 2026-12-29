import type { Metadata } from 'next';
import FaqPage from './components/FaqPage';

export const metadata: Metadata = {
  title: 'Frequently Asked Questions | AfriScience Hub',
  description:
    'Answers to common questions about AfriScience Hub, our services, listings, competitions, awards, and support.',
};

export default function FAQ() {
  return <FaqPage />;
}
