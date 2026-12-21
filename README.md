# Areta Fitted Offices: Website Redesign & Meeting Room Booking

A redesign of [aretaoffices.com](https://aretaoffices.com), a fitted office business in Singapore's CBD, rebuilt from an
ageing WordPress theme into a modern **React** web app. It keeps the brand and adds a **meeting room booking system** and
an **admin dashboard** so the owners can run the site themselves.

**[Live demo →](https://pikapokaboo.github.io/Areta-Offices-Website/)** Sign in with the demo *Tenant* or *Admin*
buttons. All accounts and bookings are fictional and stored only in your browser.

![Homepage](docs/screenshots/home.jpg)

## Features

- **Redesigned public site:** responsive pages, live pricing & availability, gallery, and *Book a Tour* / *remind me
  when a suite is free* forms that email the office. Old WordPress URLs still work.
- **Meeting room booking:** tenants pick a free slot on a day timeline and it's confirmed instantly. Rules (max 2 hrs,
  24/7, slot length, booking window) are configurable, and other tenants' bookings show only as "Booked".
- **Admin dashboard:** manage bookings, users and roles, suite prices and availability, rooms, and all website text
  without touching code. Marking a suite available prompts an email to its waitlist.
- **Role-based access:** Visitor → Tenant → Admin, plus a developer role (kept out of the repo) that can preview the
  site as any role.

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

## Built with

React 19 · React Router · Vite · plain modern CSS · date-fns · lucide-react · EmailJS · Firebase (in progress) ·
GitHub Actions → GitHub Pages

All data access goes through a single store module, so the demo's `localStorage` backend can be swapped for Firestore
without touching the UI. Booking rules are pure functions, kept separate from the components.

## Roadmap

- [ ] Firebase Auth + Firestore, with security rules enforcing roles and booking conflicts
- [ ] Booking confirmation & reminder emails
- [ ] Installable app (PWA, then possibly Capacitor)

---

Site content and photography © Areta Business Centre Pte Ltd, used with permission. Code by
[@pikapokaboo](https://github.com/pikapokaboo).
