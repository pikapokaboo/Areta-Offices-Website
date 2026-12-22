// Seed data for demo mode.
//
// The site content (copy, suites, testimonials, client logos) is the business's
// existing public website content.
// Everything under DEMO_* (accounts, bookings, enquiries) is FICTIONAL and exists
// only so the booking system and dashboards have something to show.

import { IMG } from '../lib/assets';

export const SEED_VERSION = 7;

// sha256("demo1234"). Demo accounts only, never used for real users.
const DEMO_PASSWORD_HASH = '0ead2060b65992dca4769af601a1b3a35ef38cfad2c2c465bb160ea764157c5d';
export const DEMO_PASSWORD = 'demo1234';

export const content = {
  announcement: {
    enabled: true,
    text: 'Limited number of Private Office Suites left! Call or email to book yours now! No GST! No worries about future GST hike!',
  },
  hero: {
    title: 'Areta Fitted Offices.',
    subtitle: 'Your fundamental shared workspace',
    tagline: 'We believe a space is what you make of it.',
  },
  intro:
    "Affordable fitted office spaces for your business right in the prime location of Singapore's Central Business District, with easy access to financial institutions, hotels, gyms, eateries, public transport and a wide range of other facilities nearby.",
  // Meeting room rules licensees must agree to before their first booking (from Areta's
  // "Guidelines for meeting rooms usage"). Editable under Website text; "version" changes
  // when the admin asks everyone to agree again.
  roomGuidelines: {
    version: '2026-12-22',
    title: 'Guidelines for meeting rooms usage in Areta Fitted Offices',
    intro:
      'Meeting Rooms in Areta Fitted Offices are provided for free use, for Licensees of Areta Fitted Offices, on a first-come-first-served basis. To facilitate users who need to use meeting rooms at specific fixed dates & times, you can reserve a room online: choose the date, then select your Start-Time and how long you need. As a general guide, please:',
    rules: [
      'Restrict your bookings to not more than 2 hours per reservation.',
      'If you do not utilize the Meeting Room 15 minutes after your reserved Start-Time, your reservation will be deemed as lapsed and other Licensees can take over usage of the Meeting Room thereafter.',
      'No Areta Fitted Offices staff is present to enforce adherence to Meeting Room reservations, and cooperation from all Licensees is required. However, should any Licensee(s) is/are found abusing the use of the Meeting Rooms, they will be banned from using the premises.',
      'Strictly no consumption of food is allowed in the meeting room.',
    ],
    closing: 'We appreciate all Licensees cooperation and understanding to ensure a peaceful and productive work environment.',
  },
  contact: {
    company: 'Areta Business Centre Pte Ltd',
    addressLine1: '105 Cecil Street Level 11,',
    addressLine2: 'The Octagon Singapore 069534',
    phone: '+65 6560 7988',
    fax: '+65 6562 6669',
    email: 'sales@aretaofficespace.com',
    hours: 'Monday – Friday, 8:30am – 6:00pm',
    mapQuery: 'The Octagon, 105 Cecil Street, Singapore 069534',
  },
  social: {
    linkedin: 'https://www.linkedin.com/company/13397528/',
    yelp: 'https://www.yelp.com.sg/biz/areta-offices-singapore',
  },
  pricingNote: 'No GST charged with effect from 1st February 2017.',
  testimonials: [
    {
      id: 't1',
      quote:
        'Clean and cozy fitted office. They provided many amenities as well. Definitely no regrets shifting our operations here.',
      name: 'Cj Ong',
      role: 'Head Manager',
      company: 'AUN Global Marketing Pte Ltd',
    },
    {
      id: 't2',
      quote:
        'Been using Areta premises as Global HQ for Fabtronics for several years now. Perfect location, great ambience and impeccable housekeeping make this a conducive and productive place for our expanding global semiconductor business!',
      name: 'Abbas K.',
      role: 'Managing Director',
      company: 'Fabtronics Pte Ltd',
    },
    {
      id: 't3',
      quote: 'Great customer service. Responsive, prompt and efficient. Willing to listen to suggestions and go the extra mile.',
      name: 'Jimmy Tay',
      role: 'EVP, Strategy & Corporate Development',
      company: 'Cisbay Global Pte Ltd',
    },
    {
      id: 't4',
      quote:
        "Areta provides a comfortable office environment with no-frills access to amenities as part of their attractive package, while conveniently situated in the heart of the CBD. Having been a tenant for 4 years, we will continue to value Areta's office support and good service.",
      name: 'Mervyn Kwan',
      role: 'Regional Director – Singapore',
      company: 'EQS Digital IR Pte Ltd',
    },
    {
      id: 't5',
      quote:
        "Areta's offices are clean, of good size and tenants here are professional. Julie and Cheryl are most helpful and forthcoming in assisting us to settle in.",
      name: 'Tan Joo Lian',
      role: 'Managing Consultant',
      company: 'Upper Spring Consulting Pte Ltd',
    },
    {
      id: 't6',
      quote:
        'Toilet very clean, internet upgraded as requested. Office manager is responsive to reported issues and was proactive in moving things off the floor when a water pipe burst.',
      name: 'Benjamin Koh',
      role: 'Chief Investment Officer',
      company: 'Lighthouse Advisors Pte Ltd',
    },
    {
      id: 't7',
      quote:
        "Areta office is the most recommended shared office in Singapore, not only because it's located in the centre of the CBD, but it also has beautiful offices with free meeting rooms, a lounge, showrooms and clean bathrooms. Most of the other companies on the same floor are SMBs, and the people here are very nice. It feels like we have many colleagues on the same floor.",
      name: 'Atsuro Banno',
      role: 'Founder & CEO',
      company: 'Haku Pte Ltd',
    },
    {
      id: 't8',
      quote:
        'Areta Fitted Offices suits our start-up needs very well. Presentable, professional and with a great location. The Areta team is always proactive, professional and helpful to our needs. Very affordable and well maintained.',
      name: 'Cheng LM',
      role: 'CFO',
      company: 'Gmedes Pte Ltd',
    },
  ],
};

export const clients = [
  { name: 'Fabtronics', logo: IMG + 'clients/fabtronics.jpg', url: 'https://www.fabtronics.com.sg/' },
  { name: 'CSH', logo: IMG + 'clients/csh.jpg', url: 'http://www.cshservices.com/' },
  { name: 'Longfin', logo: IMG + 'clients/longfin.jpg', url: 'http://longfincorp.com' },
  { name: 'AUN Global Marketing', logo: IMG + 'clients/aun-global.jpg', url: 'https://www.aun-singapore.com.sg' },
  { name: '3C Wireless', logo: IMG + 'clients/3c-wireless.jpg', url: 'http://3c-wireless.com/en/index.html' },
  { name: 'EQS Group', logo: IMG + 'clients/eqs.jpg', url: 'https://asia.eqs.com/' },
  { name: 'Haku', logo: IMG + 'clients/haku.jpg', url: 'http://haku.sg/' },
  { name: 'Cisbay', logo: IMG + 'clients/cisbay.jpg', url: 'http://cisbay.com/' },
  { name: 'Traction Digital', logo: IMG + 'clients/traction-digital.jpg', url: 'https://tractiondigital.com/' },
  { name: 'Lighthouse Advisors', logo: IMG + 'clients/lighthouse-advisors.jpg', url: 'http://www.lighthouse-advisors.com/' },
  { name: 'Gmedes', logo: IMG + 'clients/gmedes.jpg', url: 'http://www.gmedes.com/' },
  { name: 'Copernicus Consulting', logo: IMG + 'clients/copernicus.jpg', url: 'http://www.copernicusworld.com/' },
  { name: 'Upper Spring Consulting', logo: IMG + 'clients/upper-spring.jpg', url: 'https://www.upper-spring.com' },
];

export const gallery = [
  { src: IMG + 'octagon-palms.jpg', caption: 'The Octagon' },
  { src: IMG + 'main-building.jpg', caption: 'Main Building' },
  { src: IMG + 'lobby.jpg', caption: 'Lobby Waiting Area' },
  { src: IMG + 'suite-large-window.jpg', caption: 'Medium/Large Fitted Office Suite' },
  { src: IMG + 'meeting-room-large.jpg', caption: 'Meeting Room' },
  { src: IMG + 'meeting-room-small.jpg', caption: 'Meeting Room' },
  { src: IMG + 'room-glass.jpg', caption: 'Glass Meeting Room' },
  { src: IMG + 'common-area.jpg', caption: 'Common Area' },
  { src: IMG + 'corridor-suites.jpg', caption: 'Corridor' },
  { src: IMG + 'shared-work-area.jpg', caption: 'Shared Work Area' },
  { src: IMG + 'workstation-window.jpg', caption: 'Window Workstation' },
  { src: IMG + 'print-area.jpg', caption: 'Printing Area' },
  { src: IMG + 'main-entrance.jpg', caption: 'Main Entrance' },
  { src: IMG + 'pantry-bar.jpg', caption: 'Pantry' },
  { src: IMG + 'pantry.jpg', caption: 'Pantry' },
  { src: IMG + 'octagon-street.jpg', caption: 'The Octagon, street view' },
  { src: IMG + 'restroom.jpg', caption: 'Restroom' },
];

// Every photo the developer can replace from "Website images" (dashboard).
// `site.images` in the data only stores the ones that were changed.
export const IMAGE_SLOTS = [
  { key: 'homeHero', label: 'Homepage banner', where: 'Home page, behind the headline', src: IMG + 'hero-octagon.jpg' },
  { key: 'homeIntro', label: 'Homepage intro photo', where: 'Home page, "About Areta"', src: IMG + 'suite-large-window.jpg' },
  { key: 'homeIntroInset', label: 'Homepage intro, small photo', where: 'Home page, overlapping the intro photo', src: IMG + 'workstation-window.jpg' },
  { key: 'homeMeeting', label: 'Homepage meeting rooms photo', where: 'Home page, "Meeting rooms"', src: IMG + 'meeting-room-large.jpg' },
  { key: 'aboutBanner', label: 'About us banner', where: 'About us page', src: IMG + 'octagon-palms.jpg' },
  { key: 'workstationsBanner', label: 'Workstations banner', where: 'Workstations page', src: IMG + 'corridor.jpg' },
  { key: 'galleryBanner', label: 'Gallery banner', where: 'Gallery page', src: IMG + 'lobby.jpg' },
  { key: 'pricingBanner', label: 'Pricing banner', where: 'Pricing & Availability page', src: IMG + 'suite-1116.jpg' },
  { key: 'tourBanner', label: 'Book a Tour banner', where: 'Book A Tour page', src: IMG + 'main-entrance.jpg' },
  { key: 'defaultBanner', label: 'Other pages banner', where: 'Privacy policy, terms and other pages', src: IMG + 'main-building.jpg' },
  { key: 'ws-1-3', label: '1–3 workstation suites', where: 'Suite card and its page', src: IMG + 'suite-small-window.jpg' },
  { key: 'ws-3-5', label: '3–5 workstation suites', where: 'Suite card and its page', src: IMG + 'suite-1116.jpg' },
  { key: 'ws-5-6', label: '5–6 workstation suites', where: 'Suite card and its page', src: IMG + 'suite-medium.jpg' },
  { key: 'ws-7-11', label: '7–11 workstation suites', where: 'Suite card and its page', src: IMG + 'suite-large-window.jpg' },
];

/** Editable website media: page photos, gallery and licensee logos. */
export function defaultSite() {
  return {
    images: {},
    gallery: gallery.map((g, i) => ({ id: `g${i + 1}`, ...g })),
    clients: clients.map((c, i) => ({ id: `c${i + 1}`, ...c })),
  };
}

// Slugs match the old WordPress URLs so existing Google links keep working.
export const workstationTypes = [
  {
    id: '1-3',
    slug: '1-3-workstations',
    title: '1-3 Workstations Internal Office Suites',
    shortTitle: '1–3 Workstations',
    tagline: 'Create space that will help you find the inspiration',
    image: IMG + 'suite-small-window.jpg',
    summary:
      'Private office suites in a large managed workspace: cost-effective, efficient, and without compromising the privacy your work requires.',
    description: [
      'Private office suites in a large managed workspace environment offer your company a cost-effective and efficient solution for your workspace needs without compromising the privacy your work requires.',
      "Located in Singapore's prestigious Central Business District, these ready-fitted 1-3 workstation small private office suites are suitable for new start-ups, small businesses or even as temporary offices with a small number of employees.",
      'Here at Areta Fitted Offices, you can focus on building up your business without being bogged down by trivial, yet indispensable, matters like renovation, furniture, utilities and cleaning. As your business grows, you have the flexibility to upgrade to a bigger office suite within Areta Fitted Offices that accommodates more workstations, or take up a few more suites and set your preferred configuration without too much hassle.',
    ],
  },
  {
    id: '3-5',
    slug: '3-to-5-workstations-office-internal-and-window-office-suites',
    title: '3-5 Workstations Internal/Window Office Suites',
    shortTitle: '3–5 Workstations',
    tagline: 'Find the inspiration in your created space',
    image: IMG + 'suite-1116.jpg',
    summary:
      'A cross between a traditional bare office and a fully serviced office: ready for immediate use, and you only pay for the space you need.',
    description: [
      "Areta's Fitted Offices function as a cross between a traditional bare office and a fully serviced office: office space is ready for immediate use, yet retains the flexibility to let you pay only for the specific space you require.",
      "Located in Singapore's prestigious Central Business District, these ready-fitted 3-5 workstation small private office suites, equipped with ergonomic furniture, are suitable for new start-ups, small businesses or even as temporary offices with 3 to 5 employees.",
      'You can focus on building up your business without being bogged down by trivial, yet indispensable, matters like renovation, furniture, utilities and cleaning. As your business grows, you have the flexibility to upgrade to a bigger office suite within Areta Fitted Offices that accommodates more workstations, or take up a few more suites and set your preferred configuration without too much hassle.',
    ],
  },
  {
    id: '5-6',
    slug: '5-6-workstations-window-office-suites',
    title: '5-6 Workstations Window Office Suites',
    shortTitle: '5–6 Workstations',
    tagline: 'Furnished office for small to medium-sized businesses',
    image: IMG + 'suite-medium.jpg',
    summary:
      'Medium-sized private window suites, ready to use with minimal setting up. Ideal for teams of 5 to 6.',
    description: [
      "Areta Fitted Offices offers you a cost-effective and efficient solution by providing renovated, pre-furnished and pre-fitted individual offices within a large managed workspace at The Octagon, a 3-minute walk from Telok Ayer MRT station and 5 minutes from Raffles Place and Tanjong Pagar MRT stations, right in the heart of Singapore's CBD.",
      'These medium-sized 5-6 workstation private office suites are ready for use with minimal setting up or configuration, and are suitable for start-ups, small to medium-sized businesses or even as temporary offices with 5 to 6 employees.',
      'You can focus on building up your business without being bogged down by trivial, yet indispensable, matters like renovation, furniture, utilities and cleaning. As your business grows, you have the flexibility to upgrade to a bigger office suite within Areta Fitted Offices, or take up a few more suites and set your preferred configuration without too much hassle.',
    ],
  },
  {
    id: '7-11',
    slug: '7-11-workstations-window-office-suites',
    title: '7-11 Workstations Window Office Suites',
    shortTitle: '7–11 Workstations',
    tagline: 'Fitted office suites for mid to large-sized businesses',
    image: IMG + 'suite-large-window.jpg',
    summary:
      'Renovated, pre-furnished and pre-fitted large window suites within a managed workspace at The Octagon.',
    description: [
      "Areta Fitted Offices offers you a cost-effective and efficient solution by providing renovated, pre-furnished and pre-fitted individual offices within a large managed workspace at The Octagon, a 3-minute walk from Telok Ayer MRT station and 5 minutes from Raffles Place and Tanjong Pagar MRT stations, right in the heart of Singapore's CBD.",
      'These medium/large 7-11 workstation private office suites are ready for use with minimal setting up or configuration, and are suitable for start-ups, medium to large businesses or even as temporary offices with 7 to 11 employees.',
      'You can focus on building up your business without being bogged down by trivial, yet indispensable, matters like renovation, furniture, utilities and cleaning. As your business grows, you have the flexibility to take up a few more office suites and combine them into an even bigger office, with your preferred configuration, without too much hassle.',
    ],
  },
];

const suiteRows = [
  // number, type, capacity, category, status, price
  ['1101', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1102', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1103', 'Window', '3-4', '3-5', 'Occupied'],
  ['1104', 'Window', '3-5', '3-5', 'Occupied'],
  ['1105', 'Window', '3-5', '3-5', 'Occupied'],
  ['1106', 'Window', '4-5', '3-5', 'Occupied'],
  ['1107', 'Window', '3-5', '3-5', 'Occupied'],
  ['1108', 'Window', '3-5', '3-5', 'Available', 2699],
  ['1109', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1110', 'Window', '7-11', '7-11', 'Occupied'],
  ['1111', 'Window', '3-5', '3-5', 'Occupied'],
  ['1112', 'Window', '5-6', '5-6', 'Occupied'],
  ['1113', 'Internal', '3-5', '3-5', 'Occupied'],
  ['1114', 'Window', '5-6', '5-6', 'Occupied'],
  ['1115', 'Window', '5-6', '5-6', 'Occupied'],
  ['1116', 'Window', '3-5', '3-5', 'Occupied'],
  ['1117', 'Window', '5-6', '5-6', 'Occupied'],
  ['1118', 'Window', '1-3', '1-3', 'Occupied'],
  ['1119', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1120', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1121', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1122', 'Internal', '1-3', '1-3', 'Occupied'],
  ['1123', 'Window', '5-6', '5-6', 'Occupied'],
  ['1124', 'Window', '1-3', '1-3', 'Occupied'],
  ['1125', 'Window', '1-3', '1-3', 'Available', 1599],
  ['1126', 'Window', '3-5', '3-5', 'Available', 1999],
  ['1127', 'Window', '3-5', '3-5', 'Available', 1999],
  ['1128', 'Window', '3-5', '3-5', 'Occupied'],
  ['1129', 'Window', '5-6', '5-6', 'Occupied'],
];

/** Sort order for suites: by number, so "2-01" comes before "10-01". */
export const bySuiteNumber = (a, b) => String(a.number).localeCompare(String(b.number), undefined, { numeric: true });

/** A suite's id is its number, made safe for use as a document id. */
export const suiteId = (number) => String(number).trim().replace(/[\/\s]+/g, '-');

export const suites = suiteRows.map(([number, type, capacity, category, status, price]) => ({
  id: number,
  number,
  type,
  capacity,
  category,
  status,
  price: price ?? null,
}));

// Capacities are placeholders: the admin can edit them under "Rooms & rules".
export const rooms = [
  {
    id: 'room-a',
    name: 'Meeting Room A',
    kind: 'Meeting room',
    capacity: 6,
    image: IMG + 'meeting-room-large.jpg',
    features: ['Glass whiteboard', 'Wi-Fi', 'Round table'],
    active: true,
  },
  {
    id: 'room-b',
    name: 'Meeting Room B',
    kind: 'Meeting room',
    capacity: 4,
    image: IMG + 'meeting-room-small.jpg',
    features: ['Glass whiteboard', 'Wi-Fi', 'Privacy blinds'],
    active: true,
  },
  {
    id: 'pod',
    name: 'Meeting Pod',
    kind: 'Meeting pod',
    capacity: 2,
    image: IMG + 'room-glass.jpg',
    features: ['Quiet calls', 'Wi-Fi'],
    active: true,
  },
];

export const bookingSettings = {
  slotMinutes: 30,
  maxDurationMinutes: 120,
  advanceDays: 30,
  openTime: '00:00',
  closeTime: '24:00',
  openDays: [0, 1, 2, 3, 4, 5, 6],
  maxUpcomingPerTenant: 0, // 0 = unlimited
};

// ── Fictional demo data ──────────────────────────────────────────────────
// Uses the reserved example.com domain so no real inbox is ever contacted.
export const DEMO_USERS = [
  { id: 'u-admin', name: 'Alex Admin', email: 'admin@example.com', role: 'admin', company: 'Areta (demo)', suite: '' },
  { id: 'u-jane', name: 'Jane Tan', email: 'licensee@example.com', role: 'tenant', company: 'Brightpath Consulting', suite: '1104' },
  { id: 'u-marcus', name: 'Marcus Lim', email: 'marcus@example.com', role: 'tenant', company: 'Northwind Analytics', suite: '1112' },
  { id: 'u-priya', name: 'Priya Nair', email: 'priya@example.com', role: 'tenant', company: 'Lumen Legal', suite: '1119' },
  { id: 'u-daniel', name: 'Daniel Ong', email: 'daniel@example.com', role: 'tenant', company: 'Harbour & Co', suite: '1110' },
  { id: 'u-sam', name: 'Sam Lee', email: 'user@example.com', role: 'user', company: '', suite: '' },
  { id: 'u-wei', name: 'Wei Ling Goh', email: 'weiling@example.com', role: 'user', company: 'Prospective licensee', suite: '' },
].map((u) => ({ ...u, passwordHash: DEMO_PASSWORD_HASH, createdAt: '2026-01-05T09:00:00.000Z' }));

export const DEMO_QUICK_LOGINS = [
  { label: 'Licensee', email: 'licensee@example.com', hint: 'Jane Tan · Suite 1104' },
  { label: 'Admin', email: 'admin@example.com', hint: 'Manage the whole site' },
  { label: 'Standard account', email: 'user@example.com', hint: 'Not a licensee yet' },
];

const TITLES = ['Client meeting', 'Team stand-up', 'Interview', 'Project review', 'Call with supplier', 'Planning session', 'Board prep', ''];

/** Generates bookings around "today" so the demo always looks lived-in. */
export function generateDemoBookings(now = new Date(), days = 7) {
  const tenants = DEMO_USERS.filter((u) => u.role === 'tenant');
  const roomIds = rooms.map((r) => r.id);
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const bookings = [];
  for (let d = -2; d < days; d++) {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
    for (const roomId of roomIds) {
      let hour = 8 + Math.floor(rand() * 3);
      const count = 1 + Math.floor(rand() * 3);
      for (let i = 0; i < count && hour < 20; i++) {
        const startMin = rand() > 0.5 ? 30 : 0;
        const duration = [30, 60, 60, 90, 120][Math.floor(rand() * 5)];
        const start = new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, startMin);
        const end = new Date(start.getTime() + duration * 60000);
        const user = tenants[Math.floor(rand() * tenants.length)];
        bookings.push({
          id: `demo-${roomId}-${d}-${i}`,
          roomId,
          userId: user.id,
          title: TITLES[Math.floor(rand() * TITLES.length)],
          start: start.toISOString(),
          end: end.toISOString(),
          createdAt: new Date(start.getTime() - 86400000 * 2).toISOString(),
        });
        hour = end.getHours() + 1 + Math.floor(rand() * 3);
      }
    }
  }
  return bookings;
}

export function generateDemoEnquiries(now = new Date()) {
  const ago = (h) => new Date(now.getTime() - h * 3600000).toISOString();
  return [
    {
      id: 'enq-1',
      kind: 'tour',
      name: 'Rachel Koh',
      email: 'rachel.koh@example.com',
      phone: '+65 9000 0001',
      suite: '1108',
      preferredDate: '',
      message: 'Hi, we are a team of 4 looking to move in by March. Could we view suite 1108 next week?',
      status: 'new',
      createdAt: ago(5),
    },
    {
      id: 'enq-2',
      kind: 'reminder',
      name: 'Kenneth Ho',
      email: 'kenneth.ho@example.com',
      phone: '',
      suite: '1110',
      message: 'Please let me know when a 7-11 workstation suite frees up.',
      status: 'new',
      createdAt: ago(30),
    },
    {
      id: 'enq-3',
      kind: 'tour',
      name: 'Aisha Rahman',
      email: 'aisha.r@example.com',
      phone: '+65 9000 0002',
      suite: '',
      preferredDate: '',
      message: 'Interested in a 1-3 workstation suite for a small start-up.',
      status: 'handled',
      createdAt: ago(80),
    },
  ];
}

/** Real site content only, no fictional people. Firebase mode starts from this. */
export function createPublicState() {
  return {
    content: structuredClone(content),
    site: defaultSite(),
    suites: structuredClone(suites),
    suitesUpdatedAt: null,
    rooms: structuredClone(rooms),
    bookingSettings: structuredClone(bookingSettings),
    users: [],
    bookings: [],
    enquiries: [],
    sessionId: null,
    authReady: false,
    seeded: null,
  };
}

export function createSeedState(now = new Date()) {
  return {
    version: SEED_VERSION,
    content: structuredClone(content),
    site: defaultSite(),
    suites: structuredClone(suites),
    suitesUpdatedAt: '2026-02-02T09:00:00.000Z',
    rooms: structuredClone(rooms),
    bookingSettings: structuredClone(bookingSettings),
    users: structuredClone(DEMO_USERS),
    bookings: generateDemoBookings(now),
    enquiries: generateDemoEnquiries(now),
  };
}
