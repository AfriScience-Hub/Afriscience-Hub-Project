import {
  CENTER_FIELDS,
  CENTER_CATEGORIES_BY_FIELD,
  CENTER_OWNERSHIP_OPTIONS,
  CENTER_SERVICES,
  WORLD_COUNTRIES,
} from '@/app/data/mockData';
import { RESPONSE_TIMES, WORK_DAYS } from '@/app/dashboard/upload-new-listing/components/highlightOptions';

export type SubmissionStatus = 'Pending Review' | 'Approved' | 'Rejected' | 'Published';
export type ListingStatus = 'Published' | 'Pending Review' | 'Unpublished';
export type Verification = 'Verified' | 'Pending' | 'Unverified';
export type CentrePlan = 'Free Plan' | 'Pro Plan';

export interface CentreSocial {
  platform: string;
  link: string;
}

export interface CentreServiceFee {
  service: string;
  description: string;
  min: string;
  max: string;
  currency: string;
}

export interface CentreOtherFee {
  name: string;
  description: string;
  min: string;
  max: string;
  currency: string;
}

export interface CentreDocument {
  name: string;
  issuer: string;
  year: string;
  document: string;
}

export interface CentreAchievement {
  title: string;
  description: string;
  issuer: string;
  year: string;
  document: string;
}

export interface AdminCentre {
  id: string;
  name: string;
  description: string;
  /** Primary scientific field picked from the specialist center field list. */
  field: string;
  country: string;
  /** State / region (stored in the legacy `city` key for compatibility). */
  city: string;
  submittedBy: string;
  submitterEmail: string;
  submittedOn: string;
  submittedTime: string;
  /** Raw creation timestamp used for sorting and trend charts. */
  createdAt?: string;
  /** Admin who published the listing, once it is live. */
  publishedBy?: string;
  status: SubmissionStatus;
  listingStatus: ListingStatus;
  verification: Verification;
  /** True when a published listing has edits awaiting publishing. */
  pendingUpdate?: boolean;
  views: number;
  shares: number;
  rating: number;
  bookings: number;
  subscription: CentrePlan;
  image: string;

  // Full record used by the detail modal and edit form.
  motto: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  socials: CentreSocial[];
  ownership: string;
  categories: string[];
  services: string[];
  serviceFees: CentreServiceFee[];
  otherFees: CentreOtherFee[];
  scopes: string[];
  policies: string[];
  certifications: CentreDocument[];
  achievements: CentreAchievement[];
  media: string[];
  responseTime: string;
  workDays: string[];
  workHours: string[];
  reason?: string;
}

export {
  CENTER_FIELDS,
  CENTER_CATEGORIES_BY_FIELD,
  CENTER_OWNERSHIP_OPTIONS,
  CENTER_SERVICES,
  WORLD_COUNTRIES,
  RESPONSE_TIMES,
  WORK_DAYS,
};

/** Legacy focus-area list kept for any older imports. */
export const FOCUS_AREAS = ['Research Labs', 'Innovation Hubs', 'Testing & Certification', 'Training Centers'];

export const CENTRE_RATING_OPTIONS = ['All Ratings', '4 - 5', '3 - 4', '1 - 3'];
export const CENTRE_VERIFICATION_OPTIONS = ['All Verifications', 'Verified', 'Pending', 'Unverified'];
export const CENTRE_SUBSCRIPTION_OPTIONS = ['All Subscriptions', 'Pro Plan', 'Free Plan'];
export const CENTRE_BOOKING_OPTIONS = [
  'All Bookings', '1000+ Bookings', '500 - 1000 Bookings', '100 - 500 Bookings', '< 100 Bookings',
];

const IMG = (id: string) =>
  `https://images.unsplash.com/photo-${id}?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&w=400`;

const image = (id: string) => IMG(id);

const cert = (name: string, issuer: string, year: string, document = ''): CentreDocument => ({
  name, issuer, year, document,
});

const award = (title: string, issuer: string, year: string, document = ''): CentreAchievement => ({
  title, issuer, year, document, description: `${title} awarded by ${issuer}.`,
});

export const ADMIN_CENTRES: AdminCentre[] = [
  {
    id: 'ctr-1',
    name: 'AgroTech Research Centre',
    description: 'Advancing sustainable agriculture in Africa through field trials, soil science and precision irrigation.',
    field: 'Agriculture',
    country: 'Kenya',
    city: 'Nairobi',
    submittedBy: 'Dr. Samuel Okafor',
    submitterEmail: 'samuel.okafor@agrotech.org',
    submittedOn: 'Oct 10, 2026',
    submittedTime: '10:24 AM',
    createdAt: '2026-10-10T10:24:00Z',
    publishedBy: 'A. Diallo',
    status: 'Pending Review',
    listingStatus: 'Published',
    verification: 'Verified',
    views: 1200,
    shares: 86,
    rating: 4.8,
    bookings: 420,
    subscription: 'Pro Plan',
    image: image('1500382017468-9049fed747ef'),
    motto: 'Growing the future of food',
    address: '12 Riverside Drive, Westlands',
    phone: '+254 711 204 880',
    email: 'hello@agrotech.org',
    website: 'agrotech.org',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/agrotech' },
      { platform: 'Twitter', link: 'https://x.com/agrotech' },
    ],
    ownership: 'Private',
    categories: ['Crop Science', 'Soil Science', 'Irrigation Systems'],
    services: ['Research & Development', 'Training (Industrial)', 'Quality Control & Assurance'],
    serviceFees: [
      { service: 'Research & Development', description: 'Field trial design and analysis', min: '500', max: '2500', currency: 'USD' },
      { service: 'Training (Industrial)', description: 'Hands-on agronomy workshop', min: '150', max: '600', currency: 'USD' },
    ],
    otherFees: [
      { name: 'Sample handling', description: 'Logging and storage of field samples', min: '20', max: '80', currency: 'USD' },
    ],
    scopes: ['Drought-resistant maize trials', 'Precision irrigation pilots'],
    policies: ['Samples must be logged before entry', 'Field trials require ethics clearance'],
    certifications: [
      cert('Kenya Agricultural & Livestock Research Act', 'KALRO', '2024', image('1500382017468-9049fed747ef')),
      cert('ISO 9001:2015', 'ISO', '2023'),
    ],
    achievements: [
      award('Best Agri-Innovation Award', 'East Africa Agri Summit', '2025', image('1500382017468-9049fed747ef')),
    ],
    media: [image('1500382017468-9049fed747ef')],
    responseTime: '< 6 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workHours: ['8:00 AM – 5:00 PM'],
  },
  {
    id: 'ctr-2',
    name: 'Renewable Energy Testing Lab',
    description: 'Clean energy research and testing facilities for solar, wind and battery storage systems.',
    field: 'Energy & Power',
    country: 'Nigeria',
    city: 'Lagos',
    submittedBy: 'Amina Yusuf',
    submitterEmail: 'amina.yusuf@retilabs.com',
    submittedOn: 'Oct 8, 2026',
    submittedTime: '04:15 PM',
    createdAt: '2026-10-08T16:15:00Z',
    publishedBy: 'M. Osei',
    status: 'Approved',
    listingStatus: 'Published',
    verification: 'Verified',
    pendingUpdate: true,
    views: 856,
    shares: 64,
    rating: 4.6,
    bookings: 318,
    subscription: 'Pro Plan',
    image: image('1509391366360-2e959784a276'),
    motto: 'Powering a cleaner continent',
    address: '7 Ligali Ayorinde Street, Victoria Island',
    phone: '+234 802 445 1190',
    email: 'lab@retilabs.com',
    website: 'retilabs.com',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/retilabs' },
    ],
    ownership: 'Private',
    categories: ['Solar Energy', 'Wind Power', 'Grid Systems'],
    services: ['Quality Control & Assurance', 'Research & Development'],
    serviceFees: [
      { service: 'Quality Control & Assurance', description: 'Panel efficiency testing', min: '200', max: '900', currency: 'USD' },
    ],
    otherFees: [
      { name: 'Equipment calibration', description: 'Pre-test calibration report', min: '50', max: '150', currency: 'USD' },
    ],
    scopes: ['Panel efficiency testing', 'Battery cycle testing'],
    policies: ['High-voltage benches require two operators'],
    certifications: [
      cert('IEC 61215', 'IEC', '2024', image('1509391366360-2e959784a276')),
      cert('NERC compliance', 'NERC', '2023'),
    ],
    achievements: [
      award('Clean Energy Lab of the Year', 'Nigeria Energy Forum', '2025', image('1509391366360-2e959784a276')),
    ],
    media: [image('1509391366360-2e959784a276')],
    responseTime: '< 12 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workHours: ['9:00 AM – 6:00 PM'],
  },
  {
    id: 'ctr-3',
    name: 'Biomedical Innovation Centre',
    description: 'Translating biomedical research into real-world health solutions and diagnostics.',
    field: 'Medical',
    country: 'South Africa',
    city: 'Cape Town',
    submittedBy: 'Daniel Tetteh',
    submitterEmail: 'daniel.t@biomedic.org',
    submittedOn: 'Oct 6, 2026',
    submittedTime: '09:32 AM',
    createdAt: '2026-10-06T09:32:00Z',
    status: 'Approved',
    listingStatus: 'Unpublished',
    verification: 'Pending',
    views: 940,
    shares: 70,
    rating: 4.5,
    bookings: 275,
    subscription: 'Free Plan',
    image: image('1576086213369-97a306d36557'),
    motto: 'Research that reaches the bedside',
    address: '22 Anker Road, Claremont',
    phone: '+27 21 447 9002',
    email: 'info@biomedic.org',
    website: 'biomedic.org',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/biomedic' },
      { platform: 'Facebook', link: 'https://facebook.com/biomedic' },
    ],
    ownership: 'NGO | Charity',
    categories: ['Molecular | Genetics', 'Basic Clinical Diagnostics', 'Haematology | Haematopoiesis'],
    services: ['Research & Development', 'Diagnosis (Screening)'],
    serviceFees: [
      { service: 'Diagnosis (Screening)', description: 'Point-of-care screening panel', min: '80', max: '400', currency: 'USD' },
      { service: 'Research & Development', description: 'Device trial support', min: '700', max: '3000', currency: 'USD' },
    ],
    otherFees: [],
    scopes: ['Point-of-care device trials'],
    policies: ['Patient data must be anonymised'],
    certifications: [
      cert('SAHPRA Accreditation', 'SAHPRA', '2024', image('1576086213369-97a306d36557')),
    ],
    achievements: [
      award('Health Innovation Prize', 'Africa Health Expo', '2024'),
    ],
    media: [image('1576086213369-97a306d36557')],
    responseTime: '< 24 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workHours: ['8:30 AM – 4:30 PM'],
  },
  {
    id: 'ctr-4',
    name: 'Advanced Materials Laboratory',
    description: "Developing next-gen materials for Africa's industries, from polymers to metallurgy.",
    field: 'Engineering',
    country: 'Ghana',
    city: 'Accra',
    submittedBy: 'Grace Bello',
    submitterEmail: 'grace.bi@materialsinst.org',
    submittedOn: 'Oct 3, 2026',
    submittedTime: '02:18 PM',
    createdAt: '2026-10-03T14:18:00Z',
    status: 'Rejected',
    listingStatus: 'Pending Review',
    verification: 'Verified',
    views: 320,
    shares: 22,
    rating: 3.8,
    bookings: 94,
    subscription: 'Free Plan',
    image: image('1581093458791-9f3c3900df4b'),
    motto: 'Stronger materials, stronger industry',
    address: '5 Independence Avenue, Ridge',
    phone: '+233 30 266 4471',
    email: 'lab@materialsinst.org',
    website: 'materialsinst.org',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/materialsinst' },
    ],
    ownership: 'Government | Public',
    categories: ['Materials Science', 'Mechanical Engineering'],
    services: ['Quality Control & Assurance', 'Research & Development'],
    serviceFees: [
      { service: 'Quality Control & Assurance', description: 'Tensile and fatigue testing', min: '250', max: '1200', currency: 'USD' },
    ],
    otherFees: [
      { name: 'Specimen preparation', description: 'Cutting and polishing of samples', min: '30', max: '100', currency: 'USD' },
    ],
    scopes: ['Tensile and fatigue testing'],
    policies: ['Protective equipment is mandatory'],
    certifications: [
      cert('Ghana Standards Authority', 'GSA', '2023', image('1581093458791-9f3c3900df4b')),
    ],
    achievements: [],
    media: [image('1581093458791-9f3c3900df4b')],
    responseTime: '> 24 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
    workHours: ['8:00 AM – 4:00 PM'],
    reason: 'Verification documents for the ownership type could not be confirmed.',
  },
  {
    id: 'ctr-5',
    name: 'Digital Manufacturing Hub',
    description: 'Skills, tools and innovation for modern manufacturing and digital fabrication.',
    field: 'Industrial & Manufacturing',
    country: 'Rwanda',
    city: 'Kigali',
    submittedBy: 'Ikenna Obi',
    submitterEmail: 'ikenna.obi@dmhub.org',
    submittedOn: 'Oct 1, 2026',
    submittedTime: '11:05 AM',
    createdAt: '2026-10-01T11:05:00Z',
    status: 'Published',
    listingStatus: 'Unpublished',
    verification: 'Unverified',
    views: 1500,
    shares: 118,
    rating: 4.2,
    bookings: 506,
    subscription: 'Free Plan',
    image: image('1567789884554-0b844b597180'),
    motto: 'Build it here',
    address: '3 KG 7 Avenue, Kicukiro',
    phone: '+250 788 310 220',
    email: 'team@dmhub.org',
    website: 'dmhub.org',
    socials: [
      { platform: 'Instagram', link: 'https://instagram.com/dmhub' },
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/dmhub' },
    ],
    ownership: 'Inter-Government',
    categories: ['Additive Manufacturing', 'Industrial Automation'],
    services: ['Training (Industrial)', 'Research & Development'],
    serviceFees: [
      { service: 'Training (Industrial)', description: 'Additive manufacturing workshop', min: '100', max: '450', currency: 'USD' },
      { service: 'Research & Development', description: 'Prototype development', min: '300', max: '1800', currency: 'USD' },
    ],
    otherFees: [
      { name: 'Machine time', description: '3D printer and CNC usage', min: '15', max: '120', currency: 'USD' },
    ],
    scopes: ['Additive manufacturing workshops'],
    policies: ['Machines may not be operated unattended'],
    certifications: [
      cert('Rwanda Standards Board', 'RSB', '2024'),
    ],
    achievements: [],
    media: [image('1567789884554-0b844b597180')],
    responseTime: '< 12 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    workHours: ['8:00 AM – 6:00 PM'],
  },
  {
    id: 'ctr-6',
    name: 'Climate & Environmental Research',
    description: 'Solutions for a sustainable tomorrow through climate monitoring and water research.',
    field: 'Environmental',
    country: 'Morocco',
    city: 'Rabat',
    submittedBy: 'Fatima Zahra',
    submitterEmail: 'fatima.z@climateinst.org',
    submittedOn: 'Sep 28, 2026',
    submittedTime: '03:45 PM',
    createdAt: '2026-09-28T15:45:00Z',
    status: 'Pending Review',
    listingStatus: 'Pending Review',
    verification: 'Verified',
    views: 410,
    shares: 31,
    rating: 4.4,
    bookings: 142,
    subscription: 'Free Plan',
    image: image('1441974231531-c6227db76b6e'),
    motto: 'Measure, understand, act',
    address: '14 Avenue Moulay Youssef, Agdal',
    phone: '+212 537 77 21 09',
    email: 'contact@climateinst.org',
    website: 'climateinst.org',
    socials: [
      { platform: 'Twitter', link: 'https://x.com/climateinst' },
    ],
    ownership: 'NGO | Charity',
    categories: ['Climate Research', 'Water Resources', 'Conservation Biology'],
    services: ['Research & Development', 'Monitoring'],
    serviceFees: [
      { service: 'Monitoring', description: 'Coastal erosion monitoring', min: '180', max: '950', currency: 'USD' },
      { service: 'Research & Development', description: 'Environmental impact study', min: '400', max: '2200', currency: 'USD' },
    ],
    otherFees: [],
    scopes: ['Coastal erosion monitoring'],
    policies: ['Field data must be peer reviewed before release'],
    certifications: [
      cert('Ministry of Energy, Mines and Environment', 'Ministry', '2023', image('1441974231531-c6227db76b6e')),
    ],
    achievements: [
      award('Climate Action Recognition', 'Morocco Sustainability Council', '2024'),
    ],
    media: [image('1441974231531-c6227db76b6e')],
    responseTime: '< 24 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workHours: ['9:00 AM – 5:00 PM'],
  },
  {
    id: 'ctr-7',
    name: 'AI & Robotics Innovation Centre',
    description: 'Building intelligent solutions for Africa through applied AI and robotics.',
    field: 'Computer & ICT',
    country: 'Egypt',
    city: 'Cairo',
    submittedBy: 'Omar Hassan',
    submitterEmail: 'omr.h@airobo.org',
    submittedOn: 'Sep 25, 2026',
    submittedTime: '09:17 AM',
    createdAt: '2026-09-25T09:17:00Z',
    publishedBy: 'M. Osei',
    status: 'Approved',
    listingStatus: 'Published',
    verification: 'Pending',
    pendingUpdate: true,
    views: 1100,
    shares: 92,
    rating: 4.9,
    bookings: 620,
    subscription: 'Pro Plan',
    image: image('1485827404703-89b55fcc595e'),
    motto: 'Machines that work for us',
    address: '9 Al Bahr Al Azeem Street, Maadi',
    phone: '+20 2 2520 1188',
    email: 'hello@airobo.org',
    website: 'airobo.org',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/airobo' },
      { platform: 'Twitter', link: 'https://x.com/airobo' },
      { platform: 'Instagram', link: 'https://instagram.com/airobo' },
    ],
    ownership: 'Private',
    categories: ['AI & Machine Learning', 'Software Engineering', 'Cloud Computing'],
    services: ['Research & Development', 'Training (Industrial)'],
    serviceFees: [
      { service: 'Research & Development', description: 'Applied AI prototype development', min: '800', max: '4000', currency: 'USD' },
      { service: 'Training (Industrial)', description: 'Robotics bootcamp', min: '200', max: '700', currency: 'USD' },
    ],
    otherFees: [
      { name: 'Compute usage', description: 'GPU cluster access', min: '40', max: '300', currency: 'USD' },
    ],
    scopes: ['Autonomous drone navigation'],
    policies: ['Robotic cells must be fenced during test runs'],
    certifications: [
      cert('EOS Certification', 'Egyptian Organization for Standardization', '2024', image('1485827404703-89b55fcc595e')),
    ],
    achievements: [
      award('AI Innovation Excellence', 'Cairo Tech Week', '2025', image('1485827404703-89b55fcc595e')),
    ],
    media: [image('1485827404703-89b55fcc595e')],
    responseTime: '< 1 hour',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Sunday'],
    workHours: ['9:00 AM – 6:00 PM'],
  },
  {
    id: 'ctr-8',
    name: 'Genomics Research Institute',
    description: 'Genetic research for healthier communities and rare variant discovery.',
    field: 'Biology',
    country: 'Nigeria',
    city: 'Abuja',
    submittedBy: 'Chinwe Okofor',
    submitterEmail: 'chinwe.okofor@genomics.ng',
    submittedOn: 'Sep 22, 2026',
    submittedTime: '01:12 AM',
    createdAt: '2026-09-22T01:12:00Z',
    publishedBy: 'A. Diallo',
    status: 'Rejected',
    listingStatus: 'Published',
    verification: 'Verified',
    views: 290,
    shares: 18,
    rating: 4.0,
    bookings: 76,
    subscription: 'Free Plan',
    image: image('1532187863486-abf9dbad1b69'),
    motto: 'Reading the code of life',
    address: '21 Independence Avenue, Maitama',
    phone: '+234 9 461 2200',
    email: 'info@genomics.ng',
    website: 'genomics.ng',
    socials: [
      { platform: 'LinkedIn', link: 'https://linkedin.com/company/genomics-ng' },
    ],
    ownership: 'Private',
    categories: ['Biotechnology', 'Microbiology'],
    services: ['Research & Development', 'Diagnosis (Screening)'],
    serviceFees: [
      { service: 'Diagnosis (Screening)', description: 'Rare variant screening panel', min: '120', max: '650', currency: 'USD' },
    ],
    otherFees: [],
    scopes: ['Rare variant discovery'],
    policies: ['Consent is required for every sample'],
    certifications: [
      cert('National Health Research Ethics Committee', 'NHREC', '2024', image('1532187863486-abf9dbad1b69')),
    ],
    achievements: [],
    media: [image('1532187863486-abf9dbad1b69')],
    responseTime: '< 6 hours',
    workDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
    workHours: ['8:00 AM – 4:00 PM'],
    reason: 'Submitted gallery images did not meet the media requirements.',
  },
];

export const CENTRE_STATS = {
  total: 86,
  published: 64,
  approved: 64,
  pending: 14,
  rejected: 8,
  unpublished: 8,
};

export const CENTRE_TRENDS = {
  total: { change: '+12%', positive: true },
  published: { change: '+18%', positive: true },
  approved: { change: '+18%', positive: true },
  pending: { change: '+7%', positive: true },
  rejected: { change: '−5%', positive: false },
  unpublished: { change: '−5%', positive: false },
  views: { change: '+21%', positive: true },
  shares: { change: '+14%', positive: true },
};

/** Registration trend over the last eight weeks for the overview line chart. */
export const CENTRE_REGISTRATION_TREND = [
  { label: 'Sep 8', value: 4 },
  { label: 'Sep 15', value: 7 },
  { label: 'Sep 22', value: 6 },
  { label: 'Sep 29', value: 9 },
  { label: 'Oct 6', value: 11 },
  { label: 'Oct 13', value: 13 },
  { label: 'Oct 20', value: 15 },
  { label: 'Oct 27', value: 18 },
];
