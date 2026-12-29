export interface FAQItem {
  question: string;
  answer: string;
}

export interface FAQCategory {
  id: string;
  title: string;
  items: FAQItem[];
}

export const FAQ_CATEGORIES: FAQCategory[] = [
  {
    id: 'about-the-platform',
    title: 'About the Platform',
    items: [
      {
        question: 'What is this platform about?',
        answer:
          "It's a centralized hub for science & technology — connecting schools, learners, professionals, establishments, innovators and opportunities across all levels.",
      },
      {
        question: 'Who can use it?',
        answer:
          'Students, teachers, parents, professionals, corporations, specialists and institutions from primary to tertiary levels.',
      },
    ],
  },
  {
    id: 'educational-institutes',
    title: 'Educational Institutes',
    items: [
      {
        question: 'What Educational Institutes can be listed?',
        answer:
          '"Universities" alongside "Primary & Secondary Schools" globally can be listed. Listed institutes must have the capacity to host African students and help them facilitate their academic requirements.',
      },
      {
        question: 'How can a school get listed?',
        answer:
          'Schools can apply through our "Add Institution" feature. Our verification team reviews details before publishing.',
      },
      {
        question: 'How do you ensure schools are genuine?',
        answer:
          'Each listing is verified through trusted verification channels before being made public.',
      },
    ],
  },
  {
    id: 'scientists-technologists',
    title: 'Scientists & Technologists',
    items: [
      {
        question: 'Who can be listed as Scientists & Technologists?',
        answer:
          'Professionals globally that can offer services in different science and technology fields can be listed.',
      },
      {
        question: 'How do I get listed as a Scientist or Technologist?',
        answer:
          'Sign in, visit the "Scientists & Technologists" section on your dashboard, and click on "add Scientist & Technologist" to list your services under selected category.',
      },
      {
        question: 'How can I delist my services as a Scientist or Technologist?',
        answer:
          'Sign in, visit the "Scientists & Technologists" section on your dashboard, select the preferred profile and click on "remove Scientist & Technologist" to delist and deactivate your profile as a Scientist & Technologist. Note that deactivation will clear all your stats and reactivation will require a fresh subscription fee.',
      },
    ],
  },
  {
    id: 'specialist-centers',
    title: 'Specialist Centers',
    items: [
      {
        question: 'What Specialist Centers can be listed?',
        answer:
          'Specialist establishments globally can be listed. These establishments must be capable of hosting African users and helping them facilitate their travel requirements.',
      },
      {
        question: 'How can I get my Specialist Establishment listed?',
        answer:
          'Sign in, visit the "Specialist Centers" section on your dashboard, and click on "add Specialist Center" publish your establishment under selected category.',
      },
      {
        question: 'How can I delist my Specialist Center?',
        answer:
          'Sign in, visit the "Specialist Center" section on your dashboard, select the preferred center and click on "remove Specialist Center" to delist and deactivate that center. Note that deactivation will clear all the stats of the center and reactivation will require a fresh subscription fee.',
      },
    ],
  },
  {
    id: 'afro-innovations',
    title: 'Afro-Innovations',
    items: [
      {
        question: 'Who can publish their innovations?',
        answer: 'Only inventors and innovators of African descent.',
      },
      {
        question: 'How can I get my Innovations published?',
        answer:
          'Sign in, visit the "Afro – Innovations" section on your dashboard, and click on "add Innovations" publish your innovation under selected category.',
      },
      {
        question: 'How can I delist my Innovation?',
        answer:
          'Sign in, visit the "Afro – Innovations" section on your dashboard, select the preferred innovation and click on "remove Innovation" to delist and deactivate that innovation. Note that deactivation will clear all the stats on the innovation and reactivation will require a fresh subscription fee.',
      },
    ],
  },
  {
    id: 'competitions',
    title: 'Competitions',
    items: [
      {
        question: 'Who can participate in competitions?',
        answer:
          'Only individuals of African descent, currently residing in any African country.',
      },
      {
        question: 'How do I participate in competitions?',
        answer:
          'Sign in, visit the "Competitions" section on your dashboard, and register under your preferred category.',
      },
      {
        question: 'Are there prizes or certificates?',
        answer:
          "Yes. Winners receive digital certificates, recognition badges, and sometimes sponsored competition's prizes.",
      },
    ],
  },
  {
    id: 'voting',
    title: 'Voting',
    items: [
      {
        question: 'Who can vote?',
        answer: 'Our community of users signed into the platform is eligible to vote.',
      },
      {
        question: 'Why do we need to vote?',
        answer:
          'Votes enable the platform to take unbiased decisions on important aspects of the platform. Votes help us understand the mind of our users on different subject matters.',
      },
      {
        question: 'What do we vote on?',
        answer:
          'Decision making aspects of our network that directly affect our community of users are subject to voting. That way, we capture a fair representation of the opinion of our users before implementation.',
      },
    ],
  },
  {
    id: 'awards',
    title: 'Awards',
    items: [
      {
        question: 'Why are awards given?',
        answer:
          'Awards are given to recognize the outstanding performance of individuals and brands in our different enlightenment programs/schemes. We reward users for their skill, craft, dedication and support which in turn gains them global recognition through our platform.',
      },
      {
        question: 'Who gets awards?',
        answer:
          'Professionals, competitors, corporations, students, institutes, specialist centers, team members, sponsors, innovators and donors.',
      },
      {
        question: 'How unique are the awards?',
        answer:
          'Every award presented is verifiable in our platform. Given that our platform is global, awards from us are considered authentic and well deserved.',
      },
      {
        question: 'In what forms are the awards?',
        answer:
          "Depending on what you're recognized for, our awards can be in a form of scholarships, plaques, certificates, medals, grand prices and publicity.",
      },
    ],
  },
  {
    id: 'sponsors',
    title: 'Sponsors',
    items: [
      {
        question: 'Who are sponsors?',
        answer:
          'These are individuals or brands that are in an existing partnership with our network. Sponsors help us expand operations across the African continent and beyond. Our sponsors are genuine and of good reputation.',
      },
      {
        question: 'What is my benefit as a sponsor?',
        answer:
          'As a sponsor, we help you grow your business and influence globally. We can also provide technical support for your brand in areas our expertise cover.',
      },
    ],
  },
  {
    id: 'volunteering',
    title: 'Volunteering',
    items: [
      {
        question: 'Who are volunteers?',
        answer:
          'Volunteers are individuals that work with the network towards expanding its global reach. They become team members by sharing in the same goals of the network and working towards actualizing them.',
      },
      {
        question: 'What are my tasks as a volunteer?',
        answer:
          'Volunteers are involved in regional activities like marketing, surveys, supervision, hosting, coordinating, etc.',
      },
      {
        question: 'What are my benefits as a volunteer?',
        answer:
          'As a volunteer, you maintain close contact with the network. Depending on level of input and qualification, you can obtain reference letters, become fully employed with us and enjoy other monetary/non-monetary benefits.',
      },
      {
        question: 'How do I volunteer?',
        answer:
          'You can become a volunteer for the platform by applying under the "Become a Volunteer" section on your dashboard.',
      },
    ],
  },
  {
    id: 'donations',
    title: 'Donations',
    items: [
      {
        question: 'Who can donate?',
        answer:
          'Individuals and brands that believe in the solutions our network create. Anyone that appreciates our efforts towards solving the problems that plague the African continent can donate to our course.',
      },
      {
        question: 'How are my donations used?',
        answer:
          'Donations help us run our operations, expand our network and stabilize our internal framework.',
      },
      {
        question: 'How are donors recognized?',
        answer:
          'Donors are highly appreciated by our network. We recognize them through honorary awards, annual publications and partnerships.',
      },
    ],
  },
  {
    id: 'accounts-and-privacy',
    title: 'Accounts and Privacy',
    items: [
      {
        question: 'How do I create, manage or delete my account?',
        answer:
          'Click "Sign Up" or "Profile Settings" to create or manage your account respectively. Contact support for deletion requests.',
      },
      {
        question: 'How is my data protected?',
        answer:
          'All personal data is encrypted and used strictly within our privacy guidelines.',
      },
    ],
  },
  {
    id: 'technical-and-support',
    title: 'Technical and Support',
    items: [
      {
        question: "What if I can't log in?",
        answer: 'Use the "Forgot Password" option or contact support for assistance.',
      },
      {
        question: 'How can I report an issue or give feedback?',
        answer:
          'To report issues, use our "Feedback" icon located at the bottom-right section of your screen. Alternatively, you can visit our "Contact" page or email us directly.',
      },
    ],
  },
];

export const TOTAL_FAQ_COUNT = FAQ_CATEGORIES.reduce(
  (total, category) => total + category.items.length,
  0,
);
