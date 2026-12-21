// Seed data for demo mode.
//
// The site content (copy, suites, testimonials, client logos) is the business's
// existing public website content.
// Everything under DEMO_* (accounts, bookings, enquiries) is FICTIONAL and exists
// only so the booking system and dashboards have something to show.

export const SEED_VERSION = 3;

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
        "Setting up a new office in a distant territory can be a huge challenge. Areta made it a trouble-free experience. Their approach is flexible and their facilities are ideal in that the office suites are private, separate and offer an independence to the company client. Coupled with the useful shared facilities they are ideal for start-ups and beyond.",
      name: 'Andy Hudson',
      role: 'Chairman',
      company: 'Visual Energy Pte Ltd',
    },
    {
      id: 't2',
      quote:
        'Areta Fitted Offices suits our start-up needs very well. Presentable, professional and with a great location. The Areta team is always proactive, professional and helpful to our needs. Very affordable and well maintained.',
      name: 'Cheng LM',
      role: 'CFO',
      company: 'Gmedes Pte Ltd',
    },
    {
      id: 't3',
      quote:
        "Areta provides a comfortable office environment with no-frills access to amenities as part of their attractive package, while conveniently situated in the heart of the CBD. Having been a tenant for 4 years, we will continue to value Areta's office support and good service.",
      name: 'Mervyn Kwan',
      role: 'Regional Director – Singapore',
      company: 'EQS Digital IR Pte Ltd',
    },
    {
      id: 't4',
      quote: 'Great customer service. Responsive, prompt and efficient. Willing to listen to suggestions and go the extra mile.',
      name: 'Jimmy Tay',
      role: 'EVP Strategy & Corporate Development',
      company: 'Cisbay Global Pte Ltd',
    },
  ],
};

export const clients = [
  { name: '3C Wireless', logo: '/images/clients/3c-wireless.jpg' },
  { name: 'Upper Spring', logo: '/images/clients/upper-spring.jpg' },
  { name: 'CSH', logo: '/images/clients/csh.jpg' },
  { name: 'Cisbay', logo: '/images/clients/cisbay.jpg' },
  { name: 'Haku', logo: '/images/clients/haku.jpg' },
  { name: 'EQS Group', logo: '/images/clients/eqs.jpg' },
  { name: 'AUN Global Marketing', logo: '/images/clients/aun-global.jpg' },
  { name: 'Lighthouse Advisors', logo: '/images/clients/lighthouse-advisors.jpg' },
  { name: 'Traction Digital', logo: '/images/clients/traction-digital.jpg' },
];

export const gallery = [
  { src: '/images/main-building.jpg', caption: 'Main Building' },
  { src: '/images/lobby.jpg', caption: 'Lobby Waiting Area' },
  { src: '/images/suite-large-window.jpg', caption: 'Medium/Large Fitted Office Suite' },
  { src: '/images/meeting-rooms.jpg', caption: 'Meeting Rooms' },
  { src: '/images/common-area.jpg', caption: 'Common Area' },
  { src: '/images/corridor.jpg', caption: 'Corridor' },
  { src: '/images/shared-work-area.jpg', caption: 'Shared Work Area' },
  { src: '/images/workstation-window.jpg', caption: 'Window Workstation' },
  { src: '/images/main-entrance.jpg', caption: 'Main Entrance' },
  { src: '/images/pantry.jpg', caption: 'Pantry' },
  { src: '/images/meeting-room-2.jpg', caption: 'Meeting Pod' },
  { src: '/images/restroom.jpg', caption: 'Restroom' },
];

// Slugs match the old WordPress URLs so existing Google links keep working.
export const workstationTypes = [
  {
    id: '1-3',
    slug: '1-3-workstations',
    title: '1-3 Workstations Internal Office Suites',
    shortTitle: '1–3 Workstations',
    tagline: 'Create space that will help you find the inspiration',
    image: '/images/suite-small-window.jpg',
    summary:
      'Private office suites in a large managed workspace: cost-effective, efficient, and without compromising the privacy your work requires.',
    description: [
      'Private office suites in a large managed workspace environment offer your company a cost-effective and efficient solution for your workspace needs without compromising the privacy your work requires.',
      "Located in Singapore's prestigious Central Business District, these ready-fitted 1-3 workstation suites suit new start-ups, small businesses, or temporary offices with a small team.",
      'As your business grows, you can upgrade to a bigger suite within Areta Fitted Offices, or take up a few more suites in your preferred configuration, without the hassle.',
    ],
  },
  {
    id: '3-5',
    slug: '3-to-5-workstations-office-internal-and-window-office-suites',
    title: '3-5 Workstations Internal/Window Office Suites',
    shortTitle: '3–5 Workstations',
    tagline: 'Find the inspiration in your created space',
    image: '/images/suite-1116.jpg',
    summary:
      'A cross between a traditional bare office and a fully serviced office: ready for immediate use, and you only pay for the space you need.',
    description: [
      'Functioning as a cross between a traditional bare office and a fully serviced office, Areta Fitted Offices offers spaces that are ready for immediate use, yet flexible enough that you only pay for the space you require.',
      'These ready-fitted 3-5 workstation suites come with ergonomic furniture and suit new start-ups, small businesses, or temporary offices with 3 to 5 employees.',
      'Focus on building your business without getting bogged down by renovation, furniture, utilities or cleaning. We handle all of that here.',
    ],
  },
  {
    id: '5-6',
    slug: '5-6-workstations-window-office-suites',
    title: '5-6 Workstations Window Office Suites',
    shortTitle: '5–6 Workstations',
    tagline: 'Furnished office for small to medium-sized businesses',
    image: '/images/suite-medium.jpg',
    summary:
      'Medium-sized private window suites, ready to use with minimal setting up. Ideal for teams of 5 to 6.',
    description: [
      'These medium-sized 5-6 workstation private office suites are ready to use with minimal setting up or configuration, and suit start-ups, small to medium-sized businesses, or temporary offices with 5 to 6 employees.',
      "Just a 3-minute walk from Telok Ayer MRT and 5 minutes from Raffles Place and Tanjong Pagar MRT, right in the heart of Singapore's CBD.",
      'As your business grows, upgrade to a bigger suite or combine suites in your preferred configuration, without the hassle.',
    ],
  },
  {
    id: '7-11',
    slug: '7-11-workstations-window-office-suites',
    title: '7-11 Workstations Window Office Suites',
    shortTitle: '7–11 Workstations',
    tagline: 'Fitted office suites for mid to large-sized businesses',
    image: '/images/suite-large-window.jpg',
    summary:
      'Renovated, pre-furnished and pre-fitted large window suites within a managed workspace at The Octagon.',
    description: [
      'Areta Fitted Offices offers a cost-effective and efficient solution: renovated, pre-furnished and pre-fitted individual offices within a large managed workspace at The Octagon.',
      'These medium/large 7-11 workstation private suites are ready to use with minimal setting up, and suit start-ups, medium to large businesses, or temporary offices with 7 to 11 employees.',
      'Need more room? Take up adjoining suites and combine them into an even bigger office with your preferred configuration.',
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
    image: '/images/meeting-rooms.jpg',
    features: ['Glass whiteboard', 'Wi-Fi', 'Round table'],
    active: true,
  },
  {
    id: 'room-b',
    name: 'Meeting Room B',
    kind: 'Meeting room',
    capacity: 4,
    image: '/images/meeting-room-2.jpg',
    features: ['Glass whiteboard', 'Wi-Fi', 'Privacy blinds'],
    active: true,
  },
  {
    id: 'pod',
    name: 'Meeting Pod',
    kind: 'Meeting pod',
    capacity: 2,
    image: '/images/shared-work-area.jpg',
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
  { id: 'u-jane', name: 'Jane Tan', email: 'tenant@example.com', role: 'tenant', company: 'Brightpath Consulting', suite: '1104' },
  { id: 'u-marcus', name: 'Marcus Lim', email: 'marcus@example.com', role: 'tenant', company: 'Northwind Analytics', suite: '1112' },
  { id: 'u-priya', name: 'Priya Nair', email: 'priya@example.com', role: 'tenant', company: 'Lumen Legal', suite: '1119' },
  { id: 'u-daniel', name: 'Daniel Ong', email: 'daniel@example.com', role: 'tenant', company: 'Harbour & Co', suite: '1110' },
  { id: 'u-sam', name: 'Sam Lee', email: 'user@example.com', role: 'user', company: '', suite: '' },
  { id: 'u-wei', name: 'Wei Ling Goh', email: 'weiling@example.com', role: 'user', company: 'Prospective tenant', suite: '' },
].map((u) => ({ ...u, passwordHash: DEMO_PASSWORD_HASH, createdAt: '2026-01-05T09:00:00.000Z' }));

export const DEMO_QUICK_LOGINS = [
  { label: 'Tenant', email: 'tenant@example.com', hint: 'Jane Tan · Suite 1104' },
  { label: 'Admin', email: 'admin@example.com', hint: 'Manage the whole site' },
  { label: 'Standard account', email: 'user@example.com', hint: 'Not a tenant yet' },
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

export function createSeedState(now = new Date()) {
  return {
    version: SEED_VERSION,
    content: structuredClone(content),
    suites: structuredClone(suites),
    suitesUpdatedAt: '2026-02-02T09:00:00.000Z',
    rooms: structuredClone(rooms),
    bookingSettings: structuredClone(bookingSettings),
    users: structuredClone(DEMO_USERS),
    bookings: generateDemoBookings(now),
    enquiries: generateDemoEnquiries(now),
  };
}
