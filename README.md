# Areta Fitted Offices: Website Redesign & Meeting Room Booking

A redesign of [aretaoffices.com](https://aretaoffices.com), a fitted office business in Singapore's CBD, rebuilt from an
ageing WordPress theme into a modern **React** web app. It keeps the logo, photos and copy, refreshes the colours to a
navy, gold and sage palette chosen with the owner, and adds a **meeting room booking system** and
an **admin dashboard** so the owners can run the site themselves.

**[Live demo →](https://pikapokaboo.github.io/Areta-Offices-Website/)** Sign in with the demo *Licensee* or *Admin*
buttons. All accounts and bookings are fictional and stored only in your browser.

![Homepage](docs/screenshots/home.jpg)

## Features

- **Redesigned public site:** responsive pages, live pricing & availability, gallery, and *Book a Tour* / *remind me
  when a suite is free* forms that send branded emails to the office (EmailJS). Requests are saved to the admin inbox
  first, so none are lost if an email fails. Old WordPress URLs still work.
- **Meeting room booking:** licensees (tenants) pick a free slot on a day timeline and it's confirmed instantly. Rules (max 2 hrs,
  24/7, slot length, booking window) are configurable, other licensees' bookings show only as "Booked", and any booking
  can be added to Google Calendar, Outlook or Apple Calendar in one click. Licensees must read and agree to the meeting
  room guidelines before their first booking (and again whenever the admin updates them).
- **Admin dashboard:** manage bookings, users and roles, suites (add, remove, prices, availability), meeting rooms and
  their photos, the meeting room guidelines, and all website text and images (gallery, page photos, licensee logos) without touching code. Edits save
  instantly, and photo uploads are compressed in the browser. Marking a suite available prompts an email to its waitlist.
- **Accounts & roles:** sign in with email or Google (with password reset). Visitor → Licensee → Admin, plus a hidden developer
  role for website maintenance and testing that can preview the site as any role. New sign-ups start as standard accounts until an admin upgrades them.

<p>
  <img src="docs/screenshots/booking.jpg" width="49%" alt="Booking timeline" />
  <img src="docs/screenshots/admin.jpg" width="49%" alt="Admin overview" />
</p>
<p>
  <img src="docs/screenshots/pricing.jpg" width="49%" alt="Pricing and availability" />
  <img src="docs/screenshots/booking-modal.jpg" width="49%" alt="Booking confirmation" />
</p>
<p>
  <img src="docs/screenshots/guidelines.jpg" width="49%" alt="Meeting room guidelines to agree to before booking" />
</p>
<p>
  <img src="docs/screenshots/mobile-home.jpg" width="24%" alt="Mobile homepage" />
  <img src="docs/screenshots/mobile-booking.jpg" width="24%" alt="Mobile booking" />
  <img src="docs/screenshots/site-images.jpg" width="49%" alt="Website images editor" />
</p>

## Before → after

The original WordPress site (left) next to the redesign (right). Same logo, photos and copy, with a new navy and gold
palette.

| Before | After |
| --- | --- |
| <img src="docs/screenshots/before/home.jpg" alt="Old homepage" /> | <img src="docs/screenshots/home.jpg" alt="New homepage" /> |
| <img src="docs/screenshots/before/pricing.jpg" alt="Old pricing page" /> | <img src="docs/screenshots/pricing.jpg" alt="New pricing page" /> |
| <img src="docs/screenshots/before/gallery.jpg" alt="Old gallery" /> | <img src="docs/screenshots/gallery.jpg" alt="New gallery" /> |
| <img src="docs/screenshots/before/mobile-home.jpg" width="60%" alt="Old mobile homepage" /> | <img src="docs/screenshots/mobile-home.jpg" width="60%" alt="New mobile homepage" /> |

## Built with

React 19 · React Router · Vite · plain modern CSS · Firebase Auth (email + Google) · Firestore · EmailJS ·
GitHub Actions → GitHub Pages (demo) · plain static hosting with an Apache `.htaccess` (live site)

- **Two swappable backends** behind one store module: Firebase for the real site, and a `localStorage` demo backend with
  fictional data for this public showcase. The UI doesn't know which one it's talking to. The demo's public pages
  mirror the real site's content (read-only, via Firestore Lite), while accounts and bookings stay fake.
- **Double-booking is impossible, even with simultaneous clicks:** each booking claims create-only "lock" documents for
  its 15-minute blocks in the same atomic write, and [Firestore security rules](firestore.rules) reject any write that
  touches an existing lock.
- **Roles are enforced server-side** in the security rules: nobody can promote themselves, and admins can't create, or
  even list, developer accounts.

## Roadmap

- [x] Firebase Auth + Firestore, with security rules enforcing roles and booking conflicts
- [x] Enquiry and waitlist emails (tour requests, reminder requests, "your suite is available")
- [x] Add-to-calendar for bookings (Google Calendar, Outlook, .ics with a reminder), instead of confirmation emails
- [ ] Launch on the business's own hosting
- [ ] Installable app (PWA, then possibly Capacitor)

---

Site content and photography © Areta Business Centre Pte Ltd, used with permission. Code by
[@pikapokaboo](https://github.com/pikapokaboo).
