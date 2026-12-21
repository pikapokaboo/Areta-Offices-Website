# Areta Fitted Offices: Website Redesign & Meeting Room Booking

A full redesign of [aretaoffices.com](https://aretaoffices.com), a serviced office business in Singapore's CBD, rebuilt from an
ageing WordPress theme into a modern **React** web app. The redesign also adds a **meeting room booking system** and an
**admin dashboard** for the owners.

The brief: keep the brand (colours, typefaces, photography) but bring the UI up to date, and replace the "call us to book a
room" workflow with something tenants can do themselves.

**Live demo:** https://pikapokaboo.github.io/Areta-Offices-Website/ (sign in with the demo Tenant or Admin buttons; all
accounts and bookings are fictional and stored only in your browser)

![Homepage](docs/screenshots/home.jpg)

## Highlights

**Public website**
- Responsive redesign of every page: Home, About, Workstations (+ detail pages), Gallery with lightbox, Pricing &
  Availability, Book A Tour.
- Live **pricing & availability** table with filters. Admins edit it from the dashboard, so nobody has to hand-edit a
  WordPress table.
- **Book A Tour** form and a **"remind me when this suite is free"** waitlist, both emailed to the office.
- URLs match the old WordPress routes, so existing Google results and bookmarks keep working.

**Meeting room booking (tenants)**
- Day timeline with one column per room: tap a free slot, pick a duration, done. Bookings are confirmed instantly, with no
  approval step.
- Rules are configurable: slot length, max duration (default 2 hrs), opening hours/days (default 24/7), how far ahead,
  and a per-tenant booking cap.
- Conflict-safe: the latest state is re-validated at save time, and the timeline shows "now" and greys out past slots.
- Other tenants' bookings only show as "Booked" for privacy.

**Admin dashboard**
- Overview: today's schedule, new enquiries, available suites.
- All bookings calendar: see who booked what, cancel, or book on a tenant's behalf.
- **Users & roles**: promote accounts to *Tenant* or *Admin*.
- **Suites & pricing**: inline-editable. When a suite is marked available, the admin is prompted to email everyone on its
  waitlist.
- **Rooms & rules**: add, edit or hide rooms and change the booking rules.
- **Website content**: edit the announcement bar, homepage text, contact details and testimonials with no code. It's built
  for a non-technical owner.
- Enquiries inbox for tour requests and reminders.

<p>
  <img src="docs/screenshots/booking.jpg" width="49%" alt="Booking timeline" />
  <img src="docs/screenshots/admin.jpg" width="49%" alt="Admin overview" />
</p>
<p>
  <img src="docs/screenshots/pricing.jpg" width="49%" alt="Pricing and availability" />
  <img src="docs/screenshots/booking-modal.jpg" width="49%" alt="Booking confirmation" />
</p>
<p>
  <img src="docs/screenshots/mobile-home.jpg" width="24%" alt="Mobile homepage" />
  <img src="docs/screenshots/mobile-booking.jpg" width="24%" alt="Mobile booking" />
</p>

## Roles

| Role | Can do |
| --- | --- |
| Visitor / Standard account | Browse the site, request tours and reminders |
| **Tenant** | + book meeting rooms, manage own bookings |
| **Admin** | + manage users, bookings, suites, rooms and site content |
| **Developer** | + Dev Tools: preview the site as any role, reset or regenerate demo data |

The developer account is configured only through a local, git-ignored `.env.local`. It never appears in the source and
can't be assigned from the UI.

## Tech stack

- **React 19** + **React Router**, built with **Vite**
- Plain modern CSS (custom properties, grid, `color-mix`) with no UI framework, mobile-first
- **date-fns** for dates, **lucide-react** for icons
- **EmailJS** for transactional email (optional)
- **Firebase** (Auth + Firestore) planned as the production backend

## Architecture

```
src/
├── lib/booking.js        # Pure booking rules (slots, conflicts, validation). No UI, easy to port to Cloud Functions
├── services/store.js     # Data layer: every read/write goes through here
├── services/auth.js      # Sign-in / register / dev account
├── services/email.js     # EmailJS, or simulated when not configured
├── context/              # Auth (with role preview) + toast notifications
├── components/           # Layout, booking grid, reusable sections & UI
└── pages/                # Public pages + dashboard (tenant, admin, dev)
```

The app currently runs in **demo mode**: data lives in `localStorage` and syncs live across browser tabs, which mimics
Firestore's realtime updates. Because components only talk to `services/store.js`, moving to Firebase means
re-implementing that one module, with no UI rewrites.

## Running locally

```bash
npm install
npm run dev
```

Then open http://localhost:5173. On the sign-in page, use the **demo accounts** (Tenant / Admin / Standard) to try each
role.

Optional settings (dev account, EmailJS, Firebase) go in `.env.local`. Copy `.env.example` to start.

### Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`, which builds with `npm run build:pages` (sets the
`/Areta-Offices-Website/` base path and adds a `404.html` fallback so deep links work) and publishes to GitHub Pages.

## Privacy

All accounts, bookings and enquiries in this repo are **fictional** demo data (using the reserved `example.com` domain).
Real tenant data will only ever live in the production database, never in source control. Secrets and the developer login
are kept in git-ignored env files.

## Roadmap

- [ ] Firebase Auth + Firestore backend, with security rules that enforce roles and booking conflicts server-side
- [ ] EmailJS / Firebase "Trigger Email" for production emails
- [ ] Booking confirmation & reminder emails for tenants
- [ ] Installable PWA (manifest already included), then possibly a native wrapper with Capacitor
- [ ] Migrate the privacy policy and terms pages

---

Site content and photography © Areta Business Centre Pte Ltd, used with permission. Code by
[@pikapokaboo](https://github.com/pikapokaboo).
